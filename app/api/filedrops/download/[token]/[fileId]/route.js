import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { streamFileResponse } from "@/lib/filedropsResponse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();
const MAX_DOWNLOADS = 3;

async function readBundle(token) {
  const raw = await fs.readFile(path.join(STORAGE_ROOT, token, "bundle.json"), "utf8");
  return JSON.parse(raw);
}

/*
 * One file out of a drop. Used for every file when a drop is too large to
 * bundle, so a 5 GB video arrives as a normal resumable download instead of
 * sitting inside an archive.
 */
export async function GET(request, { params }) {
  try {
    const { token, fileId } = params || {};
    if (!token || !fileId) return NextResponse.json({ error: "Missing token or file." }, { status: 400 });

    const bundle = await readBundle(token);

    if (Date.now() > (bundle.expiresAt || 0)) {
      await fs.rm(path.join(STORAGE_ROOT, token), { recursive: true, force: true });
      return NextResponse.json({ error: "Expired." }, { status: 410 });
    }

    if (bundle.status && bundle.status !== "active") {
      return NextResponse.json({ error: "This upload is still in progress." }, { status: 409 });
    }

    const files = bundle.files || [];
    const file = files.find((entry) => entry.id === fileId);
    if (!file) return NextResponse.json({ error: "No such file in this drop." }, { status: 404 });

    /* A single-file drop is the bundle, so it uses the drop's allowance. Files
     * inside a larger drop are served on demand: counting each one would spend
     * the three downloads before the recipient reached the last file. */
    if (files.length === 1 && Number(bundle.totalDownloads || 0) >= MAX_DOWNLOADS) {
      return NextResponse.json(
        {
          error: "Download limit reached.",
          message: "This FileDrop has reached the maximum download limit of 3 downloads.",
          maxDownloads: MAX_DOWNLOADS,
          totalDownloads: Number(bundle.totalDownloads || 0),
        },
        { status: 429 },
      );
    }

    const response = await streamFileResponse(request, {
      filePath: path.join(STORAGE_ROOT, token, "files", file.id),
      fileName: file.name,
      contentType: file.type,
    });

    if (files.length === 1) {
      bundle.totalDownloads = Number(bundle.totalDownloads || 0) + 1;
      await fs.writeFile(path.join(STORAGE_ROOT, token, "bundle.json"), JSON.stringify(bundle, null, 2));
    }

    return response;
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Download failed." }, { status: 404 });
  }
}
