import sharp from "sharp";

export async function POST(req) {
  try {
    const form = await req.formData();

    const file = form.get("file");
    const preset = JSON.parse(form.get("preset"));
    const { quality = 0.8, maxDim = 2000 } = preset;

    // Convert File to Buffer
    const arr = await file.arrayBuffer();
    let buf = Buffer.from(arr);

    // Use Sharp
    let image = sharp(buf);
    const meta = await image.metadata();

    // Resize if needed
    let width = meta.width;
    let height = meta.height;

    if (Math.max(width, height) > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      image = image.resize(width, height);
    }

    // Output format
    const outputExt = preset.format || meta.format || "jpeg";

    if (outputExt === "png") {
      image = image.png({ quality: Math.round(quality * 100) });
    } else if (outputExt === "webp") {
      image = image.webp({ quality: Math.round(quality * 100) });
    } else {
      image = image.jpeg({ quality: Math.round(quality * 100) });
    }

    const output = await image.toBuffer();

    return new Response(output, {
      status: 200,
      headers: {
        "Content-Type": `image/${outputExt}`,
      },
    });
  } catch (err) {
    console.error("SERVER ERROR:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
