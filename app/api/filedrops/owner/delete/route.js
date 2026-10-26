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

export async function POST(request) {
  try {
    const ownerToken = getOwnerToken(request);
    if (!ownerToken) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

    const { token } = await request.json();
    if (!token) return NextResponse.json({ error: "Missing token." }, { status: 400 });

    const bundlePath = path.join(STORAGE_ROOT, token, "bundle.json");
    const raw = await fs.readFile(bundlePath, "utf8");
    const bundle = JSON.parse(raw);

    if (bundle.ownerToken !== ownerToken) {
      return NextResponse.json({ error: "Not authorized for this drop." }, { status: 403 });
    }

    await fs.rm(path.join(STORAGE_ROOT, token), { recursive: true, force: true });

    // Remove from owner index
    const indexPath = path.join(STORAGE_ROOT, "_owners", ownerToken, "index.json");
    try {
      const indexRaw = await fs.readFile(indexPath, "utf8");
      let index = JSON.parse(indexRaw);
      if (!Array.isArray(index)) index = [];
      index = index.filter((x) => x.token !== token);
      await fs.writeFile(indexPath, JSON.stringify(index, null, 2));
    } catch {
      // ignore
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e?.message || "Delete failed." },
      { status: 500 },
    );
  }
}
