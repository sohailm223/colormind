import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId, token, useCdn, writeToken } from "@/sanity/env";

const isNetworkFetchError = (error) => {
  const code = error?.cause?.code || error?.code;
  return error?.name === "AbortError" || error?.name === "TypeError" || error?.isNetworkError || ["EACCES", "ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT"].includes(code);
};

const SANITY_FETCH_TIMEOUT_MS = Number(process.env.SANITY_FETCH_TIMEOUT_MS || 8000);
const remoteSanityEnabled = process.env.SANITY_ENABLE_REMOTE_FETCH !== "false";

const fallbackConfig = {
  projectId: projectId || "your-project-id",
  dataset: dataset || "production",
  apiVersion,
  useCdn,
  token: token || undefined,
  perspective: token ? "published" : undefined,
};

export const sanityClient = createClient(fallbackConfig);

export const sanityWriteClient = createClient({
  ...fallbackConfig,
  token: writeToken || token || undefined,
  useCdn: false,
});

function buildQueryUrl(query, params) {
  const host = useCdn ? "apicdn.sanity.io" : "api.sanity.io";
  const url = new URL(`https://${projectId}.${host}/v${apiVersion}/data/query/${dataset}`);
  url.searchParams.set("query", query);

  Object.entries(params || {}).forEach(([key, value]) => {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  });

  return url;
}

export async function sanityFetch({
  query,
  params = {},
  tags = [],
  revalidate = 60,
  cache = "force-cache",
}) {
  if (!isSanityConfigured || !remoteSanityEnabled) return null;

  try {
    const controller = new AbortController();
    let timeout;
    const options =
      cache === "no-store"
        ? { cache: "no-store" }
        : { next: { tags, revalidate } };

    const fetchPromise = fetch(buildQueryUrl(query, params), {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal: controller.signal,
      ...options,
    });
    fetchPromise.catch(() => {});

    const timeoutPromise = new Promise((_, reject) => {
      timeout = globalThis.setTimeout(() => {
        controller.abort();
        const error = new Error("Sanity request timed out");
        error.name = "AbortError";
        reject(error);
      }, SANITY_FETCH_TIMEOUT_MS);
    });

    const response = await Promise.race([fetchPromise, timeoutPromise]).finally(() => globalThis.clearTimeout(timeout));

    if (!response.ok) {
      throw new Error(`Sanity request failed with ${response.status}`);
    }

    const payload = await response.json();
    return payload.result ?? null;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      const reason = isNetworkFetchError(error) ? "network unavailable" : error?.message || "unknown error";
      console.warn(`Sanity fetch skipped; using fallback content (${reason}).`);
    }
    return null;
  }
}
