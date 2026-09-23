import { NextResponse } from "next/server";

/* ------------------------------------------------------------------ *
 * Shared request plumbing for the public API routes.
 *
 * Before this, a request with the wrong content-type threw inside
 * `request.formData()`, fell through to the route's catch-all and came back
 * as a 500 carrying a framework sentence ("Content-Type was not one of
 * \"multipart/form-data\" …"). That is a server error for a client mistake,
 * and it leaked internals into the response. These helpers keep the status
 * codes honest and the messages ours.
 * ------------------------------------------------------------------ */

export const jsonError = (error, status = 400) =>
  NextResponse.json({ error }, { status });

const MULTIPART = /multipart\/form-data|application\/x-www-form-urlencoded/i;

/**
 * Reads a multipart/form-data body, or returns `{ response }` with the right
 * status code when the request cannot be read at all.
 */
export async function readMultipart(request) {
  const contentType = request.headers.get("content-type") || "";

  if (!MULTIPART.test(contentType)) {
    return {
      response: jsonError(
        "Send this request as multipart/form-data with a file field.",
        415,
      ),
    };
  }

  try {
    return { form: await request.formData() };
  } catch {
    return {
      response: jsonError(
        "The upload could not be read. Send it again as multipart/form-data.",
        400,
      ),
    };
  }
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
