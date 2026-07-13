import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();

async function readBundle(token) {
  const bundlePath = path.join(STORAGE_ROOT, token, "bundle.json");
  const raw = await fs.readFile(bundlePath, "utf8");
  return JSON.parse(raw);
}

export async function GET(_req, { params }) {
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

    // Increment download count (best effort)
    bundle.totalDownloads = (bundle.totalDownloads || 0) + 1;
    await fs.writeFile(path.join(STORAGE_ROOT, token, "bundle.json"), JSON.stringify(bundle, null, 2));

    const files = bundle.files || [];
    if (!files.length) return NextResponse.json({ error: "No files." }, { status: 404 });

    const filesDir = path.join(STORAGE_ROOT, token, "files");

    if (files.length === 1) {
      const f = files[0];
      const filePath = path.join(filesDir, f.id);
      const bytes = await fs.readFile(filePath);
      return new NextResponse(bytes, {
        headers: {
          "content-type": f.type || "application/octet-stream",
          "content-disposition": `attachment; filename="${f.name}"`,
          "cache-control": "no-store",
        },
      });
    }

    const zip = new JSZip();
    await Promise.all(
      files.slice(0, 200).map(async (f) => {
        const filePath = path.join(filesDir, f.id);
        const bytes = await fs.readFile(filePath);
        zip.file(f.name, bytes);
      }),
    );

    const archive = await zip.generateAsync({ type: "nodebuffer", compression: "STORE" });

    return new NextResponse(archive, {
      headers: {
        "content-type": "application/zip",
        "content-disposition": 'attachment; filename="filedrops-download.zip"',
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Download failed." }, { status: 400 });
  }
}
