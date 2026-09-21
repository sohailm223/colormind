import { groq } from "next-sanity";
import { sanityFetch } from "@/lib/sanity/client";
import {
  FALLBACK_COLOR_PALETTES,
  FALLBACK_PALETTE_CATEGORIES,
} from "@/lib/colorPalettes/fallbackPalettes";

const categoriesQuery = groq`*[_type == "colorPaletteCategory" && defined(slug.current)] | order(sortOrder asc, title asc) {
  _id,
  title,
  "slug": slug.current,
  kind,
  sortOrder
}`;

const palettesQuery = groq`*[_type == "colorPalette" && defined(slug.current)] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  colors,
  likes,
  publishedAt,
  "categories": categories[]->slug.current
}`;

const normalizePalette = (palette, index = 0) => ({
  ...palette,
  title: palette?.title || `Palette ${index + 1}`,
  slug: palette?.slug || `palette-${index + 1}`,
  colors: Array.isArray(palette?.colors) && palette.colors.length ? palette.colors : ["#111827", "#6b7280", "#f6f3ee", "#ffffff"],
  categories: Array.isArray(palette?.categories) ? palette.categories.filter(Boolean) : [],
  likes: Number(palette?.likes || 0),
  publishedAt: palette?.publishedAt || new Date().toISOString(),
});

export async function getColorPaletteData() {
  const [categories, palettes] = await Promise.all([
    sanityFetch({ query: categoriesQuery, tags: ["color-palette-categories"] }),
    sanityFetch({ query: palettesQuery, tags: ["color-palettes"] }),
  ]);

  const sanityCategories = Array.isArray(categories) && categories.length
    ? categories.map((item) => ({
        title: item.title,
        slug: item.slug,
        kind: item.kind || "style",
      }))
    : [];
  const categorySlugs = new Set(sanityCategories.map((item) => item.slug));
  const safeCategories = sanityCategories.length
    ? [...sanityCategories, ...FALLBACK_PALETTE_CATEGORIES.filter((item) => !categorySlugs.has(item.slug))]
    : FALLBACK_PALETTE_CATEGORIES;

  const sanityPalettes = Array.isArray(palettes) && palettes.length
    ? palettes.map(normalizePalette)
    : [];
  const existingSlugs = new Set(sanityPalettes.map((palette) => palette.slug));
  const fallbackPalettes = FALLBACK_COLOR_PALETTES
    .map(normalizePalette)
    .filter((palette) => !existingSlugs.has(palette.slug));
  const safePalettes = [...sanityPalettes, ...fallbackPalettes].slice(0, Math.max(250, sanityPalettes.length));

  return {
    categories: safeCategories,
    palettes: safePalettes,
  };
}
