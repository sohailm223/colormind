import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import { Transform } from "node:stream";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import {
  chunkBytes,
  chunkPath,
  chunksDir,
  ensureDir,
  isOutOfSpace,
  readBundle,
  writeJson,
} from "@/lib/filedropsServer";
import { dropDir } from "@/lib/filedropsServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Refuse a body that is larger than the chunk size instead of trusting it. */
class ChunkTooLarge extends Error {}

function limitBytes(cap) {
  let seen = 0;
  return new Transform({
    transform(chunk, _encoding, callback) {
      seen += chunk.length;
      if (seen > cap) {
        callback(new ChunkTooLarge("Chunk is larger than the advertised chunk size."));
        return;
      }
      callback(null, chunk);
    },
  });
}

async function countParts(token, fileId) {
  try {
    const entries = await fs.readdir(chunksDir(token, fileId));
    return entries.filter((name) => name.endsWith(".part")).length;
  } catch {
    return 0;
  }
}

/*
 * One chunk per request: the body is piped straight to disk, so a 5 GB file
 * costs the process one 4 MB buffer at a time and can be resumed from any
 * chunk that failed.
 */
async function receiveChunk(request, token, fileId, index) {
  if (!token || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) {
    return NextResponse.json({ error: "Unknown upload." }, { status: 400 });
  }

  const chunkIndex = Number(index);
  if (!Number.isInteger(chunkIndex) || chunkIndex < 0) {
    return NextResponse.json({ error: "Invalid chunk index." }, { status: 400 });
  }

  let bundle;
  try {
    bundle = await readBundle(token);
  } catch {
    return NextResponse.json({ error: "Unknown upload." }, { status: 404 });
  }

  if (bundle?.status !== "uploading") {
    return NextResponse.json({ error: "This upload is already finished." }, { status: 409 });
  }

  const file = (bundle.files || []).find((entry) => entry.id === fileId);
  if (!file) {
    return NextResponse.json({ error: "Unknown file in this upload." }, { status: 400 });
  }

  if (chunkIndex >= file.chunks) {
    return NextResponse.json({ error: "Chunk index out of range." }, { status: 400 });
  }

  if (!request.body) {
    return NextResponse.json({ error: "Empty chunk." }, { status: 400 });
  }

  const cap = bundle.chunkSize || chunkBytes();
  await ensureDir(chunksDir(token, fileId));
  const destination = chunkPath(token, fileId, chunkIndex);
  const temporary = `${destination}.${Date.now()}.incoming`;

  let bytes = 0;
  try {
    await pipeline(
      Readable.fromWeb(request.body),
      limitBytes(cap),
      new Transform({
        transform(chunk, _encoding, callback) {
          bytes += chunk.length;
          callback(null, chunk);
        },
      }),
      (await import("node:fs")).createWriteStream(temporary),
    );
    await fs.rename(temporary, destination);
  } catch (error) {
    await fs.rm(temporary, { force: true });
    if (error instanceof ChunkTooLarge) {
      return NextResponse.json(
        { error: `Chunk is larger than the ${Math.round(cap / (1024 * 1024))} MB chunk size.` },
        { status: 413 },
      );
    }
    if (isOutOfSpace(error)) {
      return NextResponse.json({ error: "The server is out of space." }, { status: 507 });
    }
    return NextResponse.json({ error: "Could not store this chunk." }, { status: 500 });
  }

  const received = await countParts(token, fileId);

  /* Track progress on the bundle so a resumed upload knows where it stopped. */
  const nextFiles = (bundle.files || []).map((entry) =>
    entry.id === fileId ? { ...entry, received } : entry,
  );
  await writeJson(`${dropDir(token)}/bundle.json`, {
    ...bundle,
    files: nextFiles,
    updatedAt: Date.now(),
  });

  return NextResponse.json({ index: chunkIndex, bytes, received, chunks: file.chunks });
}

export async function PUT(request, { params }) {
  const { searchParams } = new URL(request.url);
  return receiveChunk(
    request,
    searchParams.get("token") || params?.token,
    searchParams.get("fileId"),
    searchParams.get("index"),
  );
}

/* Some proxies and the PHP endpoints use POST for chunks; accept both. */
export async function POST(request, { params }) {
  const { searchParams } = new URL(request.url);
  return receiveChunk(
    request,
    searchParams.get("token") || params?.token,
    searchParams.get("fileId") || request.headers.get("x-filedrops-file"),
    searchParams.get("index") ?? request.headers.get("x-chunk-index"),
  );
}
