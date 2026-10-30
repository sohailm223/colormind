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
const SUPPORTED_FORMATS = new Set(["jpeg", "jpg", "png", "webp", "avif"]);

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const normalizeFormat = (value, fallback = "jpeg") => {
  const raw = String(value || "").toLowerCase().trim();
  if (!raw) return fallback;
  if (raw === "jpg") return "jpeg";
  return SUPPORTED_FORMATS.has(raw) ? raw : fallback;
};

const parsePreset = (rawPreset) => {
  try {
    const parsed = JSON.parse(rawPreset || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const qualitySteps = (base, format) => {
  if (format === "avif") {
    return [...new Set([base, 55, 45, 38, 32].map((quality) => clamp(quality, 25, 70)))];
  }
  if (format === "png") {
    return [...new Set([base, 80, 72, 64, 56, 48].map((quality) => clamp(quality, 40, 92)))];
  }
  return [...new Set([base, base - 8, base - 16, base - 24].map((quality) => clamp(quality, 40, 92)))];
};

const mimeForFormat = (format) => {
  if (format === "jpeg") return "image/jpeg";
  if (format === "png") return "image/png";
  if (format === "webp") return "image/webp";
  if (format === "avif") return "image/avif";
  return "application/octet-stream";
};

const encodeCandidate = (baseImage, format, quality, hasAlpha) => {
  let pipeline = baseImage.clone();

  if (format === "jpeg") {
    if (hasAlpha) pipeline = pipeline.flatten({ background: "#ffffff" });
    return pipeline.jpeg({
      quality,
      mozjpeg: true,
      progressive: true,
      optimizeScans: true,
      chromaSubsampling: "4:2:0",
    });
  }

  if (format === "png") {
    return pipeline.png({
      compressionLevel: 9,
      adaptiveFiltering: true,
      effort: 10,
      palette: true,
      quality,
    });
  }

  if (format === "avif") {
    return pipeline.avif({
      quality: clamp(quality, 25, 80),
      effort: 4,
      chromaSubsampling: hasAlpha ? "4:4:4" : "4:2:0",
    });
  }

  return pipeline.webp({
    quality,
    alphaQuality: quality,
    effort: 6,
    smartSubsample: true,
    preset: "picture",
  });
};

export async function POST(request) {
  let upload = null;
  let responseOwnsCleanup = false;

  try {
    upload = await readMultipartImageToTempFile(request, {
      maxFileBytes: MAX_UPLOAD_SIZE,
      allowedFields: ["preset", "output"],
    });

    const { file, fields } = upload;
    if (!file || file.size === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const sharp = (await import("sharp")).default;
    const preset = parsePreset(fields.preset);
    const requestedOutput = String(fields.output || "same").toLowerCase().trim();
    const qualityFraction = Number.isFinite(preset.quality) ? Number(preset.quality) : 0.76;
    const baseQuality = Math.round(clamp(qualityFraction, 0.4, 0.92) * 100);
    const requestedMaxDim = Number(preset.maxDim);
    const maxDim = Number.isFinite(requestedMaxDim) && requestedMaxDim > 0
      ? clamp(requestedMaxDim, 1, 16384)
      : 0;
    const hasMaxDim = maxDim > 0;

    let baseImage = sharp(file.path).rotate();
    const metadata = await baseImage.metadata();
    const targetFormat = normalizeFormat(
      requestedOutput === "same" ? metadata.format : requestedOutput,
      "jpeg",
    );

    if (
      hasMaxDim &&
      metadata.width &&
      metadata.height &&
      Math.max(metadata.width, metadata.height) > maxDim
    ) {
      baseImage = baseImage.resize({
        width: maxDim,
        height: maxDim,
        fit: "inside",
        withoutEnlargement: true,
        fastShrinkOnLoad: true,
      });
    }

    const steps = qualitySteps(baseQuality, targetFormat);
    let bestPath = "";
    let bestSize = Number.POSITIVE_INFINITY;

    for (let index = 0; index < steps.length; index += 1) {
      const candidatePath = path.join(upload.directory, `candidate-${index}.${targetFormat}`);
      await encodeCandidate(baseImage, targetFormat, steps[index], Boolean(metadata.hasAlpha)).toFile(candidatePath);
      const candidateSize = (await fs.stat(candidatePath)).size;

      if (candidateSize < bestSize) {
        if (bestPath) await fs.rm(bestPath, { force: true });
        bestPath = candidatePath;
        bestSize = candidateSize;
      } else {
        await fs.rm(candidatePath, { force: true });
      }

      if (bestSize <= file.size * 0.68) break;
    }

    if (!bestPath || !Number.isFinite(bestSize)) {
      throw new Error("Image processing failed.");
    }

    const response = streamTempFileAndCleanup(upload.directory, bestPath, {
      "Content-Type": mimeForFormat(targetFormat),
      "Content-Disposition": `attachment; filename=optimized.${targetFormat}`,
      "Content-Length": String(bestSize),
      "Cache-Control": "no-store, max-age=0",
      "x-original-size": String(file.size),
      "x-optimized-size": String(bestSize),
      "x-output-format": targetFormat,
    });
    responseOwnsCleanup = true;
    return response;
  } catch (error) {
    const status = Number.isInteger(error?.status) ? error.status : 500;
    return NextResponse.json(
      {
        error:
          status < 500
            ? error.message || "The image request could not be read."
            : "Image processing failed. Check that the image is supported and try again.",
      },
      { status },
    );
  } finally {
    if (upload?.directory && !responseOwnsCleanup) {
      await removeTempDirectory(upload.directory);
    }
  }
}
