# FileDrops store — Hostinger (PHP)

The endpoint set the ColorMind FileDrops tool talks to when
`NEXT_PUBLIC_FILEDROPS_API_BASE` points somewhere other than the site itself.
Deployed at **https://filedrop.colormind.space**, these files are the whole
store: they receive chunked uploads, assemble them, issue six-digit receive
keys, stream downloads with resume, and hold the sender's dashboard.

Everything here accepts any file size the plan's disk can hold — a 5 GB upload
arrives as 1280 four-megabyte parts and is assembled with stream copies, so no
request ever holds more than 4 MB in memory and PHP never sees a whole file.

## Upload these files

Take **everything in this folder** — there is nothing here that is not part of the store:

```
.htaccess            optional: request limits + the upload guard (see Troubleshooting)
index.html           a one-line status page for anyone who opens the bare subdomain
README.md            this file (harmless to upload, useful to keep)
limits.php           what this store accepts — the "is it live?" check
upload-init.php      open a chunked upload / resume one
upload-chunk.php     one 4 MB part of one file
upload-complete.php  assemble, verify, issue the receive key (DELETE abandons an upload)
code.php             issue / read / withdraw the six-digit receive key
receive.php          where a key or a QR code lands -> 302 to the download
download.php         the files: one ZIP, or the single file when there is one
owner-stats.php      the sender's dashboard
owner-search.php     search the sender's own drops
owner-delete.php     delete one of the sender's own drops
filedrops-lib.php    shared plumbing, required by every endpoint
filedrops-config.php limits, storage folder, allowed origins
preflight-guard.php  reached through .htaccess, not by URL
```

Not included on purpose: `upload.php`. The workspace never calls it against a
remote store — `app/tools/filedrops/page.jsx` sends **every** remote upload
through init → chunk → complete (`shouldChunk(files) || Boolean(FILEDROPS_API_BASE)`).
The built-in store has its own multipart route on the Node side.

## Where to put them (Hostinger hPanel)

1. hPanel → **Websites** → `filedrop.colormind.space` → **Manage** → **File Manager**
   (or connect over FTP with the credentials on the same screen).
2. Open the folder that is the subdomain's **document root**. It is the folder
   that answers `https://filedrop.colormind.space/` — normally
   `public_html/` for the main domain, and something like
   `domains/filedrop.colormind.space/public_html/` or `public_html/filedrop/`
   for a subdomain. Anything else and the URLs below will not resolve.
3. Upload the files listed above into that folder (not into a subfolder, unless
   you also add that subfolder to `NEXT_PUBLIC_FILEDROPS_API_BASE`).
4. Nothing else: no composer, no database, no build step.

If the folder must live somewhere else, put the absolute path in
`filedrops-config.php` under `storage_dir` (or set `FILEDROPS_STORAGE_DIR`
in hPanel's PHP settings) so drops are not written inside the web root.

## Check it worked

Open **https://filedrop.colormind.space/limits.php**. It should answer JSON:

```json
{
  "backend": "remote",
  "maxFileBytes": 5368709120,
  "maxDropBytes": 10737418240,
  "chunkSize": 4194304,
  "singleShotBytes": 8388608,
  "maxFiles": 50,
  "maxDownloads": 3,
  "maxExpiryDays": 7
}
```

Then upload a file in the FileDrops tool on colormind.space. A drop is live when
`upload-complete.php` answers with a `publicUrl` and a six-digit `receiveCode`.

## How it stores a drop

```
<storage_dir>/<token>/bundle.json            the drop record (status, files, key, expiry)
<storage_dir>/<token>/files/<fileId>         the assembled file
<storage_dir>/<token>/files/<fileId>.meta.json
<storage_dir>/<token>/chunks/<fileId>/<n>.part   parts while uploading, removed on assembly
<storage_dir>/_codes/<123456>.json           a live receive key, ten minutes
<storage_dir>/_owners/<ownerToken>/index.json    the sender's 25 most recent drops
```

Drops expire, are deleted on first sight past their expiry, and every new
upload sweeps any upload abandoned for more than a day. When a multi-file drop is
delivered as a ZIP the stored copies are removed as each entry is written.

## Access control

| Endpoint | Who may call it |
| --- | --- |
| `limits.php`, `receive.php`, `download.php` | anyone with the link or the key |
| `upload-init.php`, `upload-chunk.php`, `upload-complete.php` | anyone (a new drop gets a fresh owner token) |
| `code.php`, `owner-*.php` | only the holder of the drop's owner token |

The owner token is a 256-bit secret issued on the first upload. The workspace
keeps it in `localStorage` and sends it as `X-FileDrops-Owner`; the endpoints
also accept it as a `filedrops_owner` cookie for same-origin callers. Every
owner request compares it with `hash_equals`, and owner endpoints only ever read
records whose stored token matches. Receive keys are single use: redeeming one
deletes it before the redirect, so a key read aloud cannot be replayed.

## Limits in both places

The store's limits (`filedrops-config.php`) and the app's `lib/filedropsLimits.js`
have to agree, or the browser will advertise something the server refuses:

| Limit | Value | Environment variable on the app |
| --- | --- | --- |
| Per file | 5 GB | `FILEDROPS_MAX_FILE_SIZE=5368709120` |
| Per drop | 10 GB | `FILEDROPS_MAX_DROP_SIZE=10737418240` |
| Part size | 4 MB | `FILEDROPS_CHUNK_SIZE=4194304` |
| Downloads per drop | 3 | fixed in both stores |
| Expiry | 1, 5 or 7 days (max 7) | chosen in the tool |

## Troubleshooting

- **A 500 on every URL right after upload** — the host rejected a directive in
  `.htaccess`. Delete `.htaccess`: the endpoints do not need it. It only adds the
  preflight guard, room for larger single requests, and long execution times.
- **`upload-chunk.php` answers 413** — a part larger than 4 MB was sent. Parts
  are sized from the `chunkSize` in the init response, so this means a stale
  cached client.
- **`upload-complete.php` takes minutes on a huge drop** — that is the assembly
  copy of 5 GB from parts, and it doubles the space the drop needs while it runs.
  If the host kills it, the parts are kept and the same POST can be retried.
- **507 from `upload-chunk.php` or `upload-complete.php`** — the hosting disk is
  full. Free space, or finish the upload: parts are never deleted on failure.
- **A drop that vanished** — it expired (>7 days), was deleted from the sender's
  dashboard, or reached the three-download limit.
- **CORS errors in the browser console** — add the exact origin that is calling
  these endpoints to `allowed_origins` in `filedrops-config.php`. The endpoints
  fall back to `*`, so this is only needed if you later lock them down.

## Tests

`scripts/filedrops-php-selftest.mjs` (in the app repository, not shipped here)
drives these files through a real PHP interpreter with one fresh interpreter per
request, and checks statuses, headers and bytes:

```bash
npm i --no-save @php-wasm/node
node scripts/filedrops-php-selftest.mjs
```

It covers 106 checks: the 5 GB/10 GB caps, out-of-order and re-sent parts,
byte-exact assembly, part and token traversal attempts, single-use keys, the
receive redirect, HTTP range resume (206/416), the three-download limit, owner
isolation, a ZIP that Python's `zipfile` validates entry by entry, expiry
deletion, the abandoned-upload sweep, and the preflight guard. It writes only to
`/tmp/filedrops-selftest`, so the deployed folder is never touched.

What the tests cannot prove from a sandbox: this project's test host cannot open
a socket to `filedrop.colormind.space` (outbound HTTPS to that host is blocked),
so the files here have never been executed by the live host. The first real
check is the `/limits.php` response above.
