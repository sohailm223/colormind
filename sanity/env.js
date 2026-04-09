export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

export const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";

export const token = process.env.SANITY_API_READ_TOKEN || "";

export const useCdn = process.env.NODE_ENV === "production" && !token;

export const isSanityConfigured = Boolean(projectId && dataset);
