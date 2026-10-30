import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { readJson } from "@/lib/apiErrors";
import { getOwnerToken, readBundle, removeDrop } from "@/lib/filedropsServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();
export async function POST(request) {
  try {
    const ownerToken = getOwnerToken(request);
    if (!ownerToken) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;

    const token = parsed.body?.token;
    if (!token) return NextResponse.json({ error: "Missing token." }, { status: 400 });

    let bundle;
    try {
      bundle = await readBundle(token);
    } catch {
      return NextResponse.json({ error: "Drop not found." }, { status: 404 });
    }

    if (bundle.ownerToken !== ownerToken) {
      return NextResponse.json({ error: "Not authorized for this drop." }, { status: 403 });
    }

    await removeDrop(token);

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
