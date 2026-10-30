import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_FILEDROPS_REMOTE_BASE,
  FILEDROPS_STORAGE_UNAVAILABLE_MESSAGE,
  getFileDropsBackend,
  isVercelServerless,
  shouldBlockLocalFileDropsApi,
} from "../lib/filedropsAvailability.mjs";

test("Vercel serverless deployments block all local FileDrops storage APIs", () => {
  const env = { VERCEL: "1", NODE_ENV: "production" };
  assert.equal(isVercelServerless(env), true);
  assert.equal(shouldBlockLocalFileDropsApi("/api/filedrops/upload", env), true);
  assert.equal(shouldBlockLocalFileDropsApi("/api/filedrops/metadata/token", env), true);
  assert.equal(shouldBlockLocalFileDropsApi("/api/filedrops/limits", env), false);
  assert.equal(shouldBlockLocalFileDropsApi("/api/colors/saved", env), false);
  assert.match(FILEDROPS_STORAGE_UNAVAILABLE_MESSAGE, /durable remote FileDrops backend/);
});

test("local FileDrops APIs remain available outside serverless deployments", () => {
  const env = { NODE_ENV: "development" };
  assert.equal(isVercelServerless(env), false);
  assert.equal(shouldBlockLocalFileDropsApi("/api/filedrops/upload", env), false);
  assert.equal(getFileDropsBackend(env), "local");
});

test("production defaults to the durable remote backend and previews can override it", () => {
  assert.equal(getFileDropsBackend({ NODE_ENV: "production", VERCEL: "1" }), "remote");
  assert.equal(getFileDropsBackend({
    NODE_ENV: "production",
    VERCEL: "1",
    NEXT_PUBLIC_FILEDROPS_API_BASE: "https://files.example.test",
  }), "remote");
  assert.equal(getFileDropsBackend({ VERCEL_ENV: "preview", NODE_ENV: "development" }), "unavailable");
  assert.equal(DEFAULT_FILEDROPS_REMOTE_BASE, "https://filedrop.pixholm.com");
});
