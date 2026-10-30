import { randomUUID } from "node:crypto";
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

const OUTPUT_FORMATS = new Set(["png", "jpg", "jpeg", "webp", "avif", "gif"]);
const INPUT_FORMATS = new Set([...OUTPUT_FORMATS, "heic", "heif"]);
const HEIF_INPUT_FORMATS = new Set(["heic", "heif"]);
const ANIMATION_FORMATS = new Set(["gif", "webp", "avif"]);
const TRANSPARENCY_FORMATS = new Set(["png", "webp", "avif", "gif"]);
const MAX_UPLOAD_SIZE = 24 * 1024 * 1024;

const normalizeOutputFormat = (format) => {
  const value = String(format || "").toLowerCase().trim();
  if (value === "jpeg") return "jpg";
  return OUTPUT_FORMATS.has(value) ? value : "";
};

const normalizeInputFormat = (format) => {
  const value = String(format || "").toLowerCase().trim();
  if (value === "jpeg") return "jpg";
  return INPUT_FORMATS.has(value) ? value : "";
};

const mimeForFormat = (format) => {
  if (format === "jpg") return "image/jpeg";
  if (format === "png") return "image/png";
  if (format === "webp") return "image/webp";
  if (format === "avif") return "image/avif";
  if (format === "gif") return "image/gif";
  return "application/octet-stream";
};

const extensionForFormat = (format) => (format === "jpg" ? "jpg" : format);

const sanitizeName = (name = "converted-image") =>
  name
    .replace(/\.[^.]+$/, "")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "converted-image";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const encode = (image, outputFormat, quality) => {
  if (outputFormat === "jpg") {
    return image.flatten({ background: "#ffffff" }).jpeg({
      quality,
      mozjpeg: true,
      progressive: true,
      optimizeScans: true,
      chromaSubsampling: "4:4:4",
    });
  }

  if (outputFormat === "png") {
    return image.png({
      compressionLevel: 9,
      adaptiveFiltering: true,
      effort: 10,
      palette: false,
    });
  }

  if (outputFormat === "webp") {
    return image.webp({
      quality,
      alphaQuality: quality,
      effort: 6,
      smartSubsample: true,
      preset: "picture",
    });
  }

  if (outputFormat === "avif") {
    return image.avif({
      quality,
      effort: 6,
      chromaSubsampling: "4:4:4",
    });
  }

  return image.gif({ effort: 7, dither: 0.8 });
};

export async function POST(request) {
  let upload = null;
  let responseOwnsCleanup = false;

  try {
    upload = await readMultipartImageToTempFile(request, {
      maxFileBytes: MAX_UPLOAD_SIZE,
      allowedFields: ["inputFormat", "outputFormat", "quality", "maxWidth", "maxHeight"],
    });

    const { file, fields } = upload;
    if (!file || file.size === 0) {
      return NextResponse.json({ error: "Upload an image to convert." }, { status: 400 });
    }

    const sharp = (await import("sharp")).default;
    const fileExtension = path.extname(file.name || "").slice(1).toLowerCase();
    const inputFormat = normalizeInputFormat(fields.inputFormat || fileExtension);
    const outputFormat = normalizeOutputFormat(fields.outputFormat);
    const quality = clamp(Number(fields.quality) || 86, 40, 100);
    const maxWidth = clamp(Number(fields.maxWidth) || 0, 0, 10000);
    const maxHeight = clamp(Number(fields.maxHeight) || 0, 0, 10000);

    if (!outputFormat) {
      return NextResponse.json({ error: "Choose a supported output format." }, { status: 400 });
    }

    let source = file.path;
    let metadata;
    let detectedFormat = "";

    if (HEIF_INPUT_FORMATS.has(inputFormat)) {
      try {
        const heicConvertModule = await import("heic-convert");
        const convertHeic = heicConvertModule.default || heicConvertModule;
        const sourceBuffer = await fs.readFile(file.path);
        const decodedPng = await convertHeic({ buffer: sourceBuffer, format: "PNG" });
        source = Buffer.from(decodedPng);
        metadata = await sharp(source).metadata();
        detectedFormat = inputFormat;
      } catch {
        const error = new Error("Could not read this HEIC or HEIF image. Check that the file is valid and try again.");
        error.status = 400;
        throw error;
      }
    } else {
      metadata = await sharp(file.path, { animated: true }).metadata();
      detectedFormat = normalizeOutputFormat(metadata.format);

      if (inputFormat && detectedFormat && inputFormat !== detectedFormat) {
        return NextResponse.json(
          {
            error: `This page expects ${inputFormat.toUpperCase()} input, but your file looks like ${detectedFormat.toUpperCase()}.`,
          },
          { status: 400 },
        );
      }
    }

    const isAnimated = !HEIF_INPUT_FORMATS.has(inputFormat) && Number(metadata.pages || 1) > 1;
    const preserveAnimation = isAnimated && ANIMATION_FORMATS.has(outputFormat);
    const outputSupportsTransparency = TRANSPARENCY_FORMATS.has(outputFormat);
    let image = sharp(source, { animated: preserveAnimation }).rotate();

    if (!outputSupportsTransparency && outputFormat !== "jpg") {
      image = image.flatten({ background: "#ffffff" });
    }

    if ((maxWidth > 0 || maxHeight > 0) && metadata.width && metadata.height) {
      image = image.resize({
        width: maxWidth > 0 ? Math.round(maxWidth) : undefined,
        height: maxHeight > 0 ? Math.round(maxHeight) : undefined,
        fit: "inside",
        withoutEnlargement: true,
        fastShrinkOnLoad: true,
      });
    }

    const outputFormatExtension = extensionForFormat(outputFormat);
    const outputPath = path.join(upload.directory, `converted-${randomUUID()}.${outputFormatExtension}`);
    await encode(image, outputFormat, quality).toFile(outputPath);
    const outputStat = await fs.stat(outputPath);
    const outputName = `${sanitizeName(file.name)}.${outputFormatExtension}`;

    const response = streamTempFileAndCleanup(upload.directory, outputPath, {
      "content-type": mimeForFormat(outputFormat),
      "content-disposition": `attachment; filename="${outputName}"`,
      "content-length": String(outputStat.size),
      "cache-control": "no-store, max-age=0",
      "x-input-format": detectedFormat || inputFormat || "unknown",
      "x-output-format": outputFormat,
      "x-original-size": String(file.size),
      "x-converted-size": String(outputStat.size),
      "x-width": String(metadata.width || ""),
      "x-height": String(metadata.height || ""),
      "x-animated-input": String(isAnimated),
      "x-animation-preserved": String(preserveAnimation),
      "x-transparency-rule":
        outputFormat === "jpg"
          ? "transparency-flattened-white"
          : outputSupportsTransparency
            ? "transparency-preserved-if-present"
            : "transparency-flattened-white",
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
            : "Image conversion failed. Check that the image is supported and try again.",
      },
      { status },
    );
  } finally {
    if (upload?.directory && !responseOwnsCleanup) {
      await removeTempDirectory(upload.directory);
    }
  }
}
