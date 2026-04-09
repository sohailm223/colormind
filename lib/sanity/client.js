import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId, token, useCdn } from "@/sanity/env";

const fallbackConfig = {
  projectId: projectId || "your-project-id",
  dataset: dataset || "production",
  apiVersion,
  useCdn,
  token: token || undefined,
  perspective: token ? "published" : undefined,
};

export const sanityClient = createClient(fallbackConfig);

export async function sanityFetch({
  query,
  params = {},
  tags = [],
  revalidate = 60,
  cache = "force-cache",
}) {
  if (!isSanityConfigured) return null;

  try {
    const options =
      cache === "no-store"
        ? { cache: "no-store" }
        : { next: { tags, revalidate } };

    return await sanityClient.fetch(query, params, {
      ...options,
    });
  } catch (error) {
    console.error("Sanity fetch failed:", error);
    return null;
  }
}
