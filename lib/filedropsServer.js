/*
 * Server-side FileDrops plumbing shared by the single-shot upload route and the
 * chunked upload routes (init / chunk / complete).
 *
 * Everything here streams. A 5 GB drop must never be held in the process as a
 * Buffer: chunks land on disk as they arrive and assembly copies them with
 * `pipeline`, so memory stays flat no matter how large the file is.
 */
import crypto from "node:crypto";
import fs from "node:fs/promises";
import { createReadStream, createWriteStream } from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";

import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";
import {
  FILEDROPS_CHUNK_BYTES,
  FILEDROPS_MAX_DROP_BYTES,
  FILEDROPS_MAX_FILE_BYTES,
} from "@/lib/filedropsLimits";

export const STORAGE_ROOT = getFileDropsStorageRoot();
export const OWNER_COOKIE = "filedrops_owner";

export const maxFileBytes = () =>
  Number(process.env.FILEDROPS_MAX_FILE_SIZE || FILEDROPS_MAX_FILE_BYTES);

export const maxDropBytes = () =>
  Number(process.env.FILEDROPS_MAX_DROP_SIZE || FILEDROPS_MAX_DROP_BYTES);

export const chunkBytes = () =>
  Number(process.env.FILEDROPS_CHUNK_SIZE || FILEDROPS_CHUNK_BYTES);

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function sanitizeFileName(name) {
  return String(name || "file")
    .replace(/[^\w.\- ]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function clampExpiryDays(value) {
  const parsed = Number.parseInt(String(value || "5"), 10);
  if (!Number.isFinite(parsed)) return 5;
  return Math.max(1, Math.min(7, parsed));
}

export function guessPreviewKind(file) {
  const t = (file?.type || "").toLowerCase();
  const n = (file?.name || "").toLowerCase();

  if (t.startsWith("image/") || /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(n)) return "image";
  if (t.startsWith("video/") || /\.(mp4|webm|ogg)$/i.test(n)) return "video";
  if (t.startsWith("audio/") || /\.(mp3|wav|ogg|aac)$/i.test(n)) return "audio";
  if (t === "application/pdf" || /\.pdf$/i.test(n)) return "pdf";
  return "none";
}

export function dropDir(token) {
  return path.join(STORAGE_ROOT, token);
}

export function filesDir(token) {
  return path.join(dropDir(token), "files");
}

export function chunksDir(token, fileId = null) {
  const base = path.join(dropDir(token), "chunks");
  return fileId ? path.join(base, fileId) : base;
}

export function chunkPath(token, fileId, index) {
  return path.join(chunksDir(token, fileId), `${Number(index)}.part`);
}

export async function ensureDir(target) {
  await fs.mkdir(target, { recursive: true });
}

/*
 * How much room is left on the volume holding a drop. A 5 GB upload needs 5 GB
 * of free space to assemble, so this is checked before the copy starts instead
 * of discovering it 4 GB in. Returns null when the platform cannot tell us.
 */
export async function freeSpaceBytes(directory) {
  try {
    const stats = await fs.statfs(directory);
    return Number(stats.bavail) * Number(stats.bsize);
  } catch {
    return null;
  }
}

export function isOutOfSpace(error) {
  return error?.code === "ENOSPC" || error?.code === "EDQUOT";
}

export async function writeJson(file, value) {
  await fs.writeFile(file, JSON.stringify(value, null, 2));
}

export async function readJson(file) {
  const raw = await fs.readFile(file, "utf8");
  return JSON.parse(raw);
}

export function getOwnerToken(request) {
  return request.cookies.get(OWNER_COOKIE)?.value || "";
}

export async function readBundle(token) {
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) {
    const error = new Error("Not found.");
    error.code = "ENOENT";
    throw error;
  }
  return readJson(path.join(dropDir(token), "bundle.json"));
}

export async function removeDrop(token) {
  await fs.rm(dropDir(token), { recursive: true, force: true });
}

export async function rememberOwnerDrop(ownerToken, entry) {
  const ownerIndexDir = path.join(STORAGE_ROOT, "_owners", ownerToken);
  await ensureDir(ownerIndexDir);
  const indexPath = path.join(ownerIndexDir, "index.json");

  let index = [];
  try {
    const parsed = JSON.parse(await fs.readFile(indexPath, "utf8"));
    if (Array.isArray(parsed)) index = parsed;
  } catch {
    index = [];
  }

  index.unshift(entry);
  await writeJson(indexPath, index.slice(0, 25));
}

/*
 * Abandoned chunked uploads leave part files behind. Sweep anything that has not
 * been touched for a day so a stalled browser cannot fill the disk.
 */
export async function sweepStaleUploads({ maxAgeMs = 24 * 60 * 60 * 1000 } = {}) {
  let entries = [];
  try {
    entries = await fs.readdir(STORAGE_ROOT, { withFileTypes: true });
  } catch {
    return 0;
  }

  let removed = 0;
  const cutoff = Date.now() - maxAgeMs;

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    const bundlePath = path.join(STORAGE_ROOT, entry.name, "bundle.json");

    try {
      const bundle = await readJson(bundlePath);
      if (bundle?.status !== "uploading") continue;
      const updated = Number(bundle.updatedAt || bundle.createdAt || 0);
      if (updated && updated > cutoff) continue;
      await removeDrop(entry.name);
      removed += 1;
    } catch {
      /* No readable bundle: an interrupted init. Drop it if it is old. */
      try {
        const stat = await fs.stat(path.join(STORAGE_ROOT, entry.name));
        if (stat.mtimeMs < cutoff) {
          await removeDrop(entry.name);
          removed += 1;
        }
      } catch {
        /* ignore */
      }
    }
  }

  return removed;
}

/*
 * Assemble one file from its parts, oldest index first, straight onto disk.
 * Returns the number of bytes written.
 */
export async function assembleFile(token, fileId, chunkCount) {
  const destination = path.join(filesDir(token), fileId);
  await ensureDir(filesDir(token));

  const out = createWriteStream(destination);
  let complete = false;

  try {
    for (let index = 0; index < chunkCount; index += 1) {
      const part = chunkPath(token, fileId, index);
      await pipeline(createReadStream(part), out, { end: false });
    }

    await new Promise((resolve, reject) => {
      out.once("error", reject);
      out.end(() => resolve());
    });

    complete = true;
  } catch (error) {
    /* A failed stream destroys itself: never call end() on top of that, or the
     * real reason (a full disk, a missing part) would be replaced by a stream
     * bookkeeping error. */
    if (!out.destroyed) out.destroy();
    throw error;
  } finally {
    if (!complete) {
      await fs.rm(destination, { force: true }).catch(() => {});
    }
  }

  const stat = await fs.stat(destination);
  return stat.size;
}

export async function fileMeta(token, fileId) {
  const metaPath = path.join(filesDir(token), `${fileId}.meta.json`);
  try {
    return await readJson(metaPath);
  } catch {
    return null;
  }
}

export async function writeFileMeta(token, fileId, meta) {
  await ensureDir(filesDir(token));
  await writeJson(path.join(filesDir(token), `${fileId}.meta.json`), meta);
}

export function publicUrlFor(origin, token) {
  return `${origin}/tools/filedrops/${token}`;
}
