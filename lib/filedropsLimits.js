/*
 * FileDrops limits, shared by the browser, the Next API routes and (through the
 * same numbers) the PHP endpoints that run on the Hostinger store.
 *
 * A 5 GB drop does not travel as one request. The browser splits the file and
 * posts one chunk at a time, which is what keeps the limit above the body cap of
 * whatever is in front of the app: 4 MB per request clears Vercel's 4.5 MB
 * function limit, and PHP only needs post_max_size above the chunk size rather
 * than above the file size.
 */

/* 5 GB per file. */
export const FILEDROPS_MAX_FILE_BYTES = 5 * 1024 * 1024 * 1024;
export const FILEDROPS_MAX_FILE_MB = FILEDROPS_MAX_FILE_BYTES / (1024 * 1024);
export const FILEDROPS_MAX_FILE_LABEL = "5 GB";

/* A drop can hold several files; keep the total bounded too. */
export const FILEDROPS_MAX_DROP_BYTES = 10 * 1024 * 1024 * 1024;

/* Chunk size advertised by the API. Under Vercel's 4.5 MB body limit so the
   same browser code works against the Node routes and the PHP endpoints. */
export const FILEDROPS_CHUNK_BYTES = 4 * 1024 * 1024;

/* Files at or below this size still go up in a single multipart POST. */
export const FILEDROPS_SINGLE_SHOT_BYTES = 8 * 1024 * 1024;

/* Several files are bundled into one ZIP only while the archive stays small
   enough to build without ZIP64. Bigger drops list their files individually,
   which also means one 5 GB file never has to be downloaded twice. */
export const FILEDROPS_ZIP_MAX_BYTES = 512 * 1024 * 1024;
export const FILEDROPS_ZIP_MAX_LABEL = "512 MB";

/* Previews stream, but only for files small enough to be previewed usefully. */
export const FILEDROPS_PREVIEW_MAX_BYTES = 32 * 1024 * 1024;
