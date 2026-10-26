/*
 * FileDrops store — endpoint self-test.
 *
 *   npm i --no-save @php-wasm/node
 *   node scripts/filedrops-php-selftest.mjs
 *
 * Runs the real endpoint files through a real PHP interpreter (php-wasm 8.3,
 * installed with `npm i --no-save @php-wasm/node`) with a fresh runtime per
 * request, the way a web server would call them, and asserts on the status,
 * the headers and the bytes. The storage folder is a throwaway directory under
 * /tmp so the deployed folder is never touched.
 *
 * The endpoints under test are the deploy copies in hostinger-filedrops/, which
 * is exactly what gets uploaded to filedrop.colormind.space.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { PHP } from "@php-wasm/universal";
import { loadNodeRuntime, useHostFilesystem } from "@php-wasm/node";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, "../hostinger-filedrops");
const STORAGE = "/tmp/filedrops-selftest/storage";
const TMP = "/tmp/filedrops-selftest/tmp";
const STATUS_FILE = "/tmp/filedrops-selftest/status.json";

fs.rmSync("/tmp/filedrops-selftest", { recursive: true, force: true });
fs.mkdirSync(STORAGE, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

const CONFIG_OVERRIDE = "define('FILEDROPS_STORAGE_DIR', " + JSON.stringify(STORAGE) + ");";

let processId = 7400;

/* ------------------------------------------------------------------ request */

/*
 * One HTTP-ish request against one endpoint, in a fresh interpreter so nothing
 * leaks between calls. Returns { status, headers, body }.
 */
async function request({ method = "GET", endpoint, query = {}, headers = {}, body = null, bodyFile = null, server = {} }) {
  let bodyPath = bodyFile;
  if (bodyPath === null && body !== null) {
    bodyPath = path.join(TMP, "body-" + Math.random().toString(16).slice(2) + ".bin");
    fs.writeFileSync(bodyPath, body);
  }

  const php = new PHP(await loadNodeRuntime("8.3", { emscriptenOptions: { processId: processId++ } }));
  useHostFilesystem(php);

  const setup = [
    "<?php",
    CONFIG_OVERRIDE,
    bodyPath ? `define('FILEDROPS_TEST_BODY_FILE', ${JSON.stringify(bodyPath)});` : "",
    `$_SERVER['REQUEST_METHOD'] = ${JSON.stringify(method)};`,
    `$_SERVER['CONTENT_LENGTH'] = ${JSON.stringify(String(body !== null || bodyPath ? (body !== null ? body.length : fs.statSync(bodyPath).size) : 0))};`,
    `$_SERVER['SERVER_NAME'] = 'filedrop.colormind.space';`,
    `$_SERVER['HTTP_HOST'] = 'filedrop.colormind.space';`,
    `$_SERVER['HTTPS'] = 'on';`,
    `$_SERVER['REQUEST_URI'] = ${JSON.stringify("/" + endpoint + (Object.keys(query).length ? "?" + new URLSearchParams(query) : ""))};`,
    `$_GET = json_decode(${JSON.stringify(JSON.stringify(query))}, true);`,
    `$_POST = [];`,
    ...Object.entries(headers).map(([key, value]) =>
      `$_SERVER[${JSON.stringify("HTTP_" + key.toUpperCase().replace(/-/g, "_"))}] = ${JSON.stringify(String(value))};`),
    ...Object.entries(server).map(([key, value]) =>
      `$_SERVER[${JSON.stringify(key.toUpperCase())}] = ${JSON.stringify(String(value))};`),
    `register_shutdown_function(function () {`,
    `    file_put_contents(${JSON.stringify(STATUS_FILE)}, json_encode([`,
    `        'status' => http_response_code(),`,
    `        'headers' => headers_list(),`,
    `    ]));`,
    `});`,
    `require ${JSON.stringify(path.join(APP, endpoint))};`,
    "",
  ].filter(Boolean).join("\n");

  if (process.env.FD_DEBUG) {
    console.log("--- request " + endpoint + " ---\n" + setup);
  }

  const out = await php.runStream({ code: setup });
  const bytes = Buffer.from(await out.stdoutBytes);

  let meta = { status: 0, headers: [] };
  if (fs.existsSync(STATUS_FILE)) {
    meta = JSON.parse(fs.readFileSync(STATUS_FILE, "utf8"));
    fs.rmSync(STATUS_FILE, { force: true });
  }

  const headerMap = {};
  for (const line of meta.headers ?? []) {
    const at = line.indexOf(":");
    if (at > 0) {
      headerMap[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
    }
  }

  return { status: meta.status, headers: headerMap, bytes, body: bytes.toString("utf8") };
}

/* ------------------------------------------------------------------ assertions */

let passed = 0;
const failures = [];

function check(name, condition, detail = "") {
  if (condition) {
    passed++;
    console.log("  ok   " + name);
  } else {
    failures.push(name + (detail ? " — " + detail : ""));
    console.log("  FAIL " + name + (detail ? " — " + detail : ""));
  }
}

function json(response) {
  try {
    return JSON.parse(response.body);
  } catch {
    return null;
  }
}

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function randomBytes(size) {
  const buffer = Buffer.alloc(size);
  for (let offset = 0; offset < size; offset += 65536) {
    crypto.randomFillSync(buffer, offset, Math.min(65536, size - offset));
  }
  return buffer;
}

/* ------------------------------------------------------------------ payload */

const CHUNK = 4 * 1024 * 1024;
const FILE_BYTES = 9_000_000; // 3 parts: 2 full + 619392
const PAYLOAD = randomBytes(FILE_BYTES);
const PAYLOAD_SHA = sha256(PAYLOAD);
const PARTS = [];
for (let offset = 0; offset < FILE_BYTES; offset += CHUNK) {
  PARTS.push(PAYLOAD.subarray(offset, Math.min(offset + CHUNK, FILE_BYTES)));
}
fs.writeFileSync(path.join(TMP, "payload.bin"), PAYLOAD);

console.log("\nFileDrops Hostinger store — self-test");
console.log("storage: " + STORAGE + "\n");

/* --------------------------------------------------------------- 1. limits */

console.log("limits.php");
const limits = await request({ endpoint: "limits.php" });
const limitsJson = json(limits);
check("answers 200", limits.status === 200, "status " + limits.status);
check("is JSON", (limits.headers["content-type"] ?? "").includes("application/json"), limits.headers["content-type"]);
check("chunk size is 4 MB", limitsJson?.chunkSize === CHUNK, String(limitsJson?.chunkSize));
check("file cap is 5 GB", limitsJson?.maxFileBytes === 5 * 1024 * 1024 * 1024, String(limitsJson?.maxFileBytes));
check("calls itself the remote backend", limitsJson?.backend === "remote");

/* ----------------------------------------------------------- 2. CORS + preflight */

console.log("\nCORS");
const preflight = await request({
  method: "OPTIONS",
  endpoint: "upload-init.php",
  server: { HTTP_ORIGIN: "https://colormind.space" },
});
check("preflight answers 204", preflight.status === 204, "status " + preflight.status);
check(
  "allows the workspace origin",
  preflight.headers["access-control-allow-origin"] === "https://colormind.space",
  preflight.headers["access-control-allow-origin"],
);
check(
  "allows the owner header",
  (preflight.headers["access-control-allow-headers"] ?? "").toLowerCase().includes("x-filedrops-owner"),
  preflight.headers["access-control-allow-headers"],
);

const guarded = await request({
  method: "OPTIONS",
  endpoint: "preflight-guard.php",
  headers: { Origin: "https://colormind.space", "Access-Control-Request-Method": "POST" },
  server: { CONTENT_LENGTH: String(3 * 1024 * 1024 * 1024) },
});
check("upload guard rejects an oversized single request", guarded.status === 413, "status " + guarded.status);
check("guard names the request cap", /maxRequestBytes/.test(guarded.body));

/* ------------------------------------------------------------- 3. upload init */

console.log("\nupload-init.php");
const init = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({ expiryDays: 5, files: [{ name: "holiday photo.jpg", size: FILE_BYTES, type: "image/jpeg" }] }),
});
const initJson = json(init);
const token = initJson?.token;
const ownerToken = initJson?.ownerToken;

if (typeof token !== "string" || typeof ownerToken !== "string") {
  console.log("\nupload-init.php did not return usable tokens, so the rest of the run would be meaningless.\n");
  console.log(init.body.slice(0, 500));
  process.exit(1);
}
check("answers 201", init.status === 201, "status " + init.status);
check("issues a drop token", typeof token === "string" && token.length >= 20, String(token));
check("issues an owner token", typeof ownerToken === "string" && ownerToken.length >= 20);
check("computes 3 parts", initJson?.files?.[0]?.chunks === PARTS.length, String(initJson?.files?.[0]?.chunks));
check("keeps the file name", initJson?.files?.[0]?.name === "holiday photo.jpg", initJson?.files?.[0]?.name);
check("echoes the chunk size", initJson?.chunkSize === CHUNK);
check("starts in the uploading state", initJson?.status === "uploading");

const resumedBefore = await request({ endpoint: "upload-init.php", query: { token } });
check("resume reports 0 of 3 parts", json(resumedBefore)?.files?.[0]?.received === 0);

const overFile = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({ expiryDays: 5, files: [{ name: "huge.bin", size: 6 * 1024 * 1024 * 1024, type: "application/octet-stream" }] }),
});
check("refuses a file over 5 GB", overFile.status === 400, "status " + overFile.status);

const overDrop = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({
    expiryDays: 5,
    files: [
      { name: "a.bin", size: 4 * 1024 * 1024 * 1024, type: "" },
      { name: "b.bin", size: 4 * 1024 * 1024 * 1024, type: "" },
      { name: "c.bin", size: 4 * 1024 * 1024 * 1024, type: "" },
    ],
  }),
});
check("refuses a drop over 10 GB", overDrop.status === 400, "status " + overDrop.status);

const tooMany = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({
    expiryDays: 5,
    files: Array.from({ length: 51 }, (_, index) => ({ name: "f" + index + ".bin", size: 1024, type: "" })),
  }),
});
check("refuses more than 50 files", tooMany.status === 400, "status " + tooMany.status);

const clamped = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({ expiryDays: 90, files: [{ name: "clamp.bin", size: 1024, type: "" }] }),
});
check("clamps a 90 day expiry to 7", json(clamped)?.expiryDays === 7, String(json(clamped)?.expiryDays));

/* ------------------------------------------------------------ 4. upload chunks */

console.log("\nupload-chunk.php");
const fileId = initJson?.files?.[0]?.id;

const badToken = await request({
  method: "POST",
  endpoint: "upload-chunk.php",
  query: { token: "../../etc", fileId, index: 0 },
  body: PARTS[0],
});
check("refuses a traversing token", badToken.status === 400, "status " + badToken.status);

const badFileId = await request({
  method: "POST",
  endpoint: "upload-chunk.php",
  query: { token, fileId: "../../../etc/passwd", index: 0 },
  body: PARTS[0],
});
check("refuses a traversing file id", badFileId.status === 400, "status " + badFileId.status);

const badIndex = await request({
  method: "POST",
  endpoint: "upload-chunk.php",
  query: { token, fileId, index: "abc" },
  body: PARTS[0],
});
check("refuses a non-numeric part index", badIndex.status === 400, "status " + badIndex.status);

const overIndex = await request({
  method: "POST",
  endpoint: "upload-chunk.php",
  query: { token, fileId, index: 99 },
  body: PARTS[0],
});
check("refuses a part index past the end", overIndex.status === 400, "status " + overIndex.status);

const oversize = await request({
  method: "POST",
  endpoint: "upload-chunk.php",
  query: { token, fileId, index: 0 },
  body: Buffer.alloc(CHUNK + 1, 7),
});
check("refuses a part over 4 MB", oversize.status === 413, "status " + oversize.status);

const empty = await request({
  method: "POST",
  endpoint: "upload-chunk.php",
  query: { token, fileId, index: 0 },
  body: Buffer.alloc(0),
});
check("refuses an empty part", empty.status === 400, "status " + empty.status);

for (let index = 0; index < PARTS.length; index++) {
  const part = await request({
    method: "POST",
    endpoint: "upload-chunk.php",
    query: { token, fileId, index },
    body: PARTS[index],
  });
  const partJson = json(part);
  check(
    `accepts part ${index} (${PARTS[index].length} bytes)`,
    part.status === 200 && partJson?.bytes === PARTS[index].length && partJson?.received === index + 1,
    `status ${part.status} bytes ${partJson?.bytes} received ${partJson?.received}`,
  );
}

/* A retried part must be accepted: a phone that lost signal re-sends it. */
const retried = await request({
  method: "POST",
  endpoint: "upload-chunk.php",
  query: { token, fileId, index: 2 },
  body: PARTS[2],
});
check("accepts a re-sent part", retried.status === 200, "status " + retried.status);

const resumedAfter = await request({ endpoint: "upload-init.php", query: { token } });
check("resume reports 3 of 3 parts", json(resumedAfter)?.files?.[0]?.received === 3, JSON.stringify(json(resumedAfter)?.files?.[0]?.received));

/* -------------------------------------------------------------- 5. finish */

console.log("\nupload-complete.php");
const incompleteInit = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({ expiryDays: 5, files: [{ name: "half.bin", size: FILE_BYTES, type: "application/octet-stream" }] }),
});
const incompleteToken = json(incompleteInit)?.token;
const incompleteId = json(incompleteInit)?.files?.[0]?.id;
await request({ method: "POST", endpoint: "upload-chunk.php", query: { token: incompleteToken, fileId: incompleteId, index: 0 }, body: PARTS[0] });
const unfinished = await request({ method: "POST", endpoint: "upload-complete.php", body: JSON.stringify({ token: incompleteToken }) });
check("refuses to finish a drop with missing parts", unfinished.status === 409, "status " + unfinished.status);
check("says how much is missing", /missing 2 of 3 chunks/.test(unfinished.body), unfinished.body.slice(0, 200));
const abandoned = await request({ method: "DELETE", endpoint: "upload-complete.php", query: { token: incompleteToken } });
check("deletes an abandoned upload", abandoned.status === 200 && json(abandoned)?.ok === true, "status " + abandoned.status);

const complete = await request({ method: "POST", endpoint: "upload-complete.php", body: JSON.stringify({ token }) });
const completeJson = json(complete);
const receiveCode = completeJson?.receiveCode;
check("answers 200", complete.status === 200, "status " + complete.status);
check("the drop is active", completeJson?.status === "active", completeJson?.status);
check("returns a public link", /^https:\/\/filedrop\.colormind\.space\/download\.php\?token=/.test(completeJson?.publicUrl ?? ""), completeJson?.publicUrl);
check("issues a 6-digit key", /^[0-9]{6}$/.test(receiveCode ?? ""), String(receiveCode));
check("reports the stored size", completeJson?.files?.[0]?.size === FILE_BYTES, String(completeJson?.files?.[0]?.size));

const assembled = fs.readFileSync(path.join(STORAGE, token, "files", fileId));
check("assembled file matches the upload byte for byte", sha256(assembled) === PAYLOAD_SHA, sha256(assembled).slice(0, 16) + " vs " + PAYLOAD_SHA.slice(0, 16));
check("parts were cleared after assembly", !fs.existsSync(path.join(STORAGE, token, "chunks", fileId)));

const afterFinish = await request({ endpoint: "upload-init.php", query: { token } });
check("resuming a finished upload is refused", afterFinish.status === 409, "status " + afterFinish.status);

/* ------------------------------------------------------------- 6. receive key */

console.log("\ncode.php + receive.php");
const noOwner = await request({ method: "POST", endpoint: "code.php", body: JSON.stringify({ token }) });
check("refuses a key to a caller without the owner token", noOwner.status === 401, "status " + noOwner.status);

const wrongOwner = await request({
  method: "POST",
  endpoint: "code.php",
  body: JSON.stringify({ token }),
  headers: { "X-FileDrops-Owner": "not-the-owner-token-value" },
});
check("refuses a key to the wrong owner token", wrongOwner.status === 401, "status " + wrongOwner.status);

const newKey = await request({
  method: "POST",
  endpoint: "code.php",
  body: JSON.stringify({ token }),
  headers: { "X-FileDrops-Owner": ownerToken },
});
const newKeyJson = json(newKey);
check("issues a fresh key to the owner", newKey.status === 200 && /^[0-9]{6}$/.test(newKeyJson?.receiveCode ?? ""), String(newKeyJson?.receiveCode));
check("the old key is replaced", newKeyJson?.receiveCode !== receiveCode);
check("the key names an expiry", (newKeyJson?.codeExpiresAt ?? 0) > Date.now());

const readBack = await request({
  endpoint: "code.php",
  query: { token },
  headers: { "X-FileDrops-Owner": ownerToken },
});
check("the owner can read the live key back", json(readBack)?.receiveCode === newKeyJson?.receiveCode, readBack.body.slice(0, 120));

const received = await request({ endpoint: "receive.php", query: { code: newKeyJson?.receiveCode } });
check("a key redirects to the download", received.status === 302, "status " + received.status);
check(
  "the redirect points at download.php",
  received.headers.location === "https://filedrop.colormind.space/download.php?token=" + token,
  received.headers.location,
);

const replayed = await request({ endpoint: "receive.php", query: { code: newKeyJson?.receiveCode } });
check("a key cannot be replayed", replayed.status === 404, "status " + replayed.status);

const unknownKey = await request({ endpoint: "receive.php", query: { code: "123456" } });
check("an unknown key is a 404 page", unknownKey.status === 404 && /Ask the sender/.test(unknownKey.body), "status " + unknownKey.status);

const shortKey = await request({ endpoint: "receive.php", query: { code: "12ab" } });
check("a short key is a 400 page", shortKey.status === 400, "status " + shortKey.status);

const entry = await request({ endpoint: "receive.php" });
check("opening receive.php shows the key form", entry.status === 200 && /name="code"/.test(entry.body));

/* ------------------------------------------------------------- 7. downloads */

console.log("\ndownload.php");
const downloadUrl = { token };
const full = await request({ endpoint: "download.php", query: downloadUrl });
check("answers 200 with every byte", full.bytes.length === FILE_BYTES && full.status === 200, `status ${full.status} bytes ${full.bytes.length}`);
check("sends the original file name", /filename\*=UTF-8''holiday%20photo\.jpg/.test(full.headers["content-disposition"] ?? ""), full.headers["content-disposition"]);
check("sends the original content type", full.headers["content-type"] === "image/jpeg", full.headers["content-type"]);
check("declares the length", full.headers["content-length"] === String(FILE_BYTES), full.headers["content-length"]);
check("advertises range support", full.headers["accept-ranges"] === "bytes");
check("refuses to be cached", full.headers["cache-control"] === "no-store");
check("streams the exact bytes", Buffer.compare(full.bytes, PAYLOAD) === 0, `sha ${sha256(full.bytes).slice(0, 12)} vs ${PAYLOAD_SHA.slice(0, 12)}`);

/* A second drop carries the range tests: each request counts against the
   three-download limit, even the ones that answer 416. */
const rangeInit = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({ expiryDays: 5, files: [{ name: "range.bin", size: FILE_BYTES, type: "application/octet-stream" }] }),
});
const rangeJson = json(rangeInit);
for (let index = 0; index < PARTS.length; index++) {
  await request({
    method: "POST",
    endpoint: "upload-chunk.php",
    query: { token: rangeJson.token, fileId: rangeJson.files[0].id, index },
    body: PARTS[index],
  });
}
const rangeReady = await request({ method: "POST", endpoint: "upload-complete.php", body: JSON.stringify({ token: rangeJson.token }) });
check("the range test drop is ready", rangeReady.status === 200, "status " + rangeReady.status);
const rangeUrl = { token: rangeJson.token };

const ranged = await request({ endpoint: "download.php", query: rangeUrl, headers: { Range: "bytes=100-199" }, });
check("answers a range with 206", ranged.status === 206, "status " + ranged.status);
check("names the range", ranged.headers["content-range"] === `bytes 100-199/${FILE_BYTES}`, ranged.headers["content-range"]);
check("sends exactly 100 bytes", ranged.bytes.length === 100, String(ranged.bytes.length));
check("resumes the same bytes", Buffer.compare(ranged.bytes, PAYLOAD.subarray(100, 200)) === 0, "range bytes differ");

const suffix = await request({ endpoint: "download.php", query: rangeUrl, headers: { Range: "bytes=-64" } });
check("answers a suffix range", suffix.status === 206 && Buffer.compare(suffix.bytes, PAYLOAD.subarray(FILE_BYTES - 64)) === 0, "status " + suffix.status);

const badRange = await request({ endpoint: "download.php", query: rangeUrl, headers: { Range: "bytes=99999999-" } });
check("answers an impossible range with 416", badRange.status === 416, "status " + badRange.status);
check("names the size in 416", badRange.headers["content-range"] === `bytes */${FILE_BYTES}`, badRange.headers["content-range"]);

/* Three requests have been served from that drop: the range, the suffix range
   and the impossible range. The fourth meets the limit. */
const limitHit = await request({ endpoint: "download.php", query: rangeUrl });
check("stops at the 3 download limit", limitHit.status === 429, "status " + limitHit.status);
check("explains the limit to a person", /reached its limit of 3 downloads/.test(limitHit.body), limitHit.body.slice(0, 200));
check("the limit page is human readable", /<!doctype html>/i.test(limitHit.body) && /FileDrop/.test(limitHit.body));

const missing = await request({ endpoint: "download.php", query: { token: "n".repeat(32) } });
check("an unknown token is a friendly 404", missing.status === 404 && /not stored here/.test(missing.body), "status " + missing.status);

const traversal = await request({ endpoint: "download.php", query: { token: "../../../../etc" } });
check("a traversing token is refused", traversal.status === 400, "status " + traversal.status);

/* ---------------------------------------------------------- 8. owner routes */

console.log("\nowner-stats.php / owner-search.php / owner-delete.php");
const statsAnon = await request({ endpoint: "owner-stats.php" });
check("stats need the owner token", statsAnon.status === 401, "status " + statsAnon.status);

const stats = await request({ endpoint: "owner-stats.php", headers: { "X-FileDrops-Owner": ownerToken } });
const statsJson = json(stats);
check("stats answer 200", stats.status === 200, "status " + stats.status);
check("count one active drop", statsJson?.activeUploads === 1, String(statsJson?.activeUploads));
check("report the stored bytes", statsJson?.storageUsed === FILE_BYTES, String(statsJson?.storageUsed));
check("list the drop", statsJson?.recentUploads?.[0]?.token === token, JSON.stringify(statsJson?.recentUploads?.[0]?.token));
check("name the drop after its file", statsJson?.recentUploads?.[0]?.displayName === "holiday photo.jpg", statsJson?.recentUploads?.[0]?.displayName);
check(
  "link to this store, not to an app page",
  statsJson?.recentUploads?.[0]?.publicUrl === "https://filedrop.colormind.space/download.php?token=" + token,
  statsJson?.recentUploads?.[0]?.publicUrl,
);

const searchHit = await request({ endpoint: "owner-search.php", query: { query: "photo" }, headers: { "X-FileDrops-Owner": ownerToken } });
check("search finds the drop by file name", json(searchHit)?.results?.[0]?.token === token, searchHit.body.slice(0, 140));

const searchMiss = await request({ endpoint: "owner-search.php", query: { query: "nothing-here" }, headers: { "X-FileDrops-Owner": ownerToken } });
check("search returns nothing for a stranger's name", Array.isArray(json(searchMiss)?.results) && json(searchMiss).results.length === 0, searchMiss.body.slice(0, 140));

const searchAnon = await request({ endpoint: "owner-search.php", query: { query: "photo" } });
check("search needs the owner token", searchAnon.status === 401, "status " + searchAnon.status);

const otherOwner = await request({
  method: "POST",
  endpoint: "owner-delete.php",
  body: JSON.stringify({ token }),
  headers: { "X-FileDrops-Owner": "some-other-owner-token-here" },
});
check("another owner cannot delete the drop", otherOwner.status === 403, "status " + otherOwner.status);
check("the drop survives", fs.existsSync(path.join(STORAGE, token, "bundle.json")));

/* ---------------------------------------------------------- 9. multi-file zip */

console.log("\nmany files -> one ZIP");
const twoInit = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({
    expiryDays: 5,
    files: [
      { name: "notes.txt", size: 11, type: "text/plain" },
      { name: "tiny.png", size: 5, type: "image/png" },
    ],
  }),
});
const twoJson = json(twoInit);
const twoToken = twoJson?.token;
const twoOwner = twoJson?.ownerToken;
for (const [index, bytes] of [Buffer.from("hello world"), Buffer.from("PNG\x01\x02")].entries()) {
  await request({
    method: "POST",
    endpoint: "upload-chunk.php",
    query: { token: twoToken, fileId: twoJson.files[index].id, index: 0 },
    body: bytes,
  });
}
const twoComplete = await request({ method: "POST", endpoint: "upload-complete.php", body: JSON.stringify({ token: twoToken }) });
check("a two file drop finishes", twoComplete.status === 200, "status " + twoComplete.status);

const zipResponse = await request({ endpoint: "download.php", query: { token: twoToken } });
const zipPath = path.join(TMP, "archive.zip");
fs.writeFileSync(zipPath, zipResponse.bytes);
check("answers with a zip", zipResponse.headers["content-type"] === "application/zip", zipResponse.headers["content-type"]);
check("names the archive", /filename="filedrops-[A-Za-z0-9_-]{8}\.zip"/.test(zipResponse.headers["content-disposition"] ?? ""), zipResponse.headers["content-disposition"]);
check("declares the archive length", zipResponse.headers["content-length"] === String(zipResponse.bytes.length), `${zipResponse.headers["content-length"]} vs ${zipResponse.bytes.length}`);

const { execFileSync } = await import("node:child_process");
const verify = execFileSync("python3", [
  "-c",
  `import zipfile,sys,hashlib\nz=zipfile.ZipFile(sys.argv[1])\nbad=z.testzip()\nnames=sorted(z.namelist())\ndata={n:z.read(n) for n in names}\nprint("BAD" if bad else "OK", names, data.get("notes.txt").decode(), hashlib.sha256(data.get("tiny.png")).hexdigest()[:8])`,
  zipPath,
]).toString().trim();
check("python's zipfile validates the archive", verify.startsWith("OK"), verify);
check("both files are inside", verify.includes("notes.txt") && verify.includes("tiny.png"), verify);
check("the text file is intact", verify.includes("hello world"), verify);
check(
  "the binary file is intact",
  verify.includes(crypto.createHash("sha256").update(Buffer.from("PNG\x01\x02", "binary")).digest("hex").slice(0, 8)),
  verify,
);

const secondZip = await request({ endpoint: "download.php", query: { token: twoToken } });
check("stored files were freed after the zip", secondZip.headers["content-length"] === undefined || !fs.existsSync(path.join(STORAGE, twoToken, "files", twoJson.files[0].id)));

/* -------------------------------------------------------------- 10. expiry */

console.log("\nexpiry and deletion");
const expInit = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({ expiryDays: 1, files: [{ name: "old.bin", size: 4, type: "application/octet-stream" }] }),
});
const expJson = json(expInit);
const expToken = expJson?.token;
await request({ method: "POST", endpoint: "upload-chunk.php", query: { token: expToken, fileId: expJson.files[0].id, index: 0 }, body: Buffer.from("gone") });
await request({ method: "POST", endpoint: "upload-complete.php", body: JSON.stringify({ token: expToken }) });

const bundlePath = path.join(STORAGE, expToken, "bundle.json");
const bundle = JSON.parse(fs.readFileSync(bundlePath, "utf8"));
bundle.expiresAt = Date.now() - 1000;
fs.writeFileSync(bundlePath, JSON.stringify(bundle, null, 2));

const expired = await request({ endpoint: "download.php", query: { token: expToken } });
check("an expired drop says so", expired.status === 410 && /expired/i.test(expired.body), "status " + expired.status);
check("an expired drop is removed from disk", !fs.existsSync(path.join(STORAGE, expToken)));

const expStats = await request({ endpoint: "owner-stats.php", headers: { "X-FileDrops-Owner": expJson?.ownerToken } });
check("expired drops stop counting as active", json(expStats)?.activeUploads === 0, JSON.stringify(json(expStats)?.activeUploads));

const ownerDelete = await request({
  method: "POST",
  endpoint: "owner-delete.php",
  body: JSON.stringify({ token }),
  headers: { "X-FileDrops-Owner": ownerToken },
});
check("the owner can delete their drop", ownerDelete.status === 200 && json(ownerDelete)?.ok === true, "status " + ownerDelete.status);
check("the files are gone", !fs.existsSync(path.join(STORAGE, token)));

const afterDelete = await request({ endpoint: "download.php", query: { token } });
check("a deleted link stops working", afterDelete.status === 404, "status " + afterDelete.status);

const staleSweep = await request({ method: "POST", endpoint: "upload-init.php", body: JSON.stringify({ expiryDays: 5, files: [{ name: "sweep.bin", size: 16, type: "" }] }) });
const sweepToken = json(staleSweep)?.token;
const sweepBundle = path.join(STORAGE, sweepToken, "bundle.json");
const sweepData = JSON.parse(fs.readFileSync(sweepBundle, "utf8"));
sweepData.updatedAt = Date.now() - 3 * 86400000;
fs.writeFileSync(sweepBundle, JSON.stringify(sweepData, null, 2));
await request({ endpoint: "limits.php" });
check("an abandoned upload is swept away", !fs.existsSync(path.join(STORAGE, sweepToken)));

/* -------------------------------------------------------------- 11. reassembly at scale */

console.log("\n10 parts, out of order");
const bigBytes = 12_000_000;
const bigPayload = randomBytes(bigBytes);
const bigParts = [];
for (let offset = 0; offset < bigBytes; offset += CHUNK) {
  bigParts.push(bigPayload.subarray(offset, Math.min(offset + CHUNK, bigBytes)));
}
const bigInit = await request({
  method: "POST",
  endpoint: "upload-init.php",
  body: JSON.stringify({ expiryDays: 5, files: [{ name: "big.bin", size: bigBytes, type: "application/octet-stream" }] }),
});
const bigJson = json(bigInit);
const order = [3, 0, 1, 2];
for (const index of order) {
  await request({
    method: "POST",
    endpoint: "upload-chunk.php",
    query: { token: bigJson.token, fileId: bigJson.files[0].id, index },
    body: bigParts[index],
  });
}
const bigComplete = await request({ method: "POST", endpoint: "upload-complete.php", body: JSON.stringify({ token: bigJson.token }) });
check("out of order parts still finish", bigComplete.status === 200, "status " + bigComplete.status);
const bigStored = fs.readFileSync(path.join(STORAGE, bigJson.token, "files", bigJson.files[0].id));
check(
  "out of order parts assemble in index order",
  sha256(bigStored) === sha256(bigPayload),
  sha256(bigStored).slice(0, 12) + " vs " + sha256(bigPayload).slice(0, 12),
);

/* ------------------------------------------------------------------ result */

console.log("\n" + passed + " passed, " + failures.length + " failed");
if (failures.length) {
  for (const failure of failures) {
    console.log("  - " + failure);
  }
}
process.exit(failures.length ? 1 : 0);
