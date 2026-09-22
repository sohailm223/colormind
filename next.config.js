const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @type {import('next').NextConfig} */
const createNextConfig = (phase) => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  eslint: {
    ignoreDuringBuilds: true,
  },
  /*
   * The front page is the Second Edition cover at /home-v2, so the root URL is
   * a permanent (308) redirect — that is what tells search engines to move the
   * front-page signals to the new URL. The old composition is retired; its
   * components stay in the repo but render nowhere.
   *
   * `/home-v2` is the canonical homepage: indexable, self-canonical, and first
   * in the sitemap. Reverting this move is a one-line change here.
   */
  async redirects() {
    return [
      {
        source: "/",
        destination: "/home-v2",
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
