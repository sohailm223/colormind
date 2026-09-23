import dns from "node:dns/promises";
import net from "node:net";

import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_HTML_BYTES = 2_500_000;
const MAX_ASSET_BYTES = 3_500_000;
const MAX_ASSETS_TO_SCAN = 18;
const MAX_IMAGES = 120;
const MAX_HEAD_CHECKS = 36;
const FETCH_TIMEOUT_MS = 12_000;
const IMAGE_TIMEOUT_MS = 2_500;
const USER_AGENT =
  "Mozilla/5.0 (compatible; ColorMindImageDownloader/1.0; +https://colormind.space)";

const IMAGE_EXTENSIONS = /\.(avif|gif|jpe?g|png|svg|webp)(\?.*)?$/i;
const PRIVATE_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

const isPrivateIp = (ip) => {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    return (
      parts[0] === 10 ||
      parts[0] === 127 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168) ||
      (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) ||
      parts[0] === 0
    );
  }

  const normalized = ip.toLowerCase();
  return (
    normalized === "::1" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80:")
  );
};

const assertPublicHttpUrl = async (value) => {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid website URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only public http and https URLs are supported.");
  }

  const hostname = url.hostname.toLowerCase();
  if (PRIVATE_HOSTS.has(hostname)) {
    throw new Error("Local and private network URLs are not supported.");
  }

  if (net.isIP(hostname) && isPrivateIp(hostname)) {
    throw new Error("Private network URLs are not supported.");
  }

  try {
    const addresses = await dns.lookup(hostname, { all: true });
    if (addresses.some((entry) => isPrivateIp(entry.address))) {
      throw new Error("Private network URLs are not supported.");
    }
  } catch (error) {
    if (error.message.includes("Private network")) throw error;
    throw new Error("Could not resolve that website.");
  }

  return url;
};

const fetchPublic = async (url, options = {}, redirects = 0) => {
  const safeUrl = await assertPublicHttpUrl(url.toString());
  const response = await fetch(safeUrl, {
    ...options,
    redirect: "manual",
    headers: {
      "user-agent": USER_AGENT,
      accept: options.accept || options.headers?.accept || "*/*",
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(options.timeout || FETCH_TIMEOUT_MS),
  });

  if ([301, 302, 303, 307, 308].includes(response.status)) {
    if (redirects >= 3) throw new Error("Too many redirects.");
    const location = response.headers.get("location");
    if (!location) throw new Error("Redirect did not include a location.");
    return fetchPublic(new URL(location, safeUrl), options, redirects + 1);
  }

  return response;
};

const readLimitedText = async (response) => {
  const reader = response.body?.getReader();
  if (!reader) return response.text();

  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_HTML_BYTES) {
      throw new Error("That page is too large to scan safely.");
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  chunks.forEach((chunk) => {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  });

  return new TextDecoder().decode(merged);
};

const readLimitedAssetText = async (response) => {
  const reader = response.body?.getReader();
  if (!reader) return response.text();

  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_ASSET_BYTES) {
      throw new Error("Asset is too large to scan.");
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  chunks.forEach((chunk) => {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  });

  return new TextDecoder().decode(merged);
};

const decodeHtml = (value = "") =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const getAttr = (tag, name) => {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return decodeHtml(match?.[2] || match?.[3] || match?.[4] || "");
};

const getBestSrcsetCandidate = (srcset) => {
  if (!srcset) return null;

  return srcset
    .split(",")
    .map((part) => {
      const [url, descriptor = ""] = part.trim().split(/\s+/);
      const width = Number.parseInt(descriptor.replace(/[^\d]/g, ""), 10) || 0;
      return { url, width };
    })
    .filter((item) => item.url)
    .sort((a, b) => b.width - a.width)[0]?.url;
};

const normalizeImageUrl = (raw, baseUrl) => {
  if (!raw || raw.startsWith("data:") || raw.startsWith("blob:")) return null;

  try {
    const cleaned = decodeHtml(raw.trim());
    const pageRelativeAsset = /^(static|assets|images|media)\//i.test(cleaned)
      ? `/${cleaned}`
      : cleaned;
    const url = new URL(pageRelativeAsset, baseUrl);
    if (!["http:", "https:"].includes(url.protocol)) return null;

    if (url.pathname.endsWith("/_next/image") && url.searchParams.get("url")) {
      const original = new URL(url.searchParams.get("url"), baseUrl);
      if (["http:", "https:"].includes(original.protocol)) {
        original.hash = "";
        return original.toString();
      }
    }

    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
};

const guessName = (url, index) => {
  const parsed = new URL(url);
  const last = parsed.pathname.split("/").filter(Boolean).pop() || `image-${index + 1}`;
  return decodeURIComponent(last).replace(/[^\w.\-]+/g, "-").slice(0, 80) || `image-${index + 1}`;
};

const discoverImages = (html, pageUrl) => {
  const found = new Map();

  const add = (url, source, alt = "") => {
    const normalized = normalizeImageUrl(url, pageUrl);
    if (!normalized || found.has(normalized) || found.size >= MAX_IMAGES) return;
    found.set(normalized, { url: normalized, source, alt });
  };

  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    const candidate =
      getBestSrcsetCandidate(getAttr(tag, "srcset")) ||
      getAttr(tag, "src") ||
      getAttr(tag, "data-src") ||
      getAttr(tag, "data-lazy-src");
    add(candidate, "img", getAttr(tag, "alt"));
  }

  for (const match of html.matchAll(/<(source|image)\b[^>]*>/gi)) {
    const tag = match[0];
    add(getBestSrcsetCandidate(getAttr(tag, "srcset")) || getAttr(tag, "href"), "source");
  }

  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0];
    const property = `${getAttr(tag, "property")} ${getAttr(tag, "name")}`.toLowerCase();
    const isImageMeta = /(^|\s)(og:image|og:image:url|og:image:secure_url|twitter:image|twitter:image:src)(\s|$)/.test(property);
    if (isImageMeta) add(getAttr(tag, "content"), "meta");
  }

  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    const rel = getAttr(tag, "rel").toLowerCase();
    const as = getAttr(tag, "as").toLowerCase();
    if (rel.includes("icon") || as === "image" || rel.includes("apple-touch-icon")) {
      add(getAttr(tag, "href"), "link");
    }
  }

  for (const match of html.matchAll(/url\((["']?)(.*?)\1\)/gi)) {
    const value = match[2];
    if (IMAGE_EXTENSIONS.test(value)) add(value, "css");
  }

  return [...found.values()].map((image, index) => ({
    ...image,
    id: index + 1,
    filename: guessName(image.url, index),
  }));
};

const collectAssetUrls = (html, pageUrl) => {
  const urls = new Map();
  const pageOrigin = pageUrl.origin;

  const add = (raw, source) => {
    const normalized = normalizeImageUrl(raw, pageUrl);
    if (!normalized) return;
    const url = new URL(normalized);
    const isAsset =
      url.origin === pageOrigin &&
      /\.(js|mjs|css)(\?.*)?$/i.test(url.pathname + url.search);
    if (isAsset && urls.size < MAX_ASSETS_TO_SCAN) urls.set(url.toString(), source);
  };

  for (const match of html.matchAll(/<(script|link)\b[^>]*>/gi)) {
    const tag = match[0];
    const src = getAttr(tag, "src") || getAttr(tag, "href");
    add(src, match[1].toLowerCase());
  }

  return [...urls.keys()];
};

const discoverImagesFromText = (text, pageUrl, source = "html data") => {
  const found = new Map();

  const add = (raw, source) => {
    const cleaned = decodeHtml(String(raw || ""))
      .replace(/\\u002F/g, "/")
      .replace(/\\\//g, "/")
      .replace(/\\u0026/g, "&")
      .replace(/\\u003D/g, "=")
      .replace(/^['"`(]+|['"`),;]+$/g, "");
    const normalized = normalizeImageUrl(cleaned, pageUrl);
    if (normalized && !found.has(normalized) && found.size < MAX_IMAGES) {
      found.set(normalized, { url: normalized, source });
    }
  };

  const imagePathPattern =
    /(?:https?:)?\/\/[^"'`\s)]+?\.(?:avif|gif|jpe?g|png|svg|webp|ico)(?:\?[^"'`\s)]*)?|(?:static|assets|images|media)\/[^"'`\s)]+?\.(?:avif|gif|jpe?g|png|svg|webp|ico)(?:\?[^"'`\s)]*)?|(?:\/|\.\/|\.\.\/)[^"'`\s)]+?\.(?:avif|gif|jpe?g|png|svg|webp|ico)(?:\?[^"'`\s)]*)?/gi;

  for (const match of text.matchAll(imagePathPattern)) {
    add(match[0], source);
  }

  for (const match of text.matchAll(/(?:src|url|image|thumbnail|poster|backgroundImage)["']?\s*[:=]\s*["']([^"']+)["']/gi)) {
    if (IMAGE_EXTENSIONS.test(match[1])) add(match[1], source);
  }

  return [...found.values()];
};

const discoverAssetImages = async (html, pageUrl) => {
  const assetUrls = collectAssetUrls(html, pageUrl);
  const discovered = new Map();

  await Promise.all(
    assetUrls.map(async (assetUrl) => {
      try {
        const response = await fetchPublic(assetUrl, {
          accept: "text/css,application/javascript,text/javascript,*/*",
          timeout: FETCH_TIMEOUT_MS,
        });
        if (!response.ok) return;
        const text = await readLimitedAssetText(response);
        discoverImagesFromText(text, pageUrl).forEach((image) => {
          if (!discovered.has(image.url) && discovered.size < MAX_IMAGES) {
            discovered.set(image.url, { ...image, source: "react asset" });
          }
        });
      } catch {
        // Some bundles block direct reads or are too large; skip and keep other discoveries.
      }
    }),
  );

  return [...discovered.values()];
};

const enrichImages = async (images) => {
  const limited = images.slice(0, MAX_IMAGES);
  const checks = limited.map(async (image, index) => {
    if (index >= MAX_HEAD_CHECKS) {
      return {
        ...image,
        contentType: "",
        size: null,
        downloadable: IMAGE_EXTENSIONS.test(image.url),
      };
    }

    try {
      const response = await fetchPublic(image.url, {
        method: "HEAD",
        accept: "image/*,*/*",
        timeout: IMAGE_TIMEOUT_MS,
      });
      const contentType = response.headers.get("content-type") || "";
      return {
        ...image,
        contentType,
        size: Number(response.headers.get("content-length")) || null,
        downloadable: response.ok && (contentType.startsWith("image/") || IMAGE_EXTENSIONS.test(image.url)),
      };
    } catch {
      return {
        ...image,
        contentType: "",
        size: null,
        downloadable: IMAGE_EXTENSIONS.test(image.url),
      };
    }
  });

  return Promise.all(checks);
};

export async function GET() {
  return NextResponse.json(
    { error: "POST a JSON body with the page URL you want to scan." },
    { status: 405, headers: { allow: "POST" } },
  );
}

export async function POST(request) {
  try {
    const { url } = await request.json();
    const pageUrl = await assertPublicHttpUrl(url);
    const response = await fetchPublic(pageUrl, {
      accept: "text/html,application/xhtml+xml",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Could not load that page. Status ${response.status}.` },
        { status: 400 },
      );
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      return NextResponse.json(
        { error: "That URL did not return an HTML webpage." },
        { status: 400 },
      );
    }

    const html = await readLimitedText(response);
    const imageMap = new Map();
    const addImage = (image) => {
      if (image?.url && !imageMap.has(image.url) && imageMap.size < MAX_IMAGES) {
        imageMap.set(image.url, image);
      }
    };

    discoverImages(html, pageUrl).forEach(addImage);
    discoverImagesFromText(html, pageUrl).forEach((image) =>
      addImage({ ...image, source: image.source || "html data" }),
    );
    const shouldScanAssets = imageMap.size < 8;
    let partialWarning = "";
    if (shouldScanAssets) {
      try {
        const assetImages = await discoverAssetImages(html, pageUrl);
        assetImages.forEach(addImage);
      } catch {
        partialWarning = "Some React assets took too long to scan. Showing the images found so far.";
      }
    }

    const images = await enrichImages(
      [...imageMap.values()].map((image, index) => ({
        ...image,
        id: index + 1,
        filename: image.filename || guessName(image.url, index),
      })),
    );

    return NextResponse.json({
      pageUrl: pageUrl.toString(),
      count: images.length,
      images,
      warning:
        partialWarning ||
        (images.length > MAX_HEAD_CHECKS
          ? "Large page found. Showing images quickly; size/type details may be missing for some results."
          : ""),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Could not scan that website." },
      { status: 400 },
    );
  }
}
