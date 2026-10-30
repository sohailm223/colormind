import JSZip from "jszip";
import { NextResponse } from "next/server";

import { readJson } from "@/lib/apiErrors";
import { assertPublicHttpUrl } from "@/lib/publicUrlSafety.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_DOWNLOADS = 50;
const MAX_TOTAL_BYTES = 180 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 20_000;
const USER_AGENT =
  "Mozilla/5.0 (compatible; PixHolmImageDownloader/1.0; +https://PixHolm.com)";

const URL_VALIDATION_MESSAGES = {
  invalidMessage: "Invalid image URL.",
  protocolMessage: "Only http and https image URLs are supported.",
  privateMessage: "Private network URLs are not supported.",
  resolutionMessage: "Could not resolve that host.",
};

const fetchPublic = async (url, redirects = 0) => {
  const safeUrl = await assertPublicHttpUrl(url.toString(), URL_VALIDATION_MESSAGES);
  const response = await fetch(safeUrl, {
    redirect: "manual",
    headers: {
      "user-agent": USER_AGENT,
      accept: "image/*,*/*",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if ([301, 302, 303, 307, 308].includes(response.status)) {
    if (redirects >= 3) throw new Error("Too many redirects.");
    const location = response.headers.get("location");
    if (!location) throw new Error("Redirect did not include a location.");
    return fetchPublic(new URL(location, safeUrl), redirects + 1);
  }

  return response;
};

const sanitizeFilename = (value, index) =>
  String(value || `image-${index + 1}`)
    .replace(/[^\w.\-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90) || `image-${index + 1}`;

const extensionFromType = (contentType) => {
  if (contentType.includes("jpeg")) return "jpg";
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  if (contentType.includes("gif")) return "gif";
  if (contentType.includes("svg")) return "svg";
  if (contentType.includes("avif")) return "avif";
  return "img";
};

const ensureExtension = (filename, contentType) => {
  if (/\.[a-z0-9]{2,5}$/i.test(filename)) return filename;
  return `${filename}.${extensionFromType(contentType)}`;
};

const downloadImage = async (image, index) => {
  const response = await fetchPublic(image.url);

  if (!response.ok) {
    throw new Error(`Could not download image ${index + 1}.`);
  }

  const contentType = response.headers.get("content-type") || "application/octet-stream";
  const buffer = Buffer.from(await response.arrayBuffer());

  if (buffer.byteLength === 0) {
    throw new Error(`Image ${index + 1} is empty.`);
  }

  return {
    buffer,
    contentType,
    filename: ensureExtension(sanitizeFilename(image.filename, index), contentType),
  };
};

export async function POST(request) {
  try {
    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;

    const images = Array.isArray(parsed.body?.images) ? parsed.body.images : [];
    const selected = images
      .filter((image) => image?.url)
      .slice(0, MAX_DOWNLOADS);

    if (!selected.length) {
      return NextResponse.json({ error: "Select at least one image." }, { status: 400 });
    }

    const downloaded = [];
    let totalBytes = 0;

    for (let index = 0; index < selected.length; index += 1) {
      const image = await downloadImage(selected[index], index);
      totalBytes += image.buffer.byteLength;

      if (totalBytes > MAX_TOTAL_BYTES) {
        throw new Error("Selected images are too large to download together.");
      }

      downloaded.push(image);
    }

    if (downloaded.length === 1) {
      const image = downloaded[0];
      return new NextResponse(image.buffer, {
        headers: {
          "content-type": image.contentType,
          "content-disposition": `attachment; filename="${image.filename}"`,
          "cache-control": "no-store",
        },
      });
    }

    const zip = new JSZip();
    const usedNames = new Map();

    downloaded.forEach((image, index) => {
      const count = usedNames.get(image.filename) || 0;
      usedNames.set(image.filename, count + 1);
      const filename =
        count === 0 ? image.filename : image.filename.replace(/(\.[^.]+)?$/, `-${index + 1}$1`);
      zip.file(filename, image.buffer);
    });

    const archive = await zip.generateAsync({ type: "nodebuffer", compression: "STORE" });

    return new NextResponse(archive, {
      headers: {
        "content-type": "application/zip",
        "content-disposition": 'attachment; filename="PixHolm-images.zip"',
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Could not download the selected images." },
      { status: 400 },
    );
  }
}
