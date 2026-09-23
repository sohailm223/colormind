import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import { createReceiveCode } from "@/lib/filedropsReceiveCodes";
import { FILEDROPS_MAX_FILE_BYTES } from "@/lib/filedropsLimits";


export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_ROOT = getFileDropsStorageRoot();
const OWNER_COOKIE = "filedrops_owner";

/* A single request body is parsed into memory before this code runs, so the
   ceiling stays well below what object storage could take. Keep an explicit,
   configurable limit and answer with 413 rather than letting the process run
   out of memory. */
const MAX_FILE_SIZE = Number(process.env.FILEDROPS_MAX_FILE_SIZE || FILEDROPS_MAX_FILE_BYTES);

function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function sanitizeFileName(name) {
  return String(name || "file")
    .replace(/[^\w.\- ]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function clampExpiryDays(value) {
  const parsed = Number.parseInt(String(value || "5"), 10);
  if (!Number.isFinite(parsed)) return 5;
  return Math.max(1, Math.min(7, parsed));
}

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

async function parseMultipart(request) {
  // Next.js Route Handlers pass a Web Request, but formidable expects a Node IncomingMessage.
  // In this repo environment, convert by using request directly is unreliable.
  // Fallback: use request.formData() when available (works for smaller payloads and Vercel-style multipart parsing).
  // A body larger than the cap is rejected before it reaches storage.
  if (typeof request.formData === "function") {
    const formData = await request.formData();
    const files = [];
    const fields = {};
    for (const entry of formData.entries()) {
      // entries returns [key, value]
      const [key, value] = entry;
      // value can be a File (web)
      if (!value) continue;
      const isFile = typeof value === "object" && typeof value.arrayBuffer === "function";
      if (isFile) {
        if (key !== "files" && key !== "file") continue;
        files.push(value);
      } else {
        fields[key] = value;
      }
    }

    if (!files.length) {
      // try all File-like entries
      for (const [, value] of formData.entries()) {
        const isFile = typeof value === "object" && typeof value.arrayBuffer === "function";
        if (isFile) files.push(value);
      }
    }

    return {
      files,
      fields,
    };
  }

  // If request.formData() is unavailable, throw so we can catch and return a helpful message.
  throw new Error("Multipart parsing not supported in this runtime. Try a smaller file in v1.");
}


function toArray(maybe) {
  if (!maybe) return [];
  return Array.isArray(maybe) ? maybe : [maybe];
}

export async function POST(request) {
  try {
    // In v1 we accept multipart and store files on server disk.
    const filesObj = await parseMultipart(request);
    const uploaded = toArray(filesObj.files || filesObj.file || filesObj.upload);
    const expiryDays = clampExpiryDays(filesObj.fields?.expiryDays);

    if (!uploaded.length) {
      return NextResponse.json({ error: "No files uploaded." }, { status: 400 });
    }

    // Ensure owner token cookie exists (dashboard/delete/search)
    const url = new URL(request.url);
    const ownerFromCookie = request.cookies.get(OWNER_COOKIE)?.value;
    // Never adopt an ownership token from a client-supplied header.
    const ownerToken = ownerFromCookie || randomToken(32);

    // Create drop token and short receive code
    const token = randomToken(32);
    const expiresAt = Date.now() + expiryDays * 24 * 60 * 60 * 1000;

    const dropDir = path.join(STORAGE_ROOT, token);
    const filesDir = path.join(dropDir, "files");
    await ensureDir(filesDir);

    let totalBytes = 0;
    const filesMeta = [];

    for (let i = 0; i < uploaded.length; i++) {
      const f = uploaded[i];
      const size = f?.size || 0;
      if (size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            error: `A file exceeds the ${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB upload limit.`,
          },
          { status: 413 },
        );
      }

      const originalName = f?.name || f?.originalFilename || `file-${i + 1}`;
      const safeName = sanitizeFileName(originalName);

      const id = randomToken(10);
      const dest = path.join(filesDir, id);

      // When using request.formData(), we get a web File. Stream it to disk so
      // the file is never held in the server process as a second full Buffer.
      if (typeof f.stream === "function") {
        const { Readable } = await import("node:stream");
        const { pipeline } = await import("node:stream/promises");
        const { createWriteStream } = await import("node:fs");
        await pipeline(Readable.fromWeb(f.stream()), createWriteStream(dest));
      } else if (typeof f.arrayBuffer === "function") {
        const buf = Buffer.from(await f.arrayBuffer());
        await fs.writeFile(dest, buf);
      } else {
        // formidable stores temp file at f.filepath
        const tempPath = f.filepath || f.path;
        await fs.copyFile(tempPath, dest);
      }

      totalBytes += size;

      filesMeta.push({
        id,
        name: safeName,
        size,
        type: f?.type || f?.mimetype || "",
        uploadedAt: Date.now(),
        previewKind: null,
        previewUrl: null,
      });
    }


    const createdAt = Date.now();
    const { receiveCode, codeExpiresAt } = await createReceiveCode(token, createdAt);

    const bundle = {
      token,
      createdAt,
      expiresAt,
      receiveCode,
      codeExpiresAt,
      expiryDays,
      totalDownloads: 0,
      ownerToken,
      files: filesMeta,
      storageBytes: totalBytes,
    };

    await fs.writeFile(path.join(dropDir, "bundle.json"), JSON.stringify(bundle, null, 2));

    // Owner index (so dashboard can list)
    const ownerIndexDir = path.join(STORAGE_ROOT, "_owners", ownerToken);
    await ensureDir(ownerIndexDir);
    const indexPath = path.join(ownerIndexDir, "index.json");

    let index = [];
    try {
      const raw = await fs.readFile(indexPath, "utf8");
      index = JSON.parse(raw);
      if (!Array.isArray(index)) index = [];
    } catch {
      index = [];
    }

    index.unshift({ token, createdAt: bundle.createdAt, expiresAt: bundle.expiresAt, expiryDays });
    index = index.slice(0, 25);
    await fs.writeFile(indexPath, JSON.stringify(index, null, 2));

    const publicUrlBase = url.origin; // server origin in dev
    const publicUrl = `${publicUrlBase}/tools/filedrops/${token}`;

    const res = NextResponse.json({
      token,
      ownerToken,
      publicUrl,
      receiveCode,
      codeExpiresAt,
      expiresAt: bundle.expiresAt,
      expiryDays,
      files: bundle.files.map((f) => ({
        id: f.id,
        name: f.name,
        size: f.size,
        type: f.type,
      })),
    });

    res.cookies.set(OWNER_COOKIE, ownerToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: url.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (e) {
    return NextResponse.json(
      { error: e?.message || "Upload failed." },
      { status: 400 },
    );
  }
}
