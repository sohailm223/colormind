import { isSanityConfigured, writeToken } from "@/sanity/env";

export function requireSanityWriteStorage(resource) {
  if (isSanityConfigured && writeToken) return;

  const error = new Error(
    `${resource} storage is not configured. Add SANITY_API_WRITE_TOKEN in .env.local.`,
  );
  error.status = 503;
  throw error;
}
