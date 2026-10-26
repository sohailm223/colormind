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

    const url = new URL(request.url);
    const query = (url.searchParams.get("query") || "").toLowerCase().trim();

    const indexPath = path.join(STORAGE_ROOT, "_owners", ownerToken, "index.json");
    let index = [];
    try {
      const raw = await fs.readFile(indexPath, "utf8");
      index = JSON.parse(raw);
      if (!Array.isArray(index)) index = [];
    } catch {
      index = [];
    }

    if (!query) return NextResponse.json({ results: [] });

    const results = [];
    for (const item of index) {
      try {
        const bundlePath = path.join(STORAGE_ROOT, item.token, "bundle.json");
        const raw = await fs.readFile(bundlePath, "utf8");
        const bundle = JSON.parse(raw);

        const hit = (bundle.files || []).some((f) => (f.name || "").toLowerCase().includes(query));
        if (!hit) continue;

        const displayName = (bundle.files && bundle.files[0] && bundle.files[0].name) ? bundle.files[0].name : item.token;

        results.push({
          token: item.token,
          displayName,
          expiresAt: bundle.expiresAt,
          totalBytes: bundle.storageBytes || 0,
          totalDownloads: bundle.totalDownloads || 0,
          fileCount: Array.isArray(bundle.files) ? bundle.files.length : 0,
          publicUrl: `/tools/filedrops/${item.token}`,
        });
      } catch {
        // ignore
      }
    }

    return NextResponse.json({ results: results.slice(0, 10) });
  } catch (e) {
    return NextResponse.json({ error: e?.message || "Search failed." }, { status: 500 });
  }
}
