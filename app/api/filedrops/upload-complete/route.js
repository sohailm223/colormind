import { NextResponse } from "next/server";
import fs from "node:fs/promises";

import { readJson } from "@/lib/apiErrors";

import { createReceiveCode } from "@/lib/filedropsReceiveCodes";
import {
  assembleFile,
  chunksDir,
  dropDir,
  filesDir,
  freeSpaceBytes,
  guessPreviewKind,
  isOutOfSpace,
  publicUrlFor,
  readBundle,
  rememberOwnerDrop,
  removeDrop,
  writeFileMeta,
  writeJson,
} from "@/lib/filedropsServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OWNER_COOKIE = "filedrops_owner";

async function countParts(token, fileId) {
  try {
    const entries = await fs.readdir(chunksDir(token, fileId));
    return entries.filter((name) => name.endsWith(".part")).length;
  } catch {
    return 0;
  }
}

/*
 * Close a chunked upload: every part is concatenated onto disk in order, the
 * sizes are checked against what the browser declared, and the drop becomes
 * downloadable. Assembly streams, so a 5 GB file is never read into memory.
 */
export async function POST(request) {
  const parsed = await readJson(request);
  if (parsed.response) return parsed.response;

  const token = String(parsed.body?.token || "");

  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) {
    return NextResponse.json({ error: "Unknown upload." }, { status: 400 });
  }

  let bundle;
  try {
    bundle = await readBundle(token);
  } catch {
    return NextResponse.json({ error: "Unknown upload." }, { status: 404 });
  }

  if (bundle?.status === "active") {
    return NextResponse.json({ error: "This upload is already complete." }, { status: 409 });
  }

  try {
    const finished = [];

    for (const file of bundle.files || []) {
      const parts = await countParts(token, file.id);
      if (parts < file.chunks) {
        return NextResponse.json(
          {
            error: `"${file.name}" is missing ${file.chunks - parts} of ${file.chunks} chunks.`,
            missing: { fileId: file.id, received: parts, chunks: file.chunks },
          },
          { status: 409 },
        );
      }
    }

    /* Fail before copying anything if the volume cannot hold the result: the
     * parts stay on disk so the same upload can be finished later. */
    const required = (bundle.files || []).reduce((sum, file) => sum + Number(file.size || 0), 0);
    const free = await freeSpaceBytes(dropDir(token));

    if (free !== null && free < required) {
      return NextResponse.json(
        {
          error: `The server has ${Math.floor(free / 1024 / 1024)} MB free but needs ${Math.ceil(required / 1024 / 1024)} MB to finish this upload.`,
          freeBytes: free,
          requiredBytes: required,
        },
        { status: 507 },
      );
    }

    for (const file of bundle.files || []) {
      const size = await assembleFile(token, file.id, file.chunks);
      if (size !== file.size) {
        await removeDrop(token);
        return NextResponse.json(
          { error: `"${file.name}" arrived as ${size} bytes instead of ${file.size}.` },
          { status: 400 },
        );
      }

      const meta = {
        id: file.id,
        name: file.name,
        size,
        type: file.type,
        uploadedAt: Date.now(),
        previewKind: guessPreviewKind(file),
        previewUrl: null,
      };

      await writeFileMeta(token, file.id, meta);
      await fs.rm(chunksDir(token, file.id), { recursive: true, force: true });
      finished.push(meta);
    }

    const createdAt = Number(bundle.createdAt || Date.now());
    const { receiveCode, codeExpiresAt } = await createReceiveCode(token, createdAt);

    const active = {
      ...bundle,
      status: "active",
      updatedAt: Date.now(),
      receiveCode,
      codeExpiresAt,
      totalDownloads: 0,
      storageBytes: finished.reduce((sum, file) => sum + file.size, 0),
      files: finished,
    };

    await writeJson(`${dropDir(token)}/bundle.json`, active);
    await rememberOwnerDrop(bundle.ownerToken, {
      token,
      createdAt: active.createdAt,
      expiresAt: active.expiresAt,
      expiryDays: active.expiryDays,
    });

    const origin = new URL(request.url).origin;
    const res = NextResponse.json({
      token,
      ownerToken: bundle.ownerToken,
      status: "active",
      publicUrl: publicUrlFor(origin, token),
      receiveCode,
      codeExpiresAt,
      expiresAt: active.expiresAt,
      expiryDays: active.expiryDays,
      totalDownloads: 0,
      storageBytes: active.storageBytes,
      files: finished.map((file) => ({
        id: file.id,
        name: file.name,
        size: file.size,
        type: file.type,
      })),
    });

    res.cookies.set(OWNER_COOKIE, bundle.ownerToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(request.url).protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (error) {
    if (isOutOfSpace(error)) {
      return NextResponse.json(
        { error: "The server ran out of space while assembling this upload. The parts are kept, so it can be retried." },
        { status: 507 },
      );
    }

    return NextResponse.json(
      { error: error?.message || "Could not finish the upload." },
      { status: 500 },
    );
  }
}

/* Abandon an upload and clear the parts it left on disk. */
export async function DELETE(request) {
  const token = new URL(request.url).searchParams.get("token");

  if (!/^[A-Za-z0-9_-]{16,64}$/.test(String(token || ""))) {
    return NextResponse.json({ error: "Unknown upload." }, { status: 400 });
  }

  try {
    const bundle = await readBundle(token);
    if (bundle?.status === "active") {
      return NextResponse.json({ error: "Finished drops are deleted from the dashboard." }, { status: 409 });
    }
    await fs.rm(chunksDir(token), { recursive: true, force: true });
    await fs.rm(filesDir(token), { recursive: true, force: true });
    await removeDrop(token);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
