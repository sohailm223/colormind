import { NextResponse } from "next/server";
import { readMultipart } from "@/lib/apiErrors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const qualitySteps = (base, format) => {
  if (format === "avif") {
    // AVIF holds up at much lower quality numbers than the other encoders.
    const withBase = [base, 55, 45, 38, 32];
    return [...new Set(withBase.map((q) => clamp(q, 25, 70)))];
  }
  if (format === "png") {
    const fallback = [80, 72, 64, 56, 48];
    const withBase = [base, ...fallback];
    return [...new Set(withBase.map((q) => clamp(q, 40, 92)))];
  }
  const q1 = clamp(base, 40, 92);
  const q2 = clamp(base - 8, 40, 92);
  const q3 = clamp(base - 16, 40, 92);
  const q4 = clamp(base - 24, 40, 92);
  return [...new Set([q1, q2, q3, q4])];
};

const mimeForFormat = (format) => {
  if (format === "jpeg") return "image/jpeg";
  if (format === "png") return "image/png";
  if (format === "webp") return "image/webp";
  if (format === "avif") return "image/avif";
  return "application/octet-stream";
};

const encodeCandidate = async (baseImage, format, quality, hasAlpha) => {
  let pipeline = baseImage.clone();

  if (format === "jpeg") {
    if (hasAlpha) {
      pipeline = pipeline.flatten({ background: "#ffffff" });
    }
    return pipeline
      .jpeg({
        quality,
        mozjpeg: true,
        progressive: true,
        optimizeScans: true,
        chromaSubsampling: "4:2:0",
      })
      .toBuffer();
  }

  if (format === "png") {
    return pipeline
      .png({
        compressionLevel: 9,
        adaptiveFiltering: true,
        effort: 10,
        palette: true,
        quality,
      })
      .toBuffer();
  }

  if (format === "avif") {
    return pipeline
      .avif({
        quality: clamp(quality, 25, 80),
        effort: 4,
        chromaSubsampling: hasAlpha ? "4:4:4" : "4:2:0",
      })
      .toBuffer();
  }

  return pipeline
    .webp({
      quality,
      alphaQuality: quality,
      effort: 6,
      smartSubsample: true,
      preset: "picture",
    })
    .toBuffer();
};

export async function POST(req) {
  try {
    const sharp = (await import("sharp")).default;
    const { form, response } = await readMultipart(req);
    if (response) return response;

    const file = form.get("file");
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const preset = parsePreset(form.get("preset"));
    const requestedOutput = String(form.get("output") || "same")
      .toLowerCase()
      .trim();

    const inputArrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(inputArrayBuffer);

    const qualityFraction = Number.isFinite(preset.quality)
      ? Number(preset.quality)
      : 0.76;
    const baseQuality = Math.round(clamp(qualityFraction, 0.4, 0.92) * 100);

    const maxDim = Number(preset.maxDim);
    const hasMaxDim = Number.isFinite(maxDim) && maxDim > 0;

    let baseImage = sharp(inputBuffer).rotate();
    const metadata = await baseImage.metadata();

    const targetFormat = normalizeFormat(
      requestedOutput === "same" ? metadata.format : requestedOutput,
      "jpeg"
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
    let bestBuffer = null;

    for (const q of steps) {
      const candidate = await encodeCandidate(
        baseImage,
        targetFormat,
        q,
        Boolean(metadata.hasAlpha)
      );

      if (!bestBuffer || candidate.length < bestBuffer.length) {
        bestBuffer = candidate;
      }

      if (bestBuffer && bestBuffer.length <= inputBuffer.length * 0.68) {
        break;
      }
    }

    if (!bestBuffer) {
      throw new Error("Image processing failed");
    }

    return new Response(bestBuffer, {
      status: 200,
      headers: {
        "Content-Type": mimeForFormat(targetFormat),
        "Content-Disposition": `attachment; filename=optimized.${targetFormat}`,
        "Cache-Control": "no-store, max-age=0",
        "x-original-size": String(inputBuffer.length),
        "x-optimized-size": String(bestBuffer.length),
        "x-output-format": targetFormat,
      },
    });
  } catch (error) {
    console.error("SERVER ERROR:", error);
    return NextResponse.json(
      { error: error.message || "Image processing failed" },
      { status: 500 }
    );
  }
}
