import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getFileDropsStorageRoot } from "@/lib/filedropsStorage";

/*
 * How long a receive key stays valid. Configurable so a test can shorten it,
 * and so an operator can lengthen it for a slow handover; ten minutes is the
 * default the interface quotes.
 */
export const RECEIVE_CODE_TTL_MS = Number(process.env.FILEDROPS_RECEIVE_CODE_TTL_MS || 0) || 10 * 60 * 1000;

const STORAGE_ROOT = getFileDropsStorageRoot();

export function normalizeReceiveCode(value) {
  return String(value || "").replace(/\D+/g, "").slice(0, 6);
}

export function randomReceiveCode() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

export async function ensureReceiveCodeDir() {
  const codesDir = path.join(STORAGE_ROOT, "_codes");
  await fs.mkdir(codesDir, { recursive: true });
  return codesDir;
}

export async function removeReceiveCode(code) {
  const normalized = normalizeReceiveCode(code);
  if (!normalized) return;
  await fs.rm(path.join(STORAGE_ROOT, "_codes", `${normalized}.json`), { force: true });
}

export async function createReceiveCode(token, createdAt = Date.now()) {
  const codesDir = await ensureReceiveCodeDir();
  let receiveCode = randomReceiveCode();

  for (let tries = 0; tries < 12; tries++) {
    try {
      await fs.access(path.join(codesDir, `${receiveCode}.json`));
      receiveCode = randomReceiveCode();
    } catch {
      const codeExpiresAt = Date.now() + RECEIVE_CODE_TTL_MS;
      await fs.writeFile(
        path.join(codesDir, `${receiveCode}.json`),
        JSON.stringify({ token, receiveCode, expiresAt: codeExpiresAt, createdAt }, null, 2),
      );
      return { receiveCode, codeExpiresAt };
    }
  }

  throw new Error("Could not create a receive code. Try again.");
}

export async function readReceiveCode(code) {
  const normalized = normalizeReceiveCode(code);
  const codePath = path.join(STORAGE_ROOT, "_codes", `${normalized}.json`);
  const raw = await fs.readFile(codePath, "utf8");
  return JSON.parse(raw);
}
