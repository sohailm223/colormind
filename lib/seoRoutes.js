
/*
 * Routes that should never appear in the public sitemap.
 */
export const ROBOTS_DISALLOWED_PATHS = [
  "/studio",
  "/api/",
  "/login",
  "/signup",
  "/reset-password",
  "/profile",
  "/search",
  "/tools/filedrops/",
  "/tools/password-generator/saved",
  "/tools/colorlens/saved-palettes",
];

/* Retired routes */
export const RETIRED_SITEMAP_PATHS = [
  "/analysis",
];

const pathMatches = (pathname, blockedPath) => {
  if (blockedPath.endsWith("/")) {
    return pathname.startsWith(blockedPath);
  }

  return (
    pathname === blockedPath ||
    pathname.startsWith(`${blockedPath}/`)
  );
};

export function isSitemapExcludedPath(pathname) {
  return [
    ...ROBOTS_DISALLOWED_PATHS,
    ...RETIRED_SITEMAP_PATHS,
  ].some((blockedPath) => pathMatches(pathname, blockedPath));
}
