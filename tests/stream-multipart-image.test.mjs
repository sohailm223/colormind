import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";

import {
  MultipartUploadError,
  readMultipartImageToTempFile,
  removeTempDirectory,
} from "../lib/streamMultipartImage.mjs";

function makeMultipartRequest({ files = [], fields = {}, headers = {} } = {}) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  for (const { field = "file", name, content, type = "application/octet-stream" } of files) {
    form.append(field, new File([content], name, { type }));
  }
  return new Request("https://example.test/api/image", {
    method: "POST",
    headers,
    body: form,
  });
}

test("multipart image parsing streams the file to a temporary path and retains allowed fields", async () => {
  const content = Buffer.from("test image bytes");
  const upload = await readMultipartImageToTempFile(
    makeMultipartRequest({
      files: [{ name: "sample.png", content, type: "image/png" }],
      fields: { output: "webp", ignored: "not retained" },
    }),
    { maxFileBytes: 1024, allowedFields: ["output"] },
  );

  try {
    assert.equal(upload.fields.output, "webp");
    assert.equal(Object.hasOwn(upload.fields, "ignored"), false);
    assert.equal(upload.file.name, "sample.png");
    assert.equal(upload.file.type, "image/png");
    assert.equal(upload.file.size, content.length);
    assert.deepEqual(await fs.readFile(upload.file.path), content);
  } finally {
    await removeTempDirectory(upload.directory);
  }
});

test("multipart image parsing rejects an unexpected file field", async () => {
  await assert.rejects(
    readMultipartImageToTempFile(
      makeMultipartRequest({ files: [{ field: "other", name: "sample.png", content: "data" }] }),
      { maxFileBytes: 1024 },
    ),
    (error) => error instanceof MultipartUploadError && error.status === 400,
  );
});

test("multipart image parsing rejects oversized files with HTTP 413", async () => {
  await assert.rejects(
    readMultipartImageToTempFile(
      makeMultipartRequest({ files: [{ name: "large.png", content: Buffer.alloc(2048) }] }),
      { maxFileBytes: 1024 },
    ),
    (error) => error instanceof MultipartUploadError && error.status === 413,
  );
});

test("multipart image parsing checks content type and content-length limits", async () => {
  const wrongType = new Request("https://example.test/api/image", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  await assert.rejects(
    readMultipartImageToTempFile(wrongType, { maxFileBytes: 1024 }),
    (error) => error instanceof MultipartUploadError && error.status === 415,
  );

  const tooLarge = makeMultipartRequest({
    files: [{ name: "sample.png", content: "data" }],
    headers: { "content-length": "9999999" },
  });
  await assert.rejects(
    readMultipartImageToTempFile(tooLarge, { maxFileBytes: 1024 }),
    (error) => error instanceof MultipartUploadError && error.status === 413,
  );
});
