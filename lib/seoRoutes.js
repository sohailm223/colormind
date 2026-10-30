/*
 * Routes that should never appear in the public sitemap. Keep this list in
 * step with robots.txt so private, utility-only and retired pages cannot be
 * advertised as indexable URLs by accident.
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

/* The old analysis dashboard has been removed from the app. Leave it out of
   the sitemap if a future route source accidentally reintroduces the URL. */
export const RETIRED_SITEMAP_PATHS = ["/analysis"];

const pathMatches = (pathname, blockedPath) => {
  if (blockedPath.endsWith("/")) return pathname.startsWith(blockedPath);
  return pathname === blockedPath || pathname.startsWith(`${blockedPath}/`);
};

export function isSitemapExcludedPath(pathname) {
  return [...ROBOTS_DISALLOWED_PATHS, ...RETIRED_SITEMAP_PATHS].some((blockedPath) =>
    pathMatches(pathname, blockedPath),
  );
}
