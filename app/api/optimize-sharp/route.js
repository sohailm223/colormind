import { NextResponse } from "next/server";

export const runtime = "nodejs";        // 🔴 REQUIRED for sharp
export const dynamic = "force-dynamic"; // 🔴 REQUIRED to avoid build-time execution

export async function POST(req) {
  try {
    // ✅ LAZY IMPORT (THIS FIXES THE BUILD)
    const sharp = (await import("sharp")).default;

    const form = await req.formData();

    const file = form.get("file");
    const preset = JSON.parse(form.get("preset") || "{}");
    let { quality = 0.8, maxDim = 2000 } = preset;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // sanity: quality and maxDim
    quality = Number.isFinite(quality) ? quality : 0.8;
    maxDim = Number.isFinite(maxDim) && maxDim > 0 ? maxDim : 2000;

    // File -> Buffer
    const arr = await file.arrayBuffer();
    let buf = Buffer.from(arr);

    let image = sharp(buf);
    const meta = await image.metadata();

    let width = meta.width || 0;
    let height = meta.height || 0;

    // Resize only if needed
    if (width > 0 && height > 0 && Math.max(width, height) > maxDim) {
      const scale = maxDim / Math.max(width, height);
      const newWidth = Math.max(1, Math.round(width * scale));
      const newHeight = Math.max(1, Math.round(height * scale));
      image = image.resize(newWidth, newHeight);
    }

    const outputExt = preset.format || meta.format || "jpeg";
    const q = Math.round(quality * 100);

    if (outputExt === "png") {
      image = image.png({ quality: q });
    } else if (outputExt === "webp") {
      image = image.webp({ quality: q });
    } else {
      image = image.jpeg({ quality: q });
    }

    const output = await image.toBuffer();

    return new Response(output, {
      status: 200,
      headers: {
        "Content-Type": `image/${outputExt}`,
        "Content-Disposition": `attachment; filename=optimized.${outputExt}`,
      },
    });
  } catch (err) {
    console.error("SERVER ERROR:", err);
    return NextResponse.json(
      { error: err.message || "Image processing failed" },
      { status: 500 }
    );
  }
}
