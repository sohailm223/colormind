import { LIVE_TOOLS } from "@/data/tools";
import { SITE_URL } from "@/lib/site";
import { getBlogPosts } from "@/lib/blog/service";
import { getProTipsForCategory, proTipCategories } from "@/data/proTips";
import { TOOL_CATEGORY_ORDER, categoryHref } from "@/lib/toolsDirectory";

export default async function sitemap() {
  const now = new Date();
  const blogPosts = await getBlogPosts();

  const staticRoutes = [
    {
      url: `${SITE_URL}/home-v2`,
      priority: 1,
      changeFrequency: "daily",
    },
    {
      url: `${SITE_URL}/tools`,
      priority: 0.9,
      changeFrequency: "daily",
    },
    {
      url: `${SITE_URL}/blog`,
      priority: 0.85,
      changeFrequency: "daily",
    },
    {
      url: `${SITE_URL}/pro-tips`,
      priority: 0.85,
      changeFrequency: "weekly",
    },
    {
      url: `${SITE_URL}/about`,
      priority: 0.75,
      changeFrequency: "monthly",
    },
    {
      url: `${SITE_URL}/contact`,
      priority: 0.7,
      changeFrequency: "monthly",
    },
    {
      url: `${SITE_URL}/privacy`,
      priority: 0.45,
      changeFrequency: "yearly",
    },
    {
      url: `${SITE_URL}/terms`,
      priority: 0.45,
      changeFrequency: "yearly",
    },
  ];

  const liveToolRoutes = LIVE_TOOLS.map((tool) => ({
    url: `${SITE_URL}${tool.href}`,
    priority: 0.9,
    changeFrequency: "weekly",
  }));

  const toolCategoryRoutes = TOOL_CATEGORY_ORDER.map((category) => ({
    url: `${SITE_URL}${categoryHref(category)}`,
    priority: 0.78,
    changeFrequency: "weekly",
  }));

  const blogRoutes = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    priority: 0.8,
    changeFrequency: "weekly",
    lastModified: post.publishedAt ? new Date(post.publishedAt) : now,
  }));

  const proTipCategoryRoutes = proTipCategories.map((category) => ({
    url: `${SITE_URL}/pro-tips/${category.slug}`,
    priority: 0.78,
    changeFrequency: "weekly",
  }));

  const proTipDetailRoutes = proTipCategories.flatMap((category) =>
    getProTipsForCategory(category.slug).map((tip) => ({
      url: `${SITE_URL}/pro-tips/${category.slug}/${tip.slug}`,
      priority: 0.72,
      changeFrequency: "monthly",
    })),
  );

  return [
    ...staticRoutes,
    ...liveToolRoutes,
    ...toolCategoryRoutes,
    ...blogRoutes,
    ...proTipCategoryRoutes,
    ...proTipDetailRoutes,
  ].map((route) => ({
    url: route.url,
    lastModified: route.lastModified || now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
