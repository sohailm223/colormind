import { NextResponse } from "next/server";
import { readMultipart } from "@/lib/apiErrors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUPPORTED_FORMATS = new Set(["png", "jpg", "jpeg", "webp", "avif", "gif"]);
const ANIMATION_FORMATS = new Set(["gif", "webp", "avif"]);
const TRANSPARENCY_FORMATS = new Set(["png", "webp", "avif", "gif"]);
const MAX_UPLOAD_SIZE = 24 * 1024 * 1024;

const normalizeFormat = (format) => {
  const value = String(format || "").toLowerCase().trim();
  if (value === "jpeg") return "jpg";
  return SUPPORTED_FORMATS.has(value) ? value : "";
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
    return image
      .flatten({ background: "#ffffff" })
      .jpeg({
        quality,
        mozjpeg: true,
        progressive: true,
        optimizeScans: true,
        chromaSubsampling: "4:4:4",
      })
      .toBuffer();
  }

  if (outputFormat === "png") {
    return image
      .png({
        compressionLevel: 9,
        adaptiveFiltering: true,
        effort: 10,
        palette: false,
      })
      .toBuffer();
  }

  if (outputFormat === "webp") {
    return image
      .webp({
        quality,
        alphaQuality: quality,
        effort: 6,
        smartSubsample: true,
        preset: "picture",
      })
      .toBuffer();
  }

  if (outputFormat === "avif") {
    return image
      .avif({
        quality,
        effort: 6,
        chromaSubsampling: "4:4:4",
      })
      .toBuffer();
  }

  return image
    .gif({
      effort: 7,
      dither: 0.8,
    })
    .toBuffer();
};

export async function POST(request) {
  try {
    const sharp = (await import("sharp")).default;
    const { form, response } = await readMultipart(request);
    if (response) return response;
    const file = form.get("file");
    const inputFormat = normalizeFormat(form.get("inputFormat"));
    const outputFormat = normalizeFormat(form.get("outputFormat"));
    const quality = clamp(Number(form.get("quality")) || 86, 40, 100);
    const maxWidth = Number(form.get("maxWidth")) || 0;
    const maxHeight = Number(form.get("maxHeight")) || 0;

    if (!file) {
      return NextResponse.json({ error: "Upload an image to convert." }, { status: 400 });
    }

    if (!outputFormat) {
      return NextResponse.json({ error: "Choose a supported output format." }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_SIZE) {
      return NextResponse.json({ error: "Image must be 24 MB or smaller." }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const probe = sharp(inputBuffer, { animated: true });
    const metadata = await probe.metadata();
    const detectedFormat = normalizeFormat(metadata.format);

    if (inputFormat && detectedFormat && inputFormat !== detectedFormat) {
      return NextResponse.json(
        {
          error: `This page expects ${inputFormat.toUpperCase()} input, but your file looks like ${detectedFormat.toUpperCase()}.`,
        },
        { status: 400 },
      );
    }

    const isAnimated = Number(metadata.pages || 1) > 1;
    const preserveAnimation = isAnimated && ANIMATION_FORMATS.has(outputFormat);
    const outputSupportsTransparency = TRANSPARENCY_FORMATS.has(outputFormat);
    let image = sharp(inputBuffer, {
      animated: preserveAnimation,
    }).rotate();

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

    const outputBuffer = await encode(image, outputFormat, quality);
    const outputName = `${sanitizeName(file.name)}.${extensionForFormat(outputFormat)}`;

    return new Response(outputBuffer, {
      status: 200,
      headers: {
        "content-type": mimeForFormat(outputFormat),
        "content-disposition": `attachment; filename="${outputName}"`,
        "cache-control": "no-store, max-age=0",
        "x-input-format": detectedFormat || inputFormat || "unknown",
        "x-output-format": outputFormat,
        "x-original-size": String(inputBuffer.length),
        "x-converted-size": String(outputBuffer.length),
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
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Image conversion failed." },
      { status: 500 },
    );
  }
}
