export default function sitemap() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.colormind.space";

  const now = new Date();

  const routes = [
    {
      url: `${siteUrl}/`,
      priority: 1.0,
    },

    // Main Live Tools
    {
      url: `${siteUrl}/tools/image-optimizer`,
      priority: 0.9,
    },
    {
      url: `${siteUrl}/tools/image-resizer`,
      priority: 0.9,
    },



    // Coming Soon Tools
    {
      url: `${siteUrl}/tools/text-format-changer`,
      priority: 0.6,
    },
    {
      url: `${siteUrl}/tools/jpg-to-webp`,
      priority: 0.6,
    },
    {
      url: `${siteUrl}/tools/png-to-webp`,
      priority: 0.6,
    },
    {
      url: `${siteUrl}/tools/color-palette`,
      priority: 0.6,
    },
    {
      url: `${siteUrl}/tools/gradient-generator`,
      priority: 0.6,
    },

    // Content pages
    // {
    //   url: `${siteUrl}/blog`,
    //   priority: 0.7,
    // },
    // {
    //   url: `${siteUrl}/insites`,
    //   priority: 0.7,
    // },
  ];

  return routes.map((route) => ({
    url: route.url,
    lastModified: now,
    changefreq: "weekly",
    priority: route.priority,
  }));
}
