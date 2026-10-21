import { createHash } from "node:crypto";

import { fetchPublic, normalizeInputUrl, parseRobots } from "./guard.js";
import { extractPage, extractSitemapUrls } from "./extract.js";
import { analyzeScan } from "./analyze.js";
import { detectPlatform } from "./detect.js";

/*
 * Scan orchestration for PixVitals (guest tier, universal: browser-
 * rendered first with a deep static-HTML fallback).
 *
 * Follows the PRD state machine in miniature — validate → discover →
 * fetch/analyze → report — inside one bounded server request instead of a
 * worker queue: at guest limits (3 pages, 60 fetched images, hard byte and
 * time budgets) that is honest and safe. Every limit that truncates the
 * work is surfaced in `coverage` so a partial scan never impersonates a
 * complete one. `fetchPublicImpl`/`sharpImpl` are injectable for tests.
 */

export const SCAN_LIMITS = {
  pages: 3,
  imagesToFetch: 60,
  htmlBytes: 2_500_000,
  imageBytes: 8_000_000,
  pageTimeoutMs: 12_000,
  imageTimeoutMs: 8_000,
  deadlineMs: 55_000,
  renderTimeoutMs: 22_000,
  concurrency: 6,
};

const SVG_FLAG_PATTERNS = [
  [/<script\b/i, "<script>"],
  [/\son\w+\s*=/i, "event handler attribute"],
  [/javascript\s*:/i, "javascript: URL"],
  [/<foreignObject\b/i, "<foreignObject>"],
  [/<iframe\b/i, "<iframe>"],
];

const readBody = async (response, maxBytes) => {
  // Local import cycle guard: guard.readLimitedBuffer is imported lazily to
  // keep this module loadable in plain Node test scripts too.
  const { readLimitedBuffer } = await import("./guard.js");
  return readLimitedBuffer(response, maxBytes);
};

const fetchTextPage = async (fetchImpl, url, limits) => {
  const { response, finalUrl } = await fetchImpl(url, {
    accept: "text/html,application/xhtml+xml",
    timeout: limits.pageTimeoutMs,
  });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const contentType = response.headers.get("content-type") || "";
  if (!/text\/html|application\/xhtml/i.test(contentType)) {
    throw new Error(`Not an HTML page (${contentType.split(";")[0] || "unknown type"})`);
  }
  const buffer = await readBody(response, limits.htmlBytes);
  const headers = {};
  response.headers.forEach((value, key) => { headers[key] = value; });
  return { html: buffer.toString("utf8"), finalUrl: finalUrl.toString(), headers };
};

const mapWithConcurrency = async (items, concurrency, worker) => {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const current = cursor++;
      results[current] = await worker(items[current], current);
    }
  });
  await Promise.all(runners);
  return results;
};

/* Fetch one image just well enough to judge it: status, bytes, real
   dimensions/format via sharp, a content hash for duplicate detection, and
   a text sweep for SVGs. Never throws — failures are data (IMG-001). */
const fetchImage = async (fetchImpl, url, limits, sharpImpl, deadline) => {
  if (Date.now() > deadline) return { url, ok: false, status: 0, error: "Scan time budget reached", skipped: true };

  try {
    const { response } = await fetchImpl(url, {
      accept: "image/avif,image/webp,image/*,*/*;q=0.8",
      timeout: limits.imageTimeoutMs,
    });
    const contentType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const cacheControl = response.headers.get("cache-control");
    const declaredLength = Number(response.headers.get("content-length")) || null;

    if (!response.ok) {
      return { url, ok: false, status: response.status, contentType, cacheControl, bytes: 0 };
    }
    if (declaredLength && declaredLength > limits.imageBytes) {
      return {
        url, ok: true, status: response.status, contentType, cacheControl,
        bytes: declaredLength, oversized: true,
        format: contentType.replace("image/", "") || null,
      };
    }

    const buffer = await readBody(response, limits.imageBytes);
    const result = {
      url, ok: true, status: response.status, contentType, cacheControl,
      bytes: buffer.byteLength,
      hash: createHash("sha256").update(buffer).digest("hex").slice(0, 16),
      format: null, width: null, height: null,
    };

    const looksSvg = contentType === "image/svg+xml" || /\.svg(\?|$)/i.test(url);
    if (looksSvg) {
      result.format = "svg";
      const text = buffer.toString("utf8", 0, Math.min(buffer.byteLength, 512_000));
      result.svgFlags = SVG_FLAG_PATTERNS.filter(([pattern]) => pattern.test(text)).map(([, label]) => label);
      const viewBox = text.match(/viewBox\s*=\s*["'][\d.\s-]+?\s+([\d.]+)\s+([\d.]+)["']/i);
      if (viewBox) {
        result.width = Math.round(Number(viewBox[1])) || null;
        result.height = Math.round(Number(viewBox[2])) || null;
      }
      return result;
    }

    if (sharpImpl) {
      try {
        const metadata = await sharpImpl(buffer, { animated: true }).metadata();
        result.format = metadata.format || result.format;
        result.width = metadata.width || null;
        result.height = metadata.pageHeight || metadata.height || null;
      } catch {
        /* undecodable bytes with a 200 status — dimensions stay unknown */
      }
    }
    if (!result.format && contentType.startsWith("image/")) {
      result.format = contentType.replace("image/", "").replace("jpeg", "jpg");
    }
    return result;
  } catch (error) {
    if (error.code === "TOO_LARGE") {
      return { url, ok: true, status: 200, bytes: error.byteLength || limits.imageBytes, oversized: true, format: null };
    }
    return {
      url, ok: false, status: error.status || 0,
      error: /private|Local/i.test(error.message || "") ? "Blocked address" : "Network error",
      bytes: 0,
    };
  }
};

export async function scanSite(input, options = {}) {
  const limits = { ...SCAN_LIMITS, ...(options.limits || {}) };
  const fetchImpl = options.fetchPublicImpl || fetchPublic;
  const startedAt = Date.now();
  const deadline = startedAt + limits.deadlineMs;

  const startUrl = normalizeInputUrl(input);
  if (!startUrl) throw new Error("Enter a valid website URL, e.g. example.com or https://example.com/pricing.");

  let sharpImpl = options.sharpImpl;
  if (sharpImpl === undefined) {
    try {
      sharpImpl = (await import("sharp")).default;
    } catch {
      sharpImpl = null;
    }
  }

  /* robots.txt (best effort — an unreadable robots file never blocks a scan
     of the exact URL the visitor typed, only link crawling honours it) */
  let robots = { isAllowed: () => true };
  try {
    const robotsUrl = new URL("/robots.txt", startUrl).toString();
    const { response } = await fetchImpl(robotsUrl, { accept: "text/plain", timeout: 6_000 });
    if (response.ok) {
      const buffer = await readBody(response, 200_000);
      robots = parseRobots(buffer.toString("utf8"));
    }
  } catch {
    /* no robots, no problem */
  }

  const failures = [];
  const pages = [];
  const startOrigin = startUrl.origin;

  const first = await fetchTextPage(fetchImpl, startUrl.toString(), limits).catch((error) => {
    throw new Error(`Could not load that page. ${error.message}`);
  });
  const firstExtracted = extractPage(first.html, first.finalUrl);
  pages.push(firstExtracted);

  /* Discovery: sitemap first (the site's own table of contents), then
     internal links from the start page. Same-origin, robots-approved only. */
  const candidates = [];
  const seen = new Set([first.finalUrl, startUrl.toString()]);
  const queueCandidate = (candidate) => {
    try {
      const parsed = new URL(candidate);
      if (parsed.origin !== startOrigin || seen.has(parsed.toString())) return;
      if (!robots.isAllowed(parsed.pathname)) return;
      seen.add(parsed.toString());
      candidates.push(parsed.toString());
    } catch {
      /* unparseable candidate */
    }
  };

  if (limits.pages > 1 && Date.now() < deadline) {
    try {
      const sitemapUrl = new URL("/sitemap.xml", startUrl).toString();
      const { response } = await fetchImpl(sitemapUrl, { accept: "application/xml,text/xml", timeout: 8_000 });
      if (response.ok) {
        const buffer = await readBody(response, 1_000_000);
        extractSitemapUrls(buffer.toString("utf8"), startOrigin).forEach(queueCandidate);
      }
    } catch {
      /* sitemap is a bonus, never a requirement */
    }
    firstExtracted.internalLinks.forEach(queueCandidate);
  }

  for (const candidate of candidates) {
    if (pages.length >= limits.pages || Date.now() > deadline) break;
    try {
      const page = await fetchTextPage(fetchImpl, candidate, limits);
      pages.push(extractPage(page.html, page.finalUrl));
    } catch (error) {
      failures.push({ url: candidate, reason: error.message });
    }
  }

  /* Platform detection from the entry page (fingerprints, CDNs, headers) */
  let platform = detectPlatform({
    html: first.html,
    headers: first.headers || {},
    generator: firstExtracted.generator || "",
  });

  /* Browser-rendered pass (Wix/SPA/JS-gallery coverage + measured layout
     and LCP). Optional by design: any failure keeps the static data and
     the report's mode/coverage say exactly which path produced it. */
  const networkFetches = new Map();
  let renderedPages = 0;
  let renderImpl = options.renderImpl;
  if (renderImpl === undefined && options.render !== false) {
    try {
      const renderModule = await import("./render.js");
      if (await renderModule.isBrowserAvailable()) {
        renderImpl = async (url, budgetMs) => {
          const rendered = await renderModule.renderPage(url, { timeoutMs: budgetMs });
          if (!rendered) return null;
          const occurrences = rendered.records
            .map((record, idx) => renderModule.recordToOccurrence(record, rendered.finalUrl, idx))
            .filter(Boolean);
          if (rendered.lcp?.url) {
            const lcpOccurrence = occurrences.find((occurrence) => occurrence.src === rendered.lcp.url);
            if (lcpOccurrence) lcpOccurrence.isLcp = true;
          }
          return { ...rendered, occurrences };
        };
      }
    } catch {
      renderImpl = null;
    }
  }
  if (renderImpl) {
    for (const page of pages) {
      if (Date.now() > deadline - 4_000) break;
      try {
        const budget = Math.min(limits.renderTimeoutMs, Math.max(5_000, deadline - Date.now() - 3_000));
        const rendered = await renderImpl(page.url, budget);
        if (!rendered?.occurrences) continue;
        if (rendered.lcp?.url) {
          const lcpOccurrence = rendered.occurrences.find((occurrence) => occurrence.src === rendered.lcp.url);
          if (lcpOccurrence) lcpOccurrence.isLcp = true;
        }
        /* rendered occurrences replace static ones only when the browser
           actually saw images; an empty render never erases static truth */
        if (rendered.occurrences.length) page.images = rendered.occurrences;
        for (const bg of rendered.backgrounds || []) {
          if (!page.backgrounds.some((entry) => entry.url === bg)) {
            page.backgrounds.push({ url: bg, from: "rendered CSS" });
          }
        }
        for (const [url, entry] of rendered.networkImages || []) {
          if (!networkFetches.has(url)) networkFetches.set(url, entry);
        }
        page.rendered = true;
        renderedPages += 1;
      } catch {
        /* a page that refuses to render still has its static extraction */
      }
    }
    if (renderedPages && platform.id === "static") {
      platform = detectPlatform({
        html: first.html,
        headers: first.headers || {},
        generator: firstExtracted.generator || "",
      });
    }
  }
  const mode = renderedPages ? "browser-rendered" : "static-html";

  /* Unique image URLs across pages (+ background + referenced images) */
  const uniqueImages = new Map();
  const noteImage = (url) => {
    if (url && !uniqueImages.has(url)) uniqueImages.set(url, true);
  };
  for (const page of pages) {
    page.images.forEach((occurrence) => noteImage(occurrence.src));
    page.backgrounds.forEach((background) => noteImage(background.url));
    (page.jsonLdImages || []).forEach(noteImage);
    (page.metaImages || []).forEach(noteImage);
    (page.embeddedImages || []).forEach((entry) => noteImage(entry.url));
    (page.preloadImages || []).forEach(noteImage);
  }
  networkFetches.forEach((_, url) => noteImage(url));

  const allImageUrls = [...uniqueImages.keys()];
  const toFetch = allImageUrls.slice(0, limits.imagesToFetch);
  const fetchedList = await mapWithConcurrency(toFetch, limits.concurrency, (url) =>
    fetchImage(fetchImpl, url, limits, sharpImpl, deadline),
  );
  const fetches = new Map(fetchedList.filter(Boolean).map((entry) => [entry.url, entry]));
  /* browser network evidence covers anything the fetch cap skipped, and
     upgrades entries whose direct fetch failed but the browser loaded */
  for (const [url, entry] of networkFetches) {
    const measured = fetches.get(url);
    if (!measured) {
      fetches.set(url, {
        url, ok: entry.ok, status: entry.status,
        contentType: entry.contentType, cacheControl: entry.cacheControl,
        bytes: entry.bytes || 0, format: null, width: null, height: null,
      });
    } else if (!measured.ok && entry.ok) {
      fetches.set(url, { ...measured, ok: true, status: entry.status, bytes: measured.bytes || entry.bytes || 0 });
    }
  }

  const analysis = analyzeScan({ pages, fetches, platform });

  const notAssessed = mode === "browser-rendered"
    ? [
        "Mobile viewport rendering (scanned at desktop 1366×900 only)",
        "Text-over-image contrast and crop quality (needs visual inspection)",
        "Image content quality and topic relevance (needs human or vision review)",
        "Field Core Web Vitals from real users (this is one lab render)",
      ]
    : [
        "JavaScript-rendered images (no browser was available for this scan — deep HTML/JSON extraction used instead)",
        "Measured LCP element and request timing (needs a browser trace)",
        "Actual rendered size, cropping, and text-over-image contrast (needs a browser)",
        "Image content quality and topic relevance (needs human or vision review)",
      ];
  if (!sharpImpl) notAssessed.push("Intrinsic image dimensions (image decoder unavailable on the server)");

  return {
    version: 2,
    tool: "pixvitals",
    url: startUrl.toString(),
    finalUrl: first.finalUrl,
    host: startUrl.hostname,
    scannedAt: new Date(startedAt).toISOString(),
    durationMs: Date.now() - startedAt,
    mode,
    platform,
    state: failures.length || toFetch.length < allImageUrls.length ? "PARTIAL" : "COMPLETED",
    coverage: {
      renderedPages,
      pagesScanned: pages.length,
      pageLimit: limits.pages,
      pagesFailed: failures,
      imagesFound: pages.reduce((sum, page) => sum + page.images.length, 0),
      uniqueImages: allImageUrls.length,
      imagesFetched: toFetch.length,
      imagesNotFetched: allImageUrls.length - toFetch.length,
      notAssessed,
    },
    scores: analysis.scores,
    totals: {
      totalBytes: analysis.totalBytes,
      estSavings: analysis.estSavings,
      issues: analysis.issues.length,
      bySeverity: ["critical", "high", "medium", "low"].reduce((acc, severity) => ({
        ...acc,
        [severity]: analysis.issues.filter((issue) => issue.severity === severity).length,
      }), {}),
      review: analysis.issues.filter((issue) => issue.label === "REVIEW").length,
    },
    pages: pages.map((page) => ({
      url: page.url,
      title: page.title,
      canonical: page.canonical,
      images: page.images.length,
      backgrounds: page.backgrounds.length,
    })),
    images: analysis.images,
    issues: analysis.issues,
    disclaimer:
      mode === "browser-rendered"
        ? "PixVitals diagnostics from a real browser render and measured image responses — not Google scores and not a ranking guarantee. Heuristic findings are labelled; verify before acting."
        : "PixVitals diagnostics from page HTML, embedded data, and measured image responses — not Google scores and not a ranking guarantee. Heuristic findings are labelled; verify before acting.",
  };
}
