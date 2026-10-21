/*
 * Static HTML extraction for Website Image Doctor.
 *
 * Pure functions over an HTML string — no network, no DOM — so the rule
 * engine can be unit-tested with fixtures. This intentionally sees only what
 * the server-sent HTML contains: images injected later by client JavaScript
 * are a rendering concern, and the report labels that coverage gap instead
 * of pretending otherwise.
 */

const decodeHtml = (value = "") =>
  String(value)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

const stripTags = (value = "") => decodeHtml(value.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

const attrPattern = (name) =>
  new RegExp(`(?:^|[\\s/])${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");

const getAttr = (tag, name) => {
  const match = tag.match(attrPattern(name));
  if (!match) return null;
  return decodeHtml(match[1] ?? match[2] ?? match[3] ?? "");
};

const hasAttr = (tag, name) =>
  new RegExp(`(?:^|[\\s/])${name}(\\s*=|\\s|/|>)`, "i").test(tag);

const resolveUrl = (raw, baseUrl) => {
  if (!raw) return null;
  const cleaned = decodeHtml(String(raw).trim());
  if (!cleaned || /^(data:|blob:|javascript:|mailto:|tel:|#)/i.test(cleaned)) return null;
  try {
    const url = new URL(cleaned, baseUrl);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    url.hash = "";
    // Unwrap the Next.js image optimizer so the audit measures the source asset.
    if (url.pathname.endsWith("/_next/image") && url.searchParams.get("url")) {
      const original = new URL(url.searchParams.get("url"), baseUrl);
      if (["http:", "https:"].includes(original.protocol)) {
        original.hash = "";
        return original.toString();
      }
    }
    return url.toString();
  } catch {
    return null;
  }
};

export const parseSrcset = (srcset, baseUrl) => {
  if (!srcset) return [];
  return srcset
    .split(",")
    .map((part) => {
      const [rawUrl, descriptor = ""] = part.trim().split(/\s+/);
      const url = resolveUrl(rawUrl, baseUrl);
      if (!url) return null;
      const width = /(\d+)w$/i.test(descriptor) ? Number(descriptor.replace(/\D/g, "")) : null;
      const density = /([\d.]+)x$/i.test(descriptor) ? Number(descriptor.replace(/x$/i, "")) : null;
      return { url, width, density };
    })
    .filter(Boolean);
};

const parseStyleHints = (style) => {
  const value = String(style || "").toLowerCase();
  return {
    aspectRatio: /aspect-ratio\s*:/.test(value),
    objectFit: (value.match(/object-fit\s*:\s*([a-z-]+)/) || [])[1] || null,
  };
};

const toPositiveInt = (value) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

/* Images wrapped in links, and whether that link has any discernible name. */
const extractLinkedImages = (html, baseUrl) => {
  const linked = new Map();
  const anchorPattern = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorPattern.exec(html))) {
    const [, attrs, inner] = match;
    if (!/<img\b/i.test(inner)) continue;
    const href = resolveUrl(getAttr(attrs, "href"), baseUrl);
    const ariaLabel = getAttr(attrs, "aria-label");
    const text = stripTags(inner.replace(/<img\b[^>]*>/gi, " "));
    const imgTags = inner.match(/<img\b[^>]*>/gi) || [];
    for (const imgTag of imgTags) {
      const src = resolveUrl(getAttr(imgTag, "src"), baseUrl);
      if (!src || linked.has(src)) continue;
      linked.set(src, {
        href,
        hasName: Boolean(text || (ariaLabel && ariaLabel.trim())),
      });
    }
  }
  return linked;
};

const extractJsonLdImages = (html, baseUrl) => {
  const found = new Set();
  const scriptPattern = /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  const visit = (node, depth = 0) => {
    if (!node || depth > 6 || found.size > 40) return;
    if (Array.isArray(node)) return node.forEach((item) => visit(item, depth + 1));
    if (typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      if (/^(image|thumbnailUrl|contentUrl)$/i.test(key)) visitImages(value, depth + 1);
      else visit(value, depth + 1);
    }
  };
  const visitImages = (value, depth) => {
    if (typeof value === "string") {
      const url = resolveUrl(value, baseUrl);
      if (url) found.add(url);
    } else if (Array.isArray(value)) value.forEach((item) => visitImages(item, depth + 1));
    else if (value && typeof value === "object") visit(value, depth + 1);
  };

  while ((match = scriptPattern.exec(html))) {
    try {
      visit(JSON.parse(match[1].trim()));
    } catch {
      /* malformed JSON-LD is the site's problem, not the scanner's */
    }
  }
  return [...found];
};

const extractBackgrounds = (html, baseUrl) => {
  const found = new Map();
  const add = (raw, from) => {
    const url = resolveUrl(raw, baseUrl);
    if (url && !found.has(url)) found.set(url, { url, from });
  };
  for (const match of html.matchAll(/style\s*=\s*"([^"]*)"|style\s*=\s*'([^']*)'/gi)) {
    const style = match[1] ?? match[2] ?? "";
    for (const urlMatch of style.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      add(urlMatch[1], "inline style");
    }
  }
  for (const block of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
    for (const urlMatch of block[1].matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      add(urlMatch[1], "style block");
    }
  }
  return [...found.values()].slice(0, 40);
};

/**
 * Extract everything the rule engine needs from one page of HTML.
 * `pageUrl` must be absolute. Returns occurrences (one per <img>) with their
 * attributes resolved and attributed to their <picture> when they have one.
 */
export function extractPage(html, pageUrl) {
  const source = String(html || "");
  const base = (() => {
    const baseTag = source.match(/<base\b[^>]*>/i)?.[0];
    const href = baseTag ? getAttr(baseTag, "href") : null;
    const resolved = href ? resolveUrl(href, pageUrl) : null;
    return resolved || pageUrl;
  })();

  const title = stripTags(source.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
  const canonicalTag = source.match(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/i)?.[0];
  const canonical = canonicalTag ? resolveUrl(getAttr(canonicalTag, "href"), base) : null;

  /* picture sources, keyed by the src of the <img> they wrap */
  const pictureSources = new Map();
  for (const block of source.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/gi)) {
    const inner = block[1];
    const imgTag = inner.match(/<img\b[^>]*>/i)?.[0];
    const key = imgTag ? resolveUrl(getAttr(imgTag, "src"), base) : null;
    if (!key || pictureSources.has(key)) continue;
    const sources = [...inner.matchAll(/<source\b[^>]*>/gi)].map(([tag]) => ({
      type: (getAttr(tag, "type") || "").toLowerCase() || null,
      media: getAttr(tag, "media"),
      srcset: parseSrcset(getAttr(tag, "srcset"), base),
    }));
    pictureSources.set(key, sources);
  }

  const linked = extractLinkedImages(source, base);

  /* nearest preceding heading per byte offset, for alt-text context */
  const headings = [...source.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((match) => ({
    at: match.index,
    text: stripTags(match[2]).slice(0, 120),
  }));
  const headingBefore = (index) => {
    let current = "";
    for (const heading of headings) {
      if (heading.at > index) break;
      current = heading.text;
    }
    return current;
  };

  const images = [];
  const imgPattern = /<img\b[^>]*>/gi;
  let imgMatch;
  let index = 0;
  while ((imgMatch = imgPattern.exec(source)) && images.length < 240) {
    const tag = imgMatch[0];
    const rawSrc = getAttr(tag, "src");
    const src = resolveUrl(rawSrc, base) || resolveUrl(getAttr(tag, "data-src"), base);
    const srcset = parseSrcset(getAttr(tag, "srcset"), base);
    const fetchUrl = src || srcset.sort((a, b) => (b.width || 0) - (a.width || 0))[0]?.url || null;
    if (!fetchUrl) continue;

    const styleHints = parseStyleHints(getAttr(tag, "style"));
    const occurrence = {
      index: index++,
      pageUrl,
      src: fetchUrl,
      declaredSrc: src,
      srcset,
      sizes: getAttr(tag, "sizes"),
      alt: hasAttr(tag, "alt") ? (getAttr(tag, "alt") ?? "") : null,
      widthAttr: toPositiveInt(getAttr(tag, "width")),
      heightAttr: toPositiveInt(getAttr(tag, "height")),
      loading: (getAttr(tag, "loading") || "").toLowerCase() || null,
      decoding: (getAttr(tag, "decoding") || "").toLowerCase() || null,
      fetchPriority: (getAttr(tag, "fetchpriority") || "").toLowerCase() || null,
      aspectRatioReserved: styleHints.aspectRatio,
      objectFit: styleHints.objectFit,
      pictureSources: pictureSources.get(fetchUrl) || pictureSources.get(src) || [],
      link: linked.get(fetchUrl) || null,
      nearbyHeading: headingBefore(imgMatch.index),
      tagSnippet: tag.slice(0, 300),
    };
    images.push(occurrence);
  }

  const preloadImages = [...source.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter((tag) => /rel\s*=\s*["']preload["']/i.test(tag) && /as\s*=\s*["']image["']/i.test(tag))
    .map((tag) => resolveUrl(getAttr(tag, "href"), base))
    .filter(Boolean);

  const origin = new URL(pageUrl).origin;
  const internalLinks = new Set();
  for (const match of source.matchAll(/<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const url = resolveUrl(match[1] ?? match[2], base);
    if (!url) continue;
    const parsed = new URL(url);
    if (parsed.origin !== origin) continue;
    if (/\.(avif|gif|jpe?g|png|svg|webp|ico|css|js|json|xml|pdf|zip|mp4|webm)(\?|$)/i.test(parsed.pathname)) continue;
    parsed.search = "";
    internalLinks.add(parsed.toString());
    if (internalLinks.size >= 60) break;
  }

  return {
    url: pageUrl,
    title,
    canonical,
    images,
    backgrounds: extractBackgrounds(source, base),
    preloadImages,
    jsonLdImages: extractJsonLdImages(source, base),
    internalLinks: [...internalLinks],
  };
}

/** Same-origin page URLs from a sitemap document (index files included). */
export function extractSitemapUrls(xml, origin, limit = 40) {
  const urls = [];
  for (const match of String(xml || "").matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    const resolved = resolveUrl(decodeHtml(match[1]), origin);
    if (!resolved) continue;
    const parsed = new URL(resolved);
    if (parsed.origin !== new URL(origin).origin) continue;
    if (/sitemap[^/]*\.xml$/i.test(parsed.pathname)) continue;
    if (/\.(avif|gif|jpe?g|png|svg|webp|ico)(\?|$)/i.test(parsed.pathname)) continue;
    urls.push(parsed.toString());
    if (urls.length >= limit) break;
  }
  return urls;
}
