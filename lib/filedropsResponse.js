/*
 * FileDrops responses that stream.
 *
 * A 5 GB drop cannot be read into a Buffer: `fs.readFile` on a file that size
 * takes the whole process down with it. Everything here hands the browser a
 * stream and, for single files, honours Range requests so a download can be
 * paused and resumed instead of starting over.
 */
import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";

/* Header values must survive a trip through the HTTP header parser. */
function asciiFileName(name) {
  const ascii = String(name || "download")
    .replace(/[^\x20-\x7e]/g, "_")
    .replace(/["\\]/g, "_")
    .trim();
  const safe = ascii.replace(/^\.+/, "").slice(0, 120);
  return safe || "download";
}

export function contentDisposition(name, disposition = "attachment") {
  const fallback = asciiFileName(name);
  return `${disposition}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(String(name || fallback))}`;
}

/*
 * Parse a single-range "bytes=a-b" header. Returns null when the header is not
 * understood (serve the whole file then, which is what the spec asks for) and
 * "invalid" when the range cannot be satisfied.
 */
export function parseRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (!match) return null;

  const [, startRaw, endRaw] = match;
  if (startRaw === "" && endRaw === "") return "invalid";

  if (startRaw === "") {
    const suffix = Number(endRaw);
    if (!Number.isFinite(suffix) || suffix <= 0) return "invalid";
    return { start: Math.max(0, size - suffix), end: size - 1 };
  }

  const start = Number(startRaw);
  const end = endRaw === "" ? size - 1 : Number(endRaw);

  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return "invalid";
  return { start, end: Math.min(end, size - 1) };
}

/*
 * Stream one stored file. `inline` previews, `attachment` downloads.
 */
export async function streamFileResponse(request, { filePath, fileName, contentType, disposition = "attachment" }) {
  const stat = await fs.stat(filePath);
  const size = stat.size;

  const headers = {
    "content-type": contentType || "application/octet-stream",
    "accept-ranges": "bytes",
    "cache-control": "no-store",
    "last-modified": stat.mtime.toUTCString(),
  };

  if (fileName) headers["content-disposition"] = contentDisposition(fileName, disposition);

  const range = parseRange(request.headers.get("range"), size);

  if (range === "invalid") {
    return new NextResponse(null, {
      status: 416,
      headers: { ...headers, "content-range": `bytes */${size}` },
    });
  }

  if (range) {
    headers["content-range"] = `bytes ${range.start}-${range.end}/${size}`;
    headers["content-length"] = String(range.end - range.start + 1);
    return new NextResponse(Readable.toWeb(createReadStream(filePath, { start: range.start, end: range.end })), {
      status: 206,
      headers,
    });
  }

  headers["content-length"] = String(size);
  return new NextResponse(Readable.toWeb(createReadStream(filePath)), { status: 200, headers });
}
