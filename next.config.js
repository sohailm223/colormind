const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @type {import('next').NextConfig} */
const createNextConfig = (phase) => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  /* Clean lint is enforced in CI and on build; the tree is at 0 errors. */
  eslint: {
    ignoreDuringBuilds: false,
  },
  /*
   * The Second Edition cover is the front page and lives at the root, so the
   * URL people see is colormind.space. `/home-v2` was that page's original
   * address and now permanently (308) redirects here, which hands its signals
   * to the root. Reverting this move is a one-line change.
   */
  async redirects() {
    return [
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
