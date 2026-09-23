import dns from "node:dns/promises";
import net from "node:net";

import { NextResponse } from "next/server";

import { jsonError, readJson } from "@/lib/apiErrors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 10 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 18_000;
const USER_AGENT = "Mozilla/5.0 (compatible; ColorMindImageImport/1.0; +https://colormind.space)";
const PRIVATE_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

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
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Enter a valid image URL.");
  }

  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid image URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only http and https image URLs are supported.");
  }

  const hostname = url.hostname.toLowerCase();
  if (PRIVATE_HOSTS.has(hostname) || (net.isIP(hostname) && isPrivateIp(hostname))) {
    throw new Error("Private network image URLs are not supported.");
  }

  const addresses = await dns.lookup(hostname, { all: true });
  if (addresses.some((entry) => isPrivateIp(entry.address))) {
    throw new Error("Private network image URLs are not supported.");
  }

  return url;
};

const fetchPublic = async (url, redirects = 0) => {
  const safeUrl = await assertPublicHttpUrl(url.toString());
  const response = await fetch(safeUrl, {
    redirect: "manual",
    headers: {
      "user-agent": USER_AGENT,
      accept: "image/avif,image/webp,image/png,image/jpeg,image/*,*/*;q=0.8",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if ([301, 302, 303, 307, 308].includes(response.status)) {
    if (redirects >= 3) throw new Error("Too many redirects while reading the image.");
    const location = response.headers.get("location");
    if (!location) throw new Error("The image URL redirected without a location.");
    return fetchPublic(new URL(location, safeUrl), redirects + 1);
  }

  return { response, safeUrl };
};

const extensionFromType = (contentType) => {
  if (contentType.includes("jpeg")) return "jpg";
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return "jpg";
};

const typeFromUrl = (url) => {
  const path = url.pathname.toLowerCase();
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".webp")) return "image/webp";
  return "";
};

const typeFromBytes = (buffer) => {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return "";
};

const sanitizeFilename = (value, contentType) => {
  const fallback = `remote-image.${extensionFromType(contentType)}`;
  const name =
    decodeURIComponent(value || "")
      .split("/")
      .filter(Boolean)
      .pop()
      ?.split("?")?.[0] || fallback;

  const safe = name
    .replace(/[^\w.\-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

  if (!safe) return fallback;
  if (/\.(jpe?g|png|webp)$/i.test(safe)) return safe;
  return `${safe}.${extensionFromType(contentType)}`;
};

export async function POST(request) {
  const { body, response: parseError } = await readJson(request);
  if (parseError) return parseError;

  const url = typeof body?.url === "string" ? body.url.trim() : "";
  if (!url) {
    return jsonError("Paste a direct image URL to download.", 400);
  }

  try {
    const { response, safeUrl } = await fetchPublic(url);

    if (!response.ok) {
      throw new Error("Could not fetch that image URL.");
    }

    const reportedLength = Number(response.headers.get("content-length") || 0);
    if (reportedLength > MAX_BYTES) {
      throw new Error("Remote image must be 10 MB or smaller.");
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    if (!buffer.byteLength) {
      throw new Error("The image URL returned an empty file.");
    }
    if (buffer.byteLength > MAX_BYTES) {
      throw new Error("Remote image must be 10 MB or smaller.");
    }

    const responseType = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
    const contentType =
      (ALLOWED_TYPES.has(responseType) && responseType) ||
      typeFromUrl(safeUrl) ||
      typeFromBytes(buffer);

    if (!ALLOWED_TYPES.has(contentType)) {
      throw new Error("Use a direct JPG, PNG, or WebP image URL.");
    }

    const filename = sanitizeFilename(safeUrl.pathname, contentType);
    return new NextResponse(buffer, {
      headers: {
        "content-type": contentType,
        "content-length": String(buffer.byteLength),
        "content-disposition": `attachment; filename="${filename}"`,
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Could not import this image URL.";
    return jsonError(message, 400);
  }
}
