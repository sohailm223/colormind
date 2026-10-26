import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();
const OWNER_COOKIE = "filedrops_owner";

function getOwnerToken(request) {
  // Cookie only. The old `x-filedrops-owner` header fallback let anyone who
  // learned or guessed a token list, search and delete another owner's drops.
  return request.cookies.get(OWNER_COOKIE)?.value || "";
}

export async function GET(request) {
  try {
    const ownerToken = getOwnerToken(request);
    if (!ownerToken) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

    const indexPath = path.join(STORAGE_ROOT, "_owners", ownerToken, "index.json");
    let index = [];
    try {
      const raw = await fs.readFile(indexPath, "utf8");
      index = JSON.parse(raw);
      if (!Array.isArray(index)) index = [];
    } catch {
      index = [];
    }

    let activeUploads = 0;
    let storageUsed = 0;
    let expiredFiles = 0;
    let recentUploads = [];

    for (const item of index) {
      try {
        const bundlePath = path.join(STORAGE_ROOT, item.token, "bundle.json");
        const raw = await fs.readFile(bundlePath, "utf8");
        const bundle = JSON.parse(raw);

        const expired = Date.now() > bundle.expiresAt;
        if (expired) expiredFiles += (bundle.files || []).length;
        else activeUploads += 1;

        storageUsed += bundle.storageBytes || 0;

        const displayName = (bundle.files && bundle.files[0] && bundle.files[0].name) ? bundle.files[0].name : item.token;
        recentUploads.push({
          token: item.token,
          displayName,
          expiresAt: bundle.expiresAt,
          totalBytes: bundle.storageBytes || 0,
          totalDownloads: bundle.totalDownloads || 0,
          fileCount: Array.isArray(bundle.files) ? bundle.files.length : 0,
          publicUrl: `/tools/filedrops/${item.token}`,
        });
      } catch {
        // ignore missing bundles
      }
    }

    recentUploads = recentUploads.sort((a, b) => (b.expiresAt || 0) - (a.expiresAt || 0)).slice(0, 8);

    return NextResponse.json({
      activeUploads,
      storageUsed,
      expiredFiles,
      recentUploads,
    });
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Stats failed." }, { status: 500 });
  }
}
