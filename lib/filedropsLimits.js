/*
 * The upload route parses a multipart body into memory before it hands the
 * file to the storage layer, so one file is capped well below the 5 GB the
 * beta copy used to advertise. The API, the client-side guard and the copy all
 * read the number from here, and FILEDROPS_MAX_FILE_SIZE can raise it on a
 * deployment that writes straight to object storage.
 */
export const FILEDROPS_MAX_FILE_MB = 256;

export const FILEDROPS_MAX_FILE_BYTES = FILEDROPS_MAX_FILE_MB * 1024 * 1024;
