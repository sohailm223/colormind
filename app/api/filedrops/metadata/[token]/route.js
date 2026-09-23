import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { FILEDROPS_PREVIEW_MAX_BYTES } from "@/lib/filedropsLimits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();
const MAX_DOWNLOADS = 3;

async function readBundle(token) {
  const bundlePath = path.join(STORAGE_ROOT, token, "bundle.json");
  const raw = await fs.readFile(bundlePath, "utf8");
  return JSON.parse(raw);
}

function isExpired(bundle) {
  return Date.now() > (bundle?.expiresAt || 0);
}

async function deleteBundle(token) {
  // best-effort removal
  await fs.rm(path.join(STORAGE_ROOT, token), { recursive: true, force: true });
}

function guessPreviewKind(file) {
  const t = (file?.type || "").toLowerCase();
  const n = (file?.name || "").toLowerCase();

  if (t.startsWith("image/") || /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(n)) return "image";
  if (t.startsWith("video/") || /\.(mp4|webm|ogg)$/i.test(n)) return "video";
  if (t.startsWith("audio/") || /\.(mp3|wav|ogg|aac)$/i.test(n)) return "audio";
  if (t === "application/pdf" || /\.pdf$/i.test(n)) return "pdf";
  return "none";
}

export async function GET(request, { params }) {
  try {
    const token = params?.token;
    if (!token) return NextResponse.json({ error: "Missing token." }, { status: 400 });

    let bundle;
    try {
      bundle = await readBundle(token);
    } catch {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    if (isExpired(bundle)) {
      await deleteBundle(token);
      return NextResponse.json({ expired: true }, { status: 410 });
    }

    const base = new URL(request.url).origin;
    const files = (bundle.files || []).map((f) => {
      const previewKind = guessPreviewKind(f);
      const previewable =
        previewKind !== "none" && Number(f.size || 0) <= FILEDROPS_PREVIEW_MAX_BYTES;
      return {
        id: f.id,
        name: f.name,
        size: f.size,
        type: f.type,
        uploadedAt: f.uploadedAt,
        previewKind,
        previewable,
        previewUrl: previewable ? `${base}/api/filedrops/preview/${token}/${f.id}` : null,
        downloadUrl: `${base}/api/filedrops/download/${token}/${f.id}`,
      };
    });

    return NextResponse.json({
      token: bundle.token,
      createdAt: bundle.createdAt,
      expiresAt: bundle.expiresAt,
      totalDownloads: bundle.totalDownloads || 0,
      maxDownloads: MAX_DOWNLOADS,
      downloadLimitReached: Number(bundle.totalDownloads || 0) >= MAX_DOWNLOADS,
      files,
    });
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Metadata failed." }, { status: 500 });
  }
}
