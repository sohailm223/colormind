import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { FILEDROPS_PREVIEW_MAX_BYTES } from "@/lib/filedropsLimits";
import { streamFileResponse } from "@/lib/filedropsResponse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();

/*
 * Preview one file inline. Streams like the download route, and refuses files
 * past the preview cap instead of trying to push gigabytes into a media
 * element.
 */
export async function GET(request, { params }) {
  try {
    const { token, fileId } = (await params) || {};
    if (!token || !fileId) return NextResponse.json({ error: "Missing params." }, { status: 400 });

    const bundle = JSON.parse(await fs.readFile(path.join(STORAGE_ROOT, token, "bundle.json"), "utf8"));

    if (Date.now() > (bundle.expiresAt || 0)) return NextResponse.json({ expired: true }, { status: 410 });

    const file = (bundle.files || []).find((entry) => entry.id === fileId);
    if (!file) return NextResponse.json({ error: "No such file in this drop." }, { status: 404 });

    const filePath = path.join(STORAGE_ROOT, token, "files", fileId);
    const stat = await fs.stat(filePath);

    if (stat.size > FILEDROPS_PREVIEW_MAX_BYTES) {
      return NextResponse.json(
        {
          error: `Files above ${Math.round(FILEDROPS_PREVIEW_MAX_BYTES / (1024 * 1024))} MB are not previewed. Download the file to open it.`,
          size: stat.size,
        },
        { status: 413 },
      );
    }

    return streamFileResponse(request, {
      filePath,
      fileName: file.name,
      contentType: file.type || "application/octet-stream",
      disposition: "inline",
    });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Preview failed." }, { status: 404 });
  }
}
