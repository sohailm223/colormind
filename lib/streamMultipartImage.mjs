import { randomUUID } from "node:crypto";
import { createWriteStream, createReadStream } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

import Busboy from "busboy";

const MULTIPART_TYPE = /^multipart\/form-data\s*(?:;|$)/i;
const MAX_FIELD_BYTES = 8 * 1024;
const MAX_FIELD_COUNT = 16;
const MAX_MULTIPART_OVERHEAD = 256 * 1024;

export class MultipartUploadError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "MultipartUploadError";
    this.status = status;
  }
}

function requestSizeLimit(limit) {
  let bytes = 0;
  return new Transform({
    transform(chunk, _encoding, callback) {
      bytes += chunk.length;
      if (bytes > limit) {
        callback(new MultipartUploadError("The multipart request is too large.", 413));
        return;
      }
      callback(null, chunk);
    },
  });
}

/**
 * Parse one multipart image directly to a private temporary file. The request
 * body and image are never materialized as a complete JavaScript Buffer.
 */
export async function readMultipartImageToTempFile(
  request,
  { fileField = "file", maxFileBytes, allowedFields = [] } = {},
) {
  if (!Number.isSafeInteger(maxFileBytes) || maxFileBytes < 1) {
    throw new TypeError("A positive maxFileBytes limit is required.");
  }

  const contentType = request.headers.get("content-type") || "";
  if (!MULTIPART_TYPE.test(contentType)) {
    throw new MultipartUploadError("Send the image as multipart/form-data.", 415);
  }
  if (!request.body) {
    throw new MultipartUploadError("The upload body is empty.", 400);
  }

  const maxRequestBytes = maxFileBytes + MAX_MULTIPART_OVERHEAD;
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxRequestBytes) {
    throw new MultipartUploadError("The uploaded image is larger than the allowed limit.", 413);
  }

  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "pixholm-image-"));
  const fields = Object.create(null);
  const fileJobs = [];
  let file = null;
  let parseError = null;
  let fileLimitExceeded = false;
  let unexpectedFile = false;

  const rememberError = (error) => {
    if (!parseError) parseError = error;
  };

  try {
    const parser = Busboy({
      headers: { "content-type": contentType },
      limits: {
        fieldNameSize: 100,
        fieldSize: MAX_FIELD_BYTES,
        fields: MAX_FIELD_COUNT,
        files: 1,
        parts: MAX_FIELD_COUNT + 1,
        fileSize: maxFileBytes,
      },
    });

    parser.on("field", (name, value, info) => {
      if (info.nameTruncated || info.valueTruncated) {
        rememberError(new MultipartUploadError("A multipart field is too large.", 413));
        return;
      }
      if (allowedFields.length === 0 || allowedFields.includes(name)) {
        fields[name] = value;
      }
    });

    parser.on("file", (name, input, info) => {
      if (name !== fileField || file) {
        unexpectedFile = true;
        input.resume();
        return;
      }

      const outputPath = path.join(directory, randomUUID());
      const record = {
        path: outputPath,
        name: String(info.filename || "image"),
        type: String(info.mimeType || "application/octet-stream"),
        size: 0,
      };
      file = record;

      input.on("limit", () => {
        fileLimitExceeded = true;
      });

      const countBytes = new Transform({
        transform(chunk, _encoding, callback) {
          record.size += chunk.length;
          callback(null, chunk);
        },
      });
      const write = pipeline(input, countBytes, createWriteStream(outputPath, { flags: "wx" }));
      fileJobs.push(write.catch((error) => rememberError(error)));
    });

    parser.on("filesLimit", () => {
      unexpectedFile = true;
    });
    parser.on("fieldsLimit", () => {
      rememberError(new MultipartUploadError("Too many multipart fields.", 413));
    });
    parser.on("partsLimit", () => {
      rememberError(new MultipartUploadError("Too many multipart parts.", 413));
    });

    await pipeline(
      Readable.fromWeb(request.body),
      requestSizeLimit(maxRequestBytes),
      parser,
    );
    await Promise.all(fileJobs);

    if (parseError) throw parseError;
    if (fileLimitExceeded || file?.size > maxFileBytes) {
      throw new MultipartUploadError("The uploaded image is larger than the allowed limit.", 413);
    }
    if (unexpectedFile) {
      throw new MultipartUploadError("Upload one image per request.", 400);
    }

    return { directory, fields, file };
  } catch (error) {
    await Promise.allSettled(fileJobs);
    await fs.rm(directory, { recursive: true, force: true }).catch(() => {});
    if (error instanceof MultipartUploadError) throw error;
    if (parseError instanceof MultipartUploadError) throw parseError;
    throw new MultipartUploadError("The multipart image upload could not be read.", 400);
  }
}

/**
 * Return a response backed by a file stream, deleting the private work folder
 * after the client finishes or cancels the download.
 */
export function streamTempFileAndCleanup(directory, filePath, headers, status = 200) {
  const stream = createReadStream(filePath);
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    void fs.rm(directory, { recursive: true, force: true }).catch(() => {});
  };

  stream.once("close", cleanup);
  stream.once("error", cleanup);

  return new Response(Readable.toWeb(stream), { status, headers });
}

export async function removeTempDirectory(directory) {
  if (directory) await fs.rm(directory, { recursive: true, force: true }).catch(() => {});
}
