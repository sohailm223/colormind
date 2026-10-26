import { cleanHex } from "@/lib/colorLens";

/*
 * Palette Studio keeps its palette in the URL (`?colors=4F46E5,7C3AED,...`),
 * which makes a link self-describing. Both the server page and the client
 * component read the same value through these helpers, so a shared link paints
 * the right colours on the very first render.
 */

export const STARTER_PALETTE = ["#4f46e5", "#7c3aed", "#f97316", "#fef3c7", "#111827"];

export const MAX_PALETTE_COLORS = 8;

/** Fallback is returned by reference, so callers can compare identity. */
export const parsePaletteColors = (value, fallback = STARTER_PALETTE) => {
  if (typeof value !== "string" || !value.trim()) return fallback;

  const colors = value
    .split(",")
    .map((item) => cleanHex(item))
    .filter(Boolean)
    .slice(0, MAX_PALETTE_COLORS);

  return colors.length >= 2 ? colors : fallback;
};

export const paletteQueryString = (colors) =>
  colors.map((color) => color.replace("#", "").toUpperCase()).join(",");
