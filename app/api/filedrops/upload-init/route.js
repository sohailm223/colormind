import { NextResponse } from "next/server";

import { readJson } from "@/lib/apiErrors";

import {
  chunkBytes,
  clampExpiryDays,
  ensureDir,
  filesDir,
  maxDropBytes,
  maxFileBytes,
  randomToken,
  readBundle,
  sanitizeFileName,
  sweepStaleUploads,
  writeJson,
} from "@/lib/filedropsServer";
import { dropDir } from "@/lib/filedropsServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILES = 50;
const OWNER_COOKIE = "filedrops_owner";

function summarize(bundle) {
  return {
    token: bundle.token,
    ownerToken: bundle.ownerToken,
    expiryDays: bundle.expiryDays,
    expiresAt: bundle.expiresAt,
    chunkSize: bundle.chunkSize || chunkBytes(),
    maxFileBytes: maxFileBytes(),
    maxDropBytes: maxDropBytes(),
    status: bundle.status || "uploading",
    files: (bundle.files || []).map((file) => ({
      id: file.id,
      name: file.name,
      size: file.size,
      type: file.type,
      chunks: file.chunks,
      received: file.received || 0,
    })),
  };
}

/*
 * Open a chunked upload. The browser sends the file list first, then posts one
 * chunk per request, so a 5 GB file never arrives as a single body.
 */
export async function POST(request) {
  try {
    const parsed = await readJson(request);
    if (parsed.response) return parsed.response;

    const body = parsed.body;
    const incoming = Array.isArray(body?.files) ? body.files : [];

    if (!incoming.length) {
      return NextResponse.json({ error: "No files to upload." }, { status: 400 });
    }

    if (incoming.length > MAX_FILES) {
      return NextResponse.json(
        { error: `A drop can hold up to ${MAX_FILES} files.` },
        { status: 400 },
      );
    }

    const fileCap = maxFileBytes();
    const dropCap = maxDropBytes();
    let total = 0;

    const files = incoming.map((file, index) => {
      const size = Number(file?.size || 0);
      if (!Number.isFinite(size) || size <= 0) {
        throw new Error("Every file needs a size.");
      }
      if (size > fileCap) {
        throw new Error(
          `"${sanitizeFileName(file?.name)}" is larger than ${Math.round(fileCap / (1024 * 1024 * 1024) * 10) / 10} GB.`,
        );
      }

      total += size;
      if (total > dropCap) {
        throw new Error(
          `This drop is larger than ${Math.round(dropCap / (1024 * 1024 * 1024))} GB.`,
        );
      }

      const id = randomToken(10);
      return {
        id,
        name: sanitizeFileName(file?.name || `file-${index + 1}`),
        size,
        type: String(file?.type || "application/octet-stream"),
        chunks: Math.max(1, Math.ceil(size / chunkBytes())),
        received: 0,
      };
    });

    /* Housekeeping: a stalled browser should not leave parts on disk forever. */
    sweepStaleUploads().catch(() => {});

    const token = randomToken(32);
    const ownerFromCookie = request.cookies.get(OWNER_COOKIE)?.value;
    const ownerToken = ownerFromCookie || randomToken(32);
    const expiryDays = clampExpiryDays(body?.expiryDays);
    const createdAt = Date.now();

    const bundle = {
      token,
      ownerToken,
      status: "uploading",
      createdAt,
      updatedAt: createdAt,
      expiresAt: createdAt + expiryDays * 24 * 60 * 60 * 1000,
      expiryDays,
      totalDownloads: 0,
      storageBytes: 0,
      chunkSize: chunkBytes(),
      files,
    };

    await ensureDir(filesDir(token));
    await writeJson(`${dropDir(token)}/bundle.json`, bundle);

    const res = NextResponse.json(summarize(bundle), { status: 201 });
    res.cookies.set(OWNER_COOKIE, ownerToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(request.url).protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Could not start the upload." },
      { status: 400 },
    );
  }
}

/*
 * Resume support: hand back how many chunks each file already has, so a browser
 * that lost the connection only re-sends what is missing.
 */
export async function GET(request) {
  const token = new URL(request.url).searchParams.get("token");

  if (!token || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) {
    return NextResponse.json({ error: "Unknown upload." }, { status: 400 });
  }

  try {
    const bundle = await readBundle(token);
    if (bundle?.status !== "uploading") {
      return NextResponse.json({ error: "This upload is already finished." }, { status: 409 });
    }
    return NextResponse.json(summarize(bundle));
  } catch {
    return NextResponse.json({ error: "Unknown upload." }, { status: 404 });
  }
}
