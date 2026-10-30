import { SITE_URL } from "@/lib/site";
import { ROBOTS_DISALLOWED_PATHS } from "@/lib/seoRoutes";

export default function robots() {
  const privatePaths = ROBOTS_DISALLOWED_PATHS;

  const allowedAiCrawlers = [
    "GPTBot",
    "ChatGPT-User",
    "OAI-SearchBot",
    "ClaudeBot",
    "Claude-User",
    "PerplexityBot",
    "Google-Extended",
    "CCBot",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privatePaths,
      },
      ...allowedAiCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: privatePaths,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
