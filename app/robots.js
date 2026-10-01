import { SITE_URL } from "@/lib/site";

export default function robots() {
  const privatePaths = [
    "/studio",
    "/api/",
    "/analysis",
    "/login",
    "/signup",
    "/reset-password",
    "/profile",
    "/search",
    "/tools/filedrops/",
    "/tools/password-generator/saved",
    "/tools/colorlens/saved-palettes",
  ];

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
