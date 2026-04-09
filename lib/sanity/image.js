import { createImageUrlBuilder } from "@sanity/image-url";
import { sanityClient } from "@/lib/sanity/client";
import { isSanityConfigured } from "@/sanity/env";

const builder = createImageUrlBuilder(sanityClient);

function hasUsableAsset(source) {
  if (!source || typeof source !== "object") return false;
  const asset = source.asset;
  if (!asset) return false;
  if (typeof asset === "string") return true;
  if (typeof asset !== "object") return false;
  return Boolean(asset._ref || asset._id || asset.url);
}

export function urlForImage(source) {
  if (!source || !isSanityConfigured || !hasUsableAsset(source)) return null;
  try {
    return builder.image(source).auto("format").fit("max");
  } catch {
    return null;
  }
}
