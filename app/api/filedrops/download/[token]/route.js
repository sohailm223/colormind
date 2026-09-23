import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { FILEDROPS_ZIP_MAX_BYTES, FILEDROPS_ZIP_MAX_LABEL } from "@/lib/filedropsLimits";
import { createZipStream, planZip, ZipTooLarge } from "@/lib/filedropsZip";
import { contentDisposition, streamFileResponse } from "@/lib/filedropsResponse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();
const MAX_DOWNLOADS = 3;
const LIMIT_MESSAGE = "This FileDrop has reached the maximum download limit of 3 downloads.";

const formatBytes = (bytes) => {
  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)));
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
};

async function readBundle(token) {
  const bundlePath = path.join(STORAGE_ROOT, token, "bundle.json");
  const raw = await fs.readFile(bundlePath, "utf8");
  return JSON.parse(raw);
}

async function countDownload(token, bundle) {
  bundle.totalDownloads = Number(bundle.totalDownloads || 0) + 1;
  await fs.writeFile(path.join(STORAGE_ROOT, token, "bundle.json"), JSON.stringify(bundle, null, 2));
}

export async function GET(request, { params }) {
  try {
    const token = params?.token;
    if (!token) return NextResponse.json({ error: "Missing token." }, { status: 400 });

    // HTTPS-only
    // In Next route handlers we can't always see original scheme; still enforce by requiring NEXT_PUBLIC_SITE_URL https in prod.
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (siteUrl && siteUrl.startsWith("http:")) {
      return NextResponse.json({ error: "HTTPS only enforced." }, { status: 400 });
    }

    const bundle = await readBundle(token);

    if (Date.now() > bundle.expiresAt) {
      await fs.rm(path.join(STORAGE_ROOT, token), { recursive: true, force: true });
      return NextResponse.json({ error: "Expired." }, { status: 410 });
    }

    const currentDownloads = Number(bundle.totalDownloads || 0);
    if (currentDownloads >= MAX_DOWNLOADS) {
      return NextResponse.json(
        {
          error: "Download limit reached.",
          message: LIMIT_MESSAGE,
          maxDownloads: MAX_DOWNLOADS,
          totalDownloads: currentDownloads,
        },
        { status: 429 },
      );
    }

    const files = bundle.files || [];
    if (!files.length) return NextResponse.json({ error: "No files." }, { status: 404 });

    if (bundle.status && bundle.status !== "active") {
      return NextResponse.json({ error: "This upload is still in progress." }, { status: 409 });
    }

    const filesDir = path.join(STORAGE_ROOT, token, "files");

    /* One file: hand it straight to the browser. Nothing is buffered, so the
     * same code path serves a 12 KB image and a 5 GB video. */
    if (files.length === 1) {
      const file = files[0];
      const response = await streamFileResponse(request, {
        filePath: path.join(filesDir, file.id),
        fileName: file.name,
        contentType: file.type,
      });
      await countDownload(token, bundle);
      return response;
    }

    const totalBytes = files.reduce((sum, file) => sum + Number(file.size || 0), 0);

    /* Several files: bundle them while the archive is small enough to write in
     * one pass without ZIP64. Past that the individual files are offered
     * instead, which is also kinder on a slow connection. */
    if (totalBytes > FILEDROPS_ZIP_MAX_BYTES) {
      const origin = new URL(request.url).origin;
      return NextResponse.json(
        {
          error: `This drop holds ${formatBytes(totalBytes)} of files, above the ${FILEDROPS_ZIP_MAX_LABEL} bundle limit. Download the files individually.`,
          maxZipBytes: FILEDROPS_ZIP_MAX_BYTES,
          totalBytes,
          files: files.map((file) => ({
            id: file.id,
            name: file.name,
            size: file.size,
            type: file.type,
            url: `${origin}/api/filedrops/download/${token}/${file.id}`,
          })),
        },
        { status: 413 },
      );
    }

    let plan;
    try {
      plan = await planZip(
        files.map((file) => ({
          path: path.join(filesDir, file.id),
          name: file.name,
          size: Number(file.size || 0),
          mtime: file.uploadedAt || bundle.createdAt,
        })),
        { maxTotalBytes: FILEDROPS_ZIP_MAX_BYTES },
      );
    } catch (error) {
      if (error instanceof ZipTooLarge) {
        return NextResponse.json({ error: error.message }, { status: 413 });
      }
      throw error;
    }

    await countDownload(token, bundle);

    const archiveName = bundle.token ? `filedrops-${String(bundle.token).slice(0, 8)}.zip` : "filedrops-download.zip";

    return new NextResponse(Readable.toWeb(createZipStream(plan)), {
      headers: {
        "content-type": "application/zip",
        "content-length": String(plan.size),
        "content-disposition": contentDisposition(archiveName),
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Download failed." }, { status: 400 });
  }
}
