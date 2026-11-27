
const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @type {import('next').NextConfig} */
const createNextConfig = (phase) => ({
  // Separate development and production build directories
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",

  experimental: {
    agentUpgrade: "security",
  },

  // SEO-friendly URL configuration
  trailingSlash: false,

  // Security and response headers
  poweredByHeader: false,

  async redirects() {
    return [
      {
        source: "/tools/colorlens",
        destination: "https://pixholm.com/color/color-name-finder",
        statusCode: 301,
      },
      {
        source: "/tools/colorlens/picker",
        destination: "https://pixholm.com/color/color-picker",
        statusCode: 301,
      },
      {
        source: "/tools/colorlens/discover",
        destination: "https://pixholm.com/color/color-name-finder?view=discover",
        statusCode: 301,
      },
      {
        source: "/tools/colorlens/image-picker",
        destination: "https://pixholm.com/color/image-color-picker",
        statusCode: 301,
      },
      {
        source: "/tools/colorlens/palette-extractor",
        destination: "https://pixholm.com/color/image-palette-extractor",
        statusCode: 301,
      },
      {
        source: "/tools/colorlens/contrast-checker",
        destination: "https://pixholm.com/color/color-contrast-checker",
        statusCode: 301,
      },
      {
        source: "/tools/palette-studio",
        destination: "https://pixholm.com/color/color-palette-generator",
        statusCode: 301,
      },
      {
        source: "/tools/color-palette",
        destination: "https://pixholm.com/color/color-palette-library",
        statusCode: 301,
      },
      ...[
        ["/tools/image-color-picker", "/color/image-color-picker"],
        ["/tools/image-palette-extractor", "/color/image-palette-extractor"],
        ["/tools/color-contrast-checker", "/color/color-contrast-checker"],
        ["/tools/color-palette-generator", "/color/color-palette-generator"],
        ["/tools/color-palette-library", "/color/color-palette-library"],
        ["/tools/colorlens/colours", "/color/colors"],
        ["/tools/colorlens/colours/:slug", "/color/colors/:slug"],
        ["/tools/colorlens/saved-palettes", "/color/saved-palettes"],
      ].map(([source, destination]) => ({
        source,
        destination: `https://pixholm.com${destination}`,
        statusCode: 301,
      })),
      // www.pixholm.com -> pixholm.com
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.pixholm.com",
          },
        ],
        destination: "https://pixholm.com/:path*",
        permanent: true,
      },

      // Old homepage URL -> new homepage
      {
        source: "/home-v2",
        destination: "/",
        permanent: true,
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "img.clerk.com",
      },
    ],
  },
});

module.exports = createNextConfig;
