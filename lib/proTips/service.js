import { groq } from "next-sanity";
import { sanityFetch } from "@/lib/sanity/client";
import {
  getProTip as getFallbackProTip,
  getProTipCategory as getFallbackProTipCategory,
  getProTipsForCategory as getFallbackProTipsForCategory,
  proTipCategories as fallbackCategories,
} from "@/data/proTips";

const categoryProjection = groq`
  _id,
  name,
  "slug": slug.current,
  summary,
  sortOrder
`;

const tipProjection = groq`
  _id,
  _updatedAt,
  title,
  "slug": slug.current,
  level,
  summary,
  code,
  why,
  platformTips,
  sortOrder,
  publishedAt,
  seo,
  category->{
    ${categoryProjection}
  }
`;

const categoriesQuery = groq`*[_type == "proTipCategory" && defined(slug.current)] | order(sortOrder asc, name asc) {
  ${categoryProjection}
}`;

const tipsByCategoryQuery = groq`*[_type == "proTip" && defined(slug.current) && category->slug.current == $categorySlug] | order(sortOrder asc, publishedAt desc) {
  ${tipProjection}
}`;

const tipBySlugQuery = groq`*[_type == "proTip" && defined(slug.current) && slug.current == $tipSlug && category->slug.current == $categorySlug][0] {
  ${tipProjection}
}`;

const allTipsQuery = groq`*[_type == "proTip" && defined(slug.current) && defined(category->slug.current)] | order(category->sortOrder asc, sortOrder asc, publishedAt desc) {
  ${tipProjection}
}`;

const normalizeCategory = (category) => ({
  ...category,
  slug: category?.slug || "next-js",
  name: category?.name || "Next.js",
  summary: category?.summary || "",
});

const normalizeTip = (tip) => ({
  ...tip,
  slug: tip?.slug || "",
  level: tip?.level || "Beginner",
  why: Array.isArray(tip?.why) ? tip.why : tip?.why ? [tip.why] : undefined,
  platformTips: Array.isArray(tip?.platformTips)
    ? tip.platformTips
    : tip?.platformTips
      ? [tip.platformTips]
      : undefined,
  seo: tip?.seo || {},
});

export async function getProTipCategories() {
  const categories = await sanityFetch({
    query: categoriesQuery,
    tags: ["pro-tips"],
    revalidate: 15,
  });

  if (Array.isArray(categories) && categories.length > 0) {
    const normalized = categories.map(normalizeCategory);
    const existing = new Set(normalized.map((category) => category.slug));
    const missingFallbacks = fallbackCategories.filter((category) => !existing.has(category.slug));
    return [...normalized, ...missingFallbacks];
  }

  return fallbackCategories;
}

export async function getProTipCategory(slug = "next-js") {
  const categories = await getProTipCategories();
  return categories.find((category) => category.slug === slug) || categories[0] || getFallbackProTipCategory(slug);
}

export async function getProTipsForCategory(slug = "next-js") {
  const category = await getProTipCategory(slug);
  const tips = await sanityFetch({
    query: tipsByCategoryQuery,
    params: { categorySlug: category.slug },
    tags: ["pro-tips", `pro-tips-${category.slug}`],
    revalidate: 15,
  });

  if (Array.isArray(tips) && tips.length > 0) {
    return tips.map(normalizeTip);
  }

  return getFallbackProTipsForCategory(category.slug);
}

export async function getProTip(topicSlug, tipSlug) {
  const tip = await sanityFetch({
    query: tipBySlugQuery,
    params: { categorySlug: topicSlug, tipSlug },
    tags: ["pro-tips", `pro-tips-${topicSlug}`, `pro-tip-${tipSlug}`],
    revalidate: 15,
  });

  if (tip) return normalizeTip(tip);
  return getFallbackProTip(topicSlug, tipSlug);
}

export async function getAllProTips() {
  const tips = await sanityFetch({
    query: allTipsQuery,
    tags: ["pro-tips"],
    revalidate: 15,
  });

  if (Array.isArray(tips) && tips.length > 0) {
    return tips.map(normalizeTip);
  }

  return fallbackCategories.flatMap((category) =>
    getFallbackProTipsForCategory(category.slug).map((tip) => ({
      ...tip,
      category,
    })),
  );
}
