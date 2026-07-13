import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();

export async function GET(_req, { params }) {
  try {
    const { token, fileId } = params;
    if (!token || !fileId) return NextResponse.json({ error: "Missing params." }, { status: 400 });

    const bundlePath = path.join(STORAGE_ROOT, token, "bundle.json");
    const bundleRaw = await fs.readFile(bundlePath, "utf8");
    const bundle = JSON.parse(bundleRaw);

    if (Date.now() > bundle.expiresAt) return NextResponse.json({ expired: true }, { status: 410 });

    const filePath = path.join(STORAGE_ROOT, token, "files", fileId);
    const stat = await fs.stat(filePath);

    // We do not reliably know mime here; serve as octet-stream unless stored in bundle.
    const fileMeta = (bundle.files || []).find((f) => f.id === fileId);
    const contentType = fileMeta?.type || "application/octet-stream";

    const bytes = await fs.readFile(filePath);
    return new NextResponse(bytes, {
      headers: {
        "content-type": contentType,
        "content-length": String(stat.size),
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Preview failed." }, { status: 404 });
  }
}
