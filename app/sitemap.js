import { LIVE_TOOLS } from "@/data/tools";
import { SITE_URL } from "@/lib/site";
import { NAMED_COLOURS, makeColourSlug } from "@/lib/colorLens";
import { conversionSlugs } from "@/lib/imageConversions";
import { getBlogPosts } from "@/lib/blog/service";
import { getProTipCategories, getProTipsForCategory } from "@/lib/proTips/service";
import { TOOL_CATEGORY_ORDER, categoryHref } from "@/lib/toolsDirectory";
import { getBlogTags } from "@/lib/blog/tags";
import { isSitemapExcludedPath } from "@/lib/seoRoutes";

/* ColourLens sub-pages that are indexable but had no sitemap entry. */
const COLORLENS_SUB_ROUTES = [
  "/tools/colorlens/discover",
  "/tools/colorlens/picker",
  "/tools/colorlens/contrast-checker",
  "/tools/colorlens/image-picker",
  "/tools/colorlens/palette-extractor",
];

export const revalidate = 3600;

export default async function sitemap() {
  const [blogPosts, proTipCategories] = await Promise.all([getBlogPosts(), getProTipCategories()]);
  // Google ignores priority and changefreq. Keep the call signature readable
  // for existing route groups, but only emit URLs and verifiable lastmod dates.
  const entry = (url, _priority, _changeFrequency, lastModified) => ({
    url,
    ...(lastModified ? { lastModified } : {}),
  });

  const staticRoutes = [
    entry(SITE_URL, 1, "daily"),
    entry(`${SITE_URL}/tools`, 0.9, "daily"),
    entry(`${SITE_URL}/blog`, 0.85, "daily"),
    entry(`${SITE_URL}/pro-tips`, 0.85, "weekly"),
    entry(`${SITE_URL}/about`, 0.75, "monthly"),
    entry(`${SITE_URL}/testimonials`, 0.72, "monthly"),
    entry(`${SITE_URL}/faqs`, 0.75, "monthly"),
    entry(`${SITE_URL}/contact`, 0.7, "monthly"),
    entry(`${SITE_URL}/privacy`, 0.45, "yearly"),
    entry(`${SITE_URL}/terms`, 0.45, "yearly"),
  ];

  const liveToolRoutes = LIVE_TOOLS.filter((tool) => tool.href).map((tool) =>
    entry(`${SITE_URL}${tool.href}`, 0.9, "weekly"),
  );

  const conversionRoutes = conversionSlugs().map(({ conversion }) =>
    entry(`${SITE_URL}/tools/image-converter/${conversion}`, 0.85, "weekly"),
  );

  const toolCategoryRoutes = TOOL_CATEGORY_ORDER.map((category) =>
    entry(`${SITE_URL}${categoryHref(category)}`, 0.78, "weekly"),
  );

  const colorLensSubRoutes = COLORLENS_SUB_ROUTES.map((path) =>
    entry(`${SITE_URL}${path}`, 0.75, "weekly"),
  );

  /* The 147 colour detail pages and their index. */
  const colourRoutes = [
    entry(`${SITE_URL}/tools/colorlens/colours`, 0.8, "weekly"),
    ...NAMED_COLOURS.map((colour) =>
      entry(
        `${SITE_URL}/tools/colorlens/colours/${makeColourSlug(colour.name)}`,
        0.65,
        "monthly",
      ),
    ),
  ];

  const blogRoutes = blogPosts.map((post) =>
    entry(
      `${SITE_URL}/blog/${post.slug}`,
      0.8,
      "weekly",
      post._updatedAt || post.publishedAt ? new Date(post._updatedAt || post.publishedAt) : undefined,
    ),
  );

  /* Only publish category archives that contain a live article. Empty Sanity
     categories are valid editorial drafts, but should not become orphaned,
     indexable pages. */
  const blogCategoryRoutes = [...new Set(blogPosts.map((post) => post.category?.slug))]
    .filter(Boolean)
    .map((slug) => entry(`${SITE_URL}/blog/category/${slug}`, 0.7, "weekly"));

  const blogTagRoutes = getBlogTags(blogPosts).map(({ slug }) =>
    entry(`${SITE_URL}/blog/tag/${slug}`, 0.68, "weekly"),
  );

  const proTipCategoryRoutes = proTipCategories.map((category) =>
    entry(`${SITE_URL}/pro-tips/${category.slug}`, 0.78, "weekly"),
  );

  const proTipDetailRoutes = (await Promise.all(
    proTipCategories.map(async (category) => {
      const tips = await getProTipsForCategory(category.slug);
      return tips.map((tip) =>
        entry(
          `${SITE_URL}/pro-tips/${category.slug}/${tip.slug}`,
          0.72,
          "monthly",
          tip._updatedAt || tip.publishedAt ? new Date(tip._updatedAt || tip.publishedAt) : undefined,
        ),
      );
    }),
  )).flat();

  const all = [
    ...staticRoutes,
    ...liveToolRoutes,
    ...conversionRoutes,
    ...toolCategoryRoutes,
    ...colorLensSubRoutes,
    ...colourRoutes,
    ...blogRoutes,
    ...blogCategoryRoutes,
    ...blogTagRoutes,
    ...proTipCategoryRoutes,
    ...proTipDetailRoutes,
  ];

  /* The catalog links the converter at png-to-jpg, which the conversion list
     also generates — de-duplicate so no URL is listed twice. */
  const seen = new Set();

  return all
    .filter((route) => !isSitemapExcludedPath(new URL(route.url).pathname))
    .filter((route) => {
      if (seen.has(route.url)) return false;
      seen.add(route.url);
      return true;
    });
}
