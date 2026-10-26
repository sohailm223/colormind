/*
 * A streaming ZIP writer for FileDrops.
 *
 * JSZip builds an archive in memory, which is fine for a handful of images and
 * fatal for a drop measured in gigabytes. This writer stores entries without
 * compression (the same STORE method the FileDrops archive used before) and
 * pushes bytes through a stream: the process never holds more than one read
 * buffer, and the exact archive size is known before the first byte is sent, so
 * the response can carry a real Content-Length.
 *
 * Entries are read twice: once to hash them for the ZIP CRC-32, once to send
 * them. That is cheaper than buffering and it keeps the header sizes exact, so
 * no data descriptors are needed.
 */
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

export function crc32(buffer, seed = 0) {
  let crc = (seed ^ 0xffffffff) >>> 0;
  for (let index = 0; index < buffer.length; index += 1) {
    crc = CRC_TABLE[(crc ^ buffer[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function crc32OfFile(filePath) {
  let crc = 0;
  for await (const chunk of createReadStream(filePath, { highWaterMark: 1024 * 1024 })) {
    crc = crc32(chunk, crc);
  }
  return crc;
}

const LOCAL_HEADER_SIZE = 30;
const CENTRAL_HEADER_SIZE = 46;
const END_OF_DIRECTORY_SIZE = 22;
const ZIP64_LIMIT = 0xffffffff;

function u16(value) {
  const buffer = Buffer.alloc(2);
  buffer.writeUInt16LE(value & 0xffff, 0);
  return buffer;
}

function u32(value) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(value >>> 0, 0);
  return buffer;
}

function dosDateTime(value) {
  const date = value instanceof Date ? value : new Date(Number(value) || Date.now());
  return {
    time: ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | (Math.floor(date.getSeconds() / 2) & 0x1f),
    date: (((date.getFullYear() - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f),
  };
}

/* A name that cannot escape the extraction folder, and never collides. */
export function zipEntryName(name, used) {
  const base = String(name || "file")
    .replace(/\\/g, "/")
    .split("/")
    .pop()
    .replace(/[\u0000-\u001f]/g, "")
    .trim() || "file";

  let candidate = base;
  let counter = 1;
  while (used.has(candidate.toLowerCase())) {
    const dot = base.lastIndexOf(".");
    const stem = dot > 0 ? base.slice(0, dot) : base;
    const extension = dot > 0 ? base.slice(dot) : "";
    candidate = `${stem} (${counter})${extension}`;
    counter += 1;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

export class ZipTooLarge extends Error {
  constructor(message = "This drop is too large to bundle into a single archive.") {
    super(message);
    this.name = "ZipTooLarge";
  }
}

/*
 * Hash every entry and work out where each part of the archive lands. Files
 * must already exist and be given as { path, name, size, mtime }.
 */
export async function planZip(entries, { maxTotalBytes = Infinity } = {}) {
  const total = entries.reduce((sum, entry) => sum + entry.size, 0);
  if (total > maxTotalBytes) throw new ZipTooLarge();

  const used = new Set();
  const planned = [];
  let offset = 0;

  for (const entry of entries) {
    if (entry.size >= ZIP64_LIMIT) throw new ZipTooLarge(`${entry.name} is too large for a ZIP archive.`);

    const name = zipEntryName(entry.name, used);
    const nameBytes = Buffer.from(name, "utf8");
    const crc = await crc32OfFile(entry.path);

    planned.push({ ...entry, name, nameBytes, crc, offset });
    offset += LOCAL_HEADER_SIZE + nameBytes.length + entry.size;
  }

  const centralSize = planned.reduce((sum, entry) => sum + CENTRAL_HEADER_SIZE + entry.nameBytes.length, 0);
  const size = offset + centralSize + END_OF_DIRECTORY_SIZE;

  if (size >= ZIP64_LIMIT) throw new ZipTooLarge();

  return { entries: planned, centralOffset: offset, centralSize, size, count: planned.length };
}

function localHeader(entry) {
  const { time, date } = dosDateTime(entry.mtime);
  return Buffer.concat([
    u32(0x04034b50),
    u16(20), /* version needed */
    u16(0x0800), /* UTF-8 names */
    u16(0), /* stored */
    u16(time),
    u16(date),
    u32(entry.crc),
    u32(entry.size),
    u32(entry.size),
    u16(entry.nameBytes.length),
    u16(0),
    entry.nameBytes,
  ]);
}

function centralHeader(entry) {
  const { time, date } = dosDateTime(entry.mtime);
  return Buffer.concat([
    u32(0x02014b50),
    u16(20), /* version made by */
    u16(20), /* version needed */
    u16(0x0800),
    u16(0),
    u16(time),
    u16(date),
    u32(entry.crc),
    u32(entry.size),
    u32(entry.size),
    u16(entry.nameBytes.length),
    u16(0), /* extra */
    u16(0), /* comment */
    u16(0), /* disk */
    u16(0), /* internal attributes */
    u32(0), /* external attributes */
    u32(entry.offset),
    entry.nameBytes,
  ]);
}

function endOfDirectory(plan) {
  return Buffer.concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(plan.count),
    u16(plan.count),
    u32(plan.centralSize),
    u32(plan.centralOffset),
    u16(0),
  ]);
}

async function* archiveChunks(plan) {
  for (const entry of plan.entries) {
    yield localHeader(entry);
    for await (const chunk of createReadStream(entry.path, { highWaterMark: 1024 * 1024 })) {
      yield chunk;
    }
  }

  for (const entry of plan.entries) {
    yield centralHeader(entry);
  }

  yield endOfDirectory(plan);
}

export function createZipStream(plan) {
  return Readable.from(archiveChunks(plan), { objectMode: false });
}
