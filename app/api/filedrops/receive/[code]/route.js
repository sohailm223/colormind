import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { normalizeReceiveCode, readReceiveCode, removeReceiveCode } from "@/lib/filedropsReceiveCodes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();

/*
 * Where the recipient should end up. Behind a proxy the internal address is not
 * the address the phone typed, so the forwarded host wins when it is present.
 */
function publicOrigin(request) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "");
  return host ? `${proto}://${host}` : new URL(request.url).origin;
}

async function readBundle(token) {
  const bundlePath = path.join(STORAGE_ROOT, token, "bundle.json");
  const raw = await fs.readFile(bundlePath, "utf8");
  return JSON.parse(raw);
}

export async function GET(request, { params }) {
  const code = normalizeReceiveCode(params?.code);

  if (code.length !== 6) {
    return NextResponse.json({ error: "Enter the 6-digit receive code." }, { status: 400 });
  }

  try {
    const record = await readReceiveCode(code);

    if (Date.now() > Number(record.expiresAt || 0)) {
      await removeReceiveCode(code);
      return NextResponse.json({ error: "This receive code has expired." }, { status: 410 });
    }

    const bundle = await readBundle(record.token);
    if (Date.now() > Number(bundle.expiresAt || 0)) {
      await removeReceiveCode(code);
      return NextResponse.json({ error: "This FileDrop has expired." }, { status: 410 });
    }

    await removeReceiveCode(code);
    const url = new URL(`/api/filedrops/download/${record.token}`, publicOrigin(request));
    return NextResponse.redirect(url);
  } catch {
    return NextResponse.json({ error: "No FileDrop found for that code." }, { status: 404 });
  }
}
