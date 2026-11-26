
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
        source: "/tools/colorlens/image-picker",
        destination: "https://pixholm.com/tools/image-color-picker",
        permanent: true,
      },
      {
        source: "/tools/colorlens/palette-extractor",
        destination: "https://pixholm.com/tools/image-palette-extractor",
        permanent: true,
      },
      {
        source: "/tools/colorlens/contrast-checker",
        destination: "https://pixholm.com/tools/color-contrast-checker",
        permanent: true,
      },
      {
        source: "/tools/palette-studio",
        destination: "https://pixholm.com/tools/color-palette-generator",
        permanent: true,
      },
      {
        source: "/tools/color-palette",
        destination: "https://pixholm.com/tools/color-palette-library",
        permanent: true,
      },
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
