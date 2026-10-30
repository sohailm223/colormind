import { NextResponse } from "next/server";
import { serializeApiError } from "@/lib/api/validation.mjs";

/* ------------------------------------------------------------------ *
 * Shared request plumbing for the public API routes.
 *
 * JSON route handlers use these helpers to return stable client-facing
 * errors for unsupported content types and malformed request bodies. Multipart
 * image uploads are deliberately parsed through the streaming parser in
 * `lib/streamMultipartImage.mjs` instead of `request.formData()`.
 * ------------------------------------------------------------------ */

export const jsonError = (error, status = 400) =>
  NextResponse.json({ error }, { status });

export function apiErrorResponse(error, options = {}) {
  const { status, body } = serializeApiError(error, options);
  return NextResponse.json(body, { status });
}

/** Reads a JSON body, or returns `{ response }` for malformed input. */
export async function readJson(request) {
  const contentType = request.headers.get("content-type") || "";

  if (!/application\/json/i.test(contentType)) {
    return {
      response: jsonError("Send this request as application/json.", 415),
    };
  }

  try {
    return { body: await request.json() };
  } catch {
    return { response: jsonError("The JSON body could not be parsed.", 400) };
  }
}
