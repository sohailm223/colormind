import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";
import {
  readMultipartImageToTempFile,
  removeTempDirectory,
  streamTempFileAndCleanup,
} from "@/lib/streamMultipartImage.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const MIN_TARGET_BYTES = 20 * 1024;
const MAX_TARGET_BYTES = 5 * 1024 * 1024;
const OUTPUTS = new Set(["original", "jpg", "png", "webp"]);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const outputFor = (value, source) => {
  const requested = String(value || "original").toLowerCase();
  if (!OUTPUTS.has(requested)) return "";
  if (requested !== "original") return requested;
  return source === "jpeg" || source === "jpg" ? "jpg" : source === "png" || source === "webp" ? source : "";
};

const mimeFor = (format) => ({ jpg: "image/jpeg", png: "image/png", webp: "image/webp" }[format] || "application/octet-stream");

const encode = (image, format, quality, hasAlpha) => {
  if (format === "jpg") {
    return image.flatten({ background: "#ffffff" }).jpeg({ quality, mozjpeg: true, progressive: true, optimizeScans: true, chromaSubsampling: "4:2:0" });
  }
  if (format === "png") {
    return image.png({ compressionLevel: 9, adaptiveFiltering: true, effort: 10, palette: quality < 82, quality });
  }
  return image.webp({ quality, alphaQuality: quality, effort: 6, smartSubsample: true, preset: hasAlpha ? "picture" : "photo" });
};

export async function POST(request) {
  let upload;
  let responseOwnsCleanup = false;

  try {
    upload = await readMultipartImageToTempFile(request, {
      maxFileBytes: MAX_UPLOAD_SIZE,
      allowedFields: ["targetKB", "output"],
    });
    if (!upload.file?.size) return NextResponse.json({ error: "Choose an image to compress." }, { status: 400 });

    const targetKB = Number(upload.fields.targetKB);
    const targetBytes = Math.round(targetKB * 1024);
    if (!Number.isFinite(targetBytes) || targetBytes < MIN_TARGET_BYTES || targetBytes > MAX_TARGET_BYTES) {
      return NextResponse.json({ error: "Choose a target between 20 KB and 5120 KB." }, { status: 400 });
    }

    const sharp = (await import("sharp")).default;
    const probe = sharp(upload.file.path, { animated: true }).rotate();
    const metadata = await probe.metadata();
    if (Number(metadata.pages || 1) > 1) {
      return NextResponse.json({ error: "Animated images are not compressed here because preserving every frame needs a separate workflow." }, { status: 415 });
    }
    const format = outputFor(upload.fields.output, metadata.format);
    if (!format) return NextResponse.json({ error: "Use a JPG, PNG, or WebP source, or choose JPG, PNG, or WebP output." }, { status: 415 });

    let best = null;
    let reached = null;
    const qualities = [90, 82, 74, 66, 58, 50, 42];
    const scales = [1, 0.9, 0.8, 0.7, 0.6];
    let attempt = 0;

    for (const scale of scales) {
      for (const quality of qualities) {
        const candidatePath = path.join(upload.directory, `target-${attempt++}.${format}`);
        let image = sharp(upload.file.path).rotate();
        if (scale < 1 && metadata.width && metadata.height) {
          image = image.resize({ width: Math.max(1, Math.round(metadata.width * scale)), height: Math.max(1, Math.round(metadata.height * scale)), fit: "inside", withoutEnlargement: true });
        }
        await encode(image, format, quality, Boolean(metadata.hasAlpha)).toFile(candidatePath);
        const size = (await fs.stat(candidatePath)).size;
        const candidate = { path: candidatePath, size, quality, scale };
        if (!best || size < best.size) best = candidate;
        if (size <= targetBytes && (!reached || size > reached.size)) reached = candidate;
      }
      if (reached) break;
    }

    const result = reached || best;
    if (!result) throw new Error("No compression candidate was produced.");
    const outputMeta = await sharp(result.path).metadata();
    const name = String(upload.file.name || "image").replace(/\.[^.]+$/, "").replace(/[^\w.-]+/g, "-").slice(0, 80) || "image";
    const response = streamTempFileAndCleanup(upload.directory, result.path, {
      "Content-Type": mimeFor(format),
      "Content-Disposition": `attachment; filename="${name}-compressed.${format}"`,
      "Content-Length": String(result.size),
      "Cache-Control": "no-store, max-age=0",
      "x-original-size": String(upload.file.size),
      "x-compressed-size": String(result.size),
      "x-target-bytes": String(targetBytes),
      "x-target-reached": String(Boolean(reached)),
      "x-output-format": format,
      "x-width": String(outputMeta.width || ""),
      "x-height": String(outputMeta.height || ""),
      "x-quality": String(result.quality),
    });
    responseOwnsCleanup = true;
    return response;
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Image compression failed. Try another file." }, { status: Number.isInteger(error?.status) ? error.status : 500 });
  } finally {
    if (upload?.directory && !responseOwnsCleanup) await removeTempDirectory(upload.directory);
  }
}
