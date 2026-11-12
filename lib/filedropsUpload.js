import {
  FILEDROPS_CHUNK_BYTES,
  FILEDROPS_MAX_FILE_BYTES,
  FILEDROPS_MAX_FILE_LABEL,
  FILEDROPS_SINGLE_SHOT_BYTES,
} from "@/lib/filedropsLimits";

/*
 * FileDrops uploads.
 *
 * Small files go up in one multipart POST, exactly as before. Anything larger
 * is split and posted chunk by chunk, which is what makes a 5 GB file possible:
 * the browser never holds more than one chunk in flight, every request stays
 * under the 4.5 MB body cap of the hosting platform, and a dropped connection
 * only costs the chunks that were still moving.
 */

export { FILEDROPS_MAX_FILE_BYTES, FILEDROPS_MAX_FILE_LABEL };

const RESUME_KEY = "filedrops_upload_resume_v1";
const MAX_ATTEMPTS = 4;

export class FileDropsUploadError extends Error {
  constructor(message, { retryable = false, status = 0 } = {}) {
    super(message);
    this.name = "FileDropsUploadError";
    this.retryable = retryable;
    this.status = status;
  }
}

const fingerprint = (file) => `${file.name}:${file.size}:${file.lastModified}`;

function readResumeMap() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(RESUME_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeResumeMap(map) {
  if (typeof window === "undefined") return;
  try {
    if (Object.keys(map).length === 0) window.localStorage.removeItem(RESUME_KEY);
    else window.localStorage.setItem(RESUME_KEY, JSON.stringify(map));
  } catch {
    /* Storage may be unavailable; resuming is a convenience, not a requirement. */
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(url, options, { attempts = MAX_ATTEMPTS, onRetry } = {}) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, options);
      const retryable = response.status === 429 || response.status >= 500;
      if (!retryable || attempt === attempts - 1) return response;
      lastError = new FileDropsUploadError(`Temporary upload error (${response.status}).`, {
        retryable: true,
        status: response.status,
      });
    } catch (error) {
      if (options?.signal?.aborted) throw new FileDropsUploadError("Upload cancelled.");
      lastError = error;
      if (attempt === attempts - 1) break;
    }
    onRetry?.(attempt + 2, attempts);
    await sleep(500 * 2 ** attempt);
  }
  throw lastError instanceof FileDropsUploadError
    ? lastError
    : new FileDropsUploadError("Upload network error. Retry to resume from the last saved part.", { retryable: true });
}

async function readError(response) {
  try {
    const json = await response.json();
    return json?.error || `Upload failed (${response.status}).`;
  } catch {
    return `Upload failed (${response.status}).`;
  }
}

export async function uploadSingleShot({
  endpoint,
  headers = {},
  files,
  expiryDays,
  onProgress,
  signal,
}) {
  const formData = new FormData();
  files.forEach(({ file }) => formData.append("files", file, file.name));
  formData.append("expiryDays", String(expiryDays));

  const response = await fetch(endpoint, { method: "POST", body: formData, headers, signal });

  if (!response.ok) {
    const message = await readError(response);
    throw new FileDropsUploadError(message, { status: response.status });
  }

  onProgress?.(100);
  return response.json();
}

/*
 * Chunked upload with resume. Returns the same payload the single-shot route
 * returns, so the page does not care which path was used.
 */
export async function uploadInChunks({
  endpoints,
  headers = {},
  files,
  expiryDays,
  onFileProgress,
  onTotalProgress,
  onStatus,
  signal,
}) {
  const totalBytes = files.reduce((sum, { file }) => sum + file.size, 0);
  const sentByFile = new Map();
  const resumeMap = readResumeMap();

  const report = (index) => {
    const sent = files.reduce((sum, { file }, position) => {
      if (position === index) return sum + (sentByFile.get(position) || 0);
      return sum + (sentByFile.get(position) || 0);
    }, 0);
    onFileProgress?.(index, Math.round(((sentByFile.get(index) || 0) / files[index].file.size) * 100));
    onTotalProgress?.(Math.round((sent / totalBytes) * 100));
  };

  /* Reuse an unfinished upload when the same files are still selected. */
  const cached = files
    .map(({ file }) => resumeMap[fingerprint(file)])
    .find((entry) => entry && Date.now() - entry.at < 24 * 60 * 60 * 1000);

  let session = null;

  if (cached) {
    try {
      const response = await fetch(`${endpoints.init}?token=${encodeURIComponent(cached.token)}`, {
        headers,
        signal,
      });
      if (response.ok) {
        const state = await response.json();
        const matches = files.every(({ file }) =>
          state.files?.some((entry) => entry.name === file.name && entry.size === file.size),
        );
        if (matches) {
          session = { ...state, resumed: true };
          onStatus?.(`Resuming upload — ${state.files.filter((file) => file.received).length} file(s) already part-uploaded.`);
        }
      }
    } catch {
      session = null;
    }
  }

  if (!session) {
    const response = await fetchWithRetry(endpoints.init, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        expiryDays,
        files: files.map(({ file }) => ({ name: file.name, size: file.size, type: file.type })),
      }),
      signal,
    }, {
      onRetry: (attempt, attempts) => onStatus?.(`Reconnecting to FileDrops (${attempt}/${attempts})…`),
    });

    if (!response.ok) {
      throw new FileDropsUploadError(await readError(response), { status: response.status });
    }

    session = await response.json();
  }

  if (!session?.token || !Array.isArray(session.files) || session.files.length !== files.length) {
    throw new FileDropsUploadError("FileDrops returned an incomplete upload session. Please try again.", {
      retryable: true,
    });
  }

  if (session.files.some((entry) => !entry?.id)) {
    throw new FileDropsUploadError("FileDrops did not prepare every selected file. Please try again.", {
      retryable: true,
    });
  }

  if (session.ownerToken) headers["X-FileDrops-Owner"] = session.ownerToken;

  files.forEach(({ file }, index) => {
    const entry = session.files?.[index];
    resumeMap[fingerprint(file)] = { token: session.token, fileId: entry?.id, at: Date.now() };
    const receivedBytes = Math.min(file.size, Number(entry?.received || 0) * (session.chunkSize || FILEDROPS_CHUNK_BYTES));
    sentByFile.set(index, receivedBytes);
    report(index);
  });
  writeResumeMap(resumeMap);

  const chunkSize = session.chunkSize || FILEDROPS_CHUNK_BYTES;

  for (let index = 0; index < files.length; index += 1) {
    const { file } = files[index];
    const entry = session.files[index];
    const chunks = Math.max(1, entry?.chunks || Math.ceil(file.size / chunkSize));

    const receivedChunks = Math.min(chunks, Math.max(0, Number(entry?.received || 0)));
    for (let chunkIndex = receivedChunks; chunkIndex < chunks; chunkIndex += 1) {
      if (signal?.aborted) throw new FileDropsUploadError("Upload cancelled.");

      const start = chunkIndex * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const blob = file.slice(start, end);

      let attempt = 0;
      for (;;) {
        try {
          const response = await fetch(
            `${endpoints.chunk}?token=${encodeURIComponent(session.token)}&fileId=${encodeURIComponent(entry.id)}&index=${chunkIndex}`,
            {
              method: "POST",
              headers: { ...headers, "Content-Type": "application/octet-stream" },
              body: blob,
              signal,
            },
          );

          if (response.ok) break;

          const message = await readError(response);
          const retryable = response.status >= 500 || response.status === 429;
          if (!retryable || attempt >= MAX_ATTEMPTS - 1) {
            throw new FileDropsUploadError(message, { status: response.status, retryable });
          }
          throw new FileDropsUploadError(message, { retryable: true, status: response.status });
        } catch (error) {
          if (signal?.aborted) throw new FileDropsUploadError("Upload cancelled.");
          attempt += 1;
          if (attempt >= MAX_ATTEMPTS) {
            throw error instanceof FileDropsUploadError
              ? error
              : new FileDropsUploadError("Upload network error. Retry to resume from the last chunk.");
          }
          onStatus?.(`Retrying part ${chunkIndex + 1} of ${chunks} (attempt ${attempt + 1})…`);
          await sleep(400 * 2 ** (attempt - 1));
        }
      }

      sentByFile.set(index, sentByFile.get(index) + blob.size);
      report(index);
      if (chunks > 40 && chunkIndex % 20 === 19) {
        onStatus?.(`Sending ${file.name} — part ${chunkIndex + 1} of ${chunks}.`);
      }
    }
  }

  const response = await fetchWithRetry(endpoints.complete, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ token: session.token }),
    signal,
  }, {
    onRetry: (attempt, attempts) => onStatus?.(`Finishing upload (${attempt}/${attempts})…`),
  });

  if (!response.ok) {
    throw new FileDropsUploadError(await readError(response), { status: response.status });
  }

  const drop = await response.json();

  files.forEach(({ file }) => {
    delete resumeMap[fingerprint(file)];
  });
  writeResumeMap(resumeMap);
  onTotalProgress?.(100);

  return { ...drop, ownerToken: drop.ownerToken || session.ownerToken, resumed: Boolean(session.resumed) };
}

export const shouldChunk = (files) =>
  files.some(({ file }) => file.size > FILEDROPS_SINGLE_SHOT_BYTES);
