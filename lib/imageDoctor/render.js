/*
 * Browser-rendered scanning for PixVitals (the "every website" path).
 *
 * Wix, SPAs, and JS galleries ship little or no usable <img> markup in
 * server HTML — the only honest way to audit them is to render the page.
 * This module drives headless Chromium (puppeteer-core + the serverless
 * Chromium build) with the same SSRF discipline as the static fetcher:
 * EVERY request the browser tries to make is intercepted and validated
 * through guard.assertPublicHttpUrl before it is allowed through, so the
 * browser can never be used as a proxy into private networks.
 *
 * Everything here is optional at runtime: both packages are imported
 * lazily, launch is capability-probed once and cached, and any failure
 * returns null so the caller falls back to the static scan and labels the
 * report accordingly. On machines without the OS libraries Chromium needs
 * (minimal containers), scans simply stay static — never broken.
 */

import { assertPublicHttpUrl } from "./guard.js";

let browserPromise = null;
let browserUnavailable = false;

const launchBrowser = async () => {
  const [{ default: puppeteer }, { default: chromium }] = await Promise.all([
    import("puppeteer-core"),
    import("@sparticuz/chromium"),
  ]);
  chromium.setGraphicsMode = false;
  const executablePath = await chromium.executablePath();
  return puppeteer.launch({
    args: [
      ...chromium.args,
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-extensions",
      "--mute-audio",
      "--hide-scrollbars",
    ],
    executablePath,
    headless: true,
    defaultViewport: { width: 1366, height: 900 },
  });
};

const getBrowser = async () => {
  if (browserUnavailable) return null;
  if (!browserPromise) {
    browserPromise = launchBrowser().catch(() => {
      browserUnavailable = true;
      browserPromise = null;
      return null;
    });
  }
  const browser = await browserPromise;
  if (!browser || !browser.connected) {
    browserUnavailable = true;
    return null;
  }
  return browser;
};

/** Cheap capability probe (cached): can this machine run Chromium at all? */
export async function isBrowserAvailable() {
  const browser = await getBrowser();
  return Boolean(browser);
}

/* Host-level validation cache: a page may fire hundreds of requests, but
   DNS truth per host doesn't change mid-scan. */
const hostVerdicts = new Map();
const validateRequestUrl = async (rawUrl) => {
  if (/^(data:|blob:|about:)/i.test(rawUrl)) return true;
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (!["http:", "https:"].includes(parsed.protocol)) return false;
  const hostKey = `${parsed.hostname}:${parsed.port || ""}`;
  if (!hostVerdicts.has(hostKey)) {
    const verdict = assertPublicHttpUrl(parsed).then(() => true).catch(() => false);
    hostVerdicts.set(hostKey, verdict);
  }
  const ok = await hostVerdicts.get(hostKey);
  if (hostVerdicts.size > 500) hostVerdicts.clear();
  return ok;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* In-page collector: runs inside the rendered page and returns one plain
   record per rendered <img> plus CSS-background URLs and the LCP entry the
   PerformanceObserver captured. Everything is JSON-serializable. */
const collectInPage = (captureRects) => {
  const viewportH = window.innerHeight || 900;
  const images = [];
  const seen = new Set();
  document.querySelectorAll("img").forEach((img) => {
    const src = img.currentSrc || img.getAttribute("src") || img.getAttribute("data-src") || "";
    if (!src || src.startsWith("data:") || src.startsWith("blob:")) return;
    const rect = img.getBoundingClientRect();
    const anchor = img.closest("a");
    const record = {
      src,
      altPresent: img.hasAttribute("alt"),
      alt: img.getAttribute("alt"),
      widthAttr: img.width || null,
      heightAttr: img.height || null,
      naturalWidth: img.naturalWidth || null,
      naturalHeight: img.naturalHeight || null,
      loading: (img.getAttribute("loading") || "").toLowerCase() || null,
      fetchPriority: (img.getAttribute("fetchpriority") || "").toLowerCase() || null,
      srcset: img.getAttribute("srcset") || "",
      sizes: img.getAttribute("sizes"),
      inPicture: Boolean(img.closest("picture")),
      objectFit: getComputedStyle(img).objectFit || null,
      linkHref: anchor ? anchor.href : null,
      linkHasName: anchor
        ? Boolean((anchor.textContent || "").trim() || (anchor.getAttribute("aria-label") || "").trim())
        : false,
      renderedWidth: Math.round(rect.width) || null,
      renderedHeight: Math.round(rect.height) || null,
      aboveFold: captureRects ? rect.top < viewportH && rect.bottom > 0 && rect.width > 0 : null,
      visible: rect.width > 0 && rect.height > 0,
    };
    const key = `${src}@${Math.round(rect.top + window.scrollY)}`;
    if (seen.has(key)) return;
    seen.add(key);
    images.push(record);
  });

  const backgrounds = [];
  const bgSeen = new Set();
  const elements = document.querySelectorAll("body *");
  const limit = Math.min(elements.length, 4000);
  for (let i = 0; i < limit; i++) {
    const style = getComputedStyle(elements[i]).backgroundImage;
    if (!style || style === "none") continue;
    for (const match of style.matchAll(/url\("?([^")]*)"?\)/g)) {
      const url = match[1];
      if (url && !url.startsWith("data:") && !bgSeen.has(url)) {
        bgSeen.add(url);
        backgrounds.push(url);
      }
    }
    if (backgrounds.length >= 40) break;
  }

  return {
    images,
    backgrounds,
    lcp: window.__pixvitalsLcp || null,
    title: document.title || "",
    href: location.href,
  };
};

/**
 * Render one page and collect its real image inventory.
 * Returns null when no browser is available (caller falls back to static).
 * Throws only for navigation-level failures after a browser existed.
 */
export async function renderPage(url, { timeoutMs = 25_000, userAgent } = {}) {
  const browser = await getBrowser();
  if (!browser) return null;

  let page = null;
  try {
    page = await browser.newPage();
    if (userAgent) await page.setUserAgent(userAgent);
    await page.evaluateOnNewDocument(() => {
      window.__pixvitalsLcp = null;
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) {
            window.__pixvitalsLcp = {
              url: last.url || "",
              size: last.size || 0,
              startTime: Math.round(last.startTime || 0),
            };
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
      } catch {
        /* LCP is a bonus signal, never a requirement */
      }
    });

    /* SSRF gate: nothing leaves the browser unless the guard approved it */
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      validateRequestUrl(request.url())
        .then((ok) => (ok ? request.continue() : request.abort("blockedbyclient")))
        .catch(() => request.abort("blockedbyclient").catch(() => {}));
    });
    page.on("dialog", (dialog) => dialog.dismiss().catch(() => {}));

    const networkImages = new Map();
    page.on("response", (response) => {
      try {
        if (response.request().resourceType() !== "image") return;
        const headers = response.headers();
        networkImages.set(response.url(), {
          url: response.url(),
          status: response.status(),
          ok: response.ok(),
          contentType: (headers["content-type"] || "").split(";")[0].toLowerCase(),
          cacheControl: headers["cache-control"] || null,
          bytes: Number(headers["content-length"]) || null,
        });
      } catch {
        /* response vanished mid-flight */
      }
    });

    await page.goto(url, { waitUntil: "load", timeout: timeoutMs }).catch(async (error) => {
      if (/timeout/i.test(error.message || "")) return; // slow page: judge what loaded
      throw error;
    });
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 5_000 }).catch(() => {});

    /* first pass BEFORE scrolling: honest above-the-fold geometry */
    const firstPass = await page.evaluate(collectInPage, true);

    /* scroll through the page to trigger lazy loaders, then settle */
    await page.evaluate(async () => {
      const step = Math.max(300, Math.floor(window.innerHeight * 0.8));
      const maxY = Math.min(document.body?.scrollHeight || 0, 30_000);
      for (let y = 0; y < maxY; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      window.scrollTo(0, 0);
    }).catch(() => {});
    await sleep(800);
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 5_000 }).catch(() => {});

    const secondPass = await page.evaluate(collectInPage, false);
    const html = await page.content().catch(() => "");

    /* merge passes: first-pass records keep their above-fold truth */
    const merged = new Map();
    for (const record of firstPass.images) merged.set(record.src, record);
    for (const record of secondPass.images) {
      if (!merged.has(record.src)) merged.set(record.src, { ...record, aboveFold: false });
    }

    return {
      finalUrl: page.url(),
      title: secondPass.title || firstPass.title || "",
      html,
      records: [...merged.values()],
      backgrounds: [...new Set([...(firstPass.backgrounds || []), ...(secondPass.backgrounds || [])])],
      networkImages,
      lcp: secondPass.lcp || firstPass.lcp || null,
    };
  } finally {
    if (page) await page.close().catch(() => {});
  }
}

/** Map one rendered record into the occurrence shape analyze.js consumes. */
export function recordToOccurrence(record, pageUrl, index) {
  const resolve = (value) => {
    try {
      const url = new URL(value, pageUrl);
      return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
    } catch {
      return null;
    }
  };
  const src = resolve(record.src);
  if (!src) return null;
  const srcset = String(record.srcset || "")
    .split(",")
    .map((part) => {
      const [rawUrl, descriptor = ""] = part.trim().split(/\s+/);
      const url = resolve(rawUrl);
      if (!url) return null;
      return {
        url,
        width: /(\d+)w$/i.test(descriptor) ? Number(descriptor.replace(/\D/g, "")) : null,
        density: /([\d.]+)x$/i.test(descriptor) ? Number(descriptor.replace(/x$/i, "")) : null,
      };
    })
    .filter(Boolean);

  return {
    index,
    pageUrl,
    src,
    declaredSrc: src,
    srcset,
    sizes: record.sizes || null,
    alt: record.altPresent ? (record.alt ?? "") : null,
    widthAttr: record.widthAttr || null,
    heightAttr: record.heightAttr || null,
    loading: record.loading || null,
    decoding: null,
    fetchPriority: record.fetchPriority || null,
    aspectRatioReserved: Boolean(record.widthAttr && record.heightAttr),
    objectFit: record.objectFit || null,
    pictureSources: record.inPicture ? [{ type: null, media: null, srcset: [] }] : [],
    link: record.linkHref ? { href: record.linkHref, hasName: Boolean(record.linkHasName) } : null,
    nearbyHeading: "",
    viaLazyAttr: false,
    tagSnippet: "",
    /* rendered-only fields the rule engine upgrades on */
    rendered: true,
    renderedWidth: record.renderedWidth || null,
    renderedHeight: record.renderedHeight || null,
    naturalWidth: record.naturalWidth || null,
    naturalHeight: record.naturalHeight || null,
    aboveFold: typeof record.aboveFold === "boolean" ? record.aboveFold : null,
    isLcp: false,
  };
}
