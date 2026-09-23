import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { createReceiveCode, removeReceiveCode } from "@/lib/filedropsReceiveCodes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();
const OWNER_COOKIE = "filedrops_owner";

async function readBundle(token) {
  const bundlePath = path.join(STORAGE_ROOT, token, "bundle.json");
  const raw = await fs.readFile(bundlePath, "utf8");
  return JSON.parse(raw);
}

async function writeBundle(token, bundle) {
  await fs.writeFile(path.join(STORAGE_ROOT, token, "bundle.json"), JSON.stringify(bundle, null, 2));
}

export async function POST(request, { params }) {
  const token = params?.token;
  if (!token) return NextResponse.json({ error: "Missing token." }, { status: 400 });

  try {
    const bundle = await readBundle(token);
    /* The owner token arrives as a cookie from the sender's own browser and as
       a header from the workspace, which is how the remote store receives it
       too. Accepting both keeps one client path for both stores. */
    const ownerToken =
      request.cookies.get(OWNER_COOKIE)?.value || request.headers.get("x-filedrops-owner") || "";

    if (bundle.ownerToken && ownerToken !== bundle.ownerToken) {
      return NextResponse.json({ error: "Only the sender can issue a key for this drop." }, { status: 401 });
    }

    if (Date.now() > Number(bundle.expiresAt || 0)) {
      return NextResponse.json({ error: "This FileDrop has expired." }, { status: 410 });
    }

    await removeReceiveCode(bundle.receiveCode);
    const next = await createReceiveCode(token, bundle.createdAt || Date.now());
    bundle.receiveCode = next.receiveCode;
    bundle.codeExpiresAt = next.codeExpiresAt;
    await writeBundle(token, bundle);

    return NextResponse.json(next);
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Could not regenerate code." }, { status: 400 });
  }
}
