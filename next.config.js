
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
