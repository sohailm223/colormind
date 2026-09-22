/*
 * Metadata for articles whose body lives in this repo as a React component
 * (see content/blog/index.js) rather than in Sanity.
 *
 * Kept free of JSX so server code — the blog service, the sitemap — can read it
 * without importing article components. When Sanity returns nothing for one of
 * these slugs, the blog falls back to this record, so a coded article is
 * reachable even on a deployment where the CMS is not configured.
 */

export const CODED_POST_META = {
  "png-to-webp-how-much-smaller": {
    title: "PNG to WebP: How Much Smaller Are the Files, Really?",
    slug: "png-to-webp-how-much-smaller",
    excerpt:
      "A practical look at the size difference between PNG and WebP, when the swap is worth it, and how to convert without losing the transparency you need.",
    publishedAt: "2026-01-18T09:00:00.000Z",
    readingTime: 6,
    selectedTool: "image-converter",
    category: { title: "Image Optimization", slug: "image-optimization" },
    author: { name: "ColorMind Team" },
    seo: {
      focusKeyword: "png to webp",
      metaDescription:
        "See how much smaller WebP files are than PNG, when converting helps, and how to convert PNG to WebP in the browser without uploading anything.",
      tags: ["image optimization", "webp", "core web vitals"],
    },
  },
};

export const getCodedPostMeta = (slug) => CODED_POST_META[slug] || null;
