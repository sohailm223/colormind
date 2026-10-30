const baseUrl = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";

const routes = [
  "/",
  "/home-v2",
  "/tools",
  "/tools/image-optimizer",
  "/tools/image-resizer",
  "/tools/image-downloader",
  "/tools/filedrops",
  "/tools/password-generator",
  "/tools/password-generator/saved",
  "/tools/color-palette",
  "/tools/palette-studio",
  "/tools/code-diff-checker",
  "/tools/gradient-generator",
  "/tools/colorlens/colours",
  "/tools/colorlens/colours/black",
  "/tools/image-converter/png-to-webp",
  "/tools/categories/image-studio",
  "/about",
  "/contact",
  "/pro-tips",
  "/blog",
  "/login",
  "/signup",
  "/profile",
];

const okStatuses = new Set([200, 301, 302, 307, 308]);
const checked = new Map();

/* the homepage is the root; /home-v2 permanently redirects to it. */
const mustBe200 = new Set(["/"]);

async function checkRetiredAnalysisRoute() {
  const response = await fetch(new URL("/analysis", baseUrl), { redirect: "manual" });
  if (response.status !== 404) {
    throw new Error(`/analysis should be retired with 404; got ${response.status}`);
  }
}

async function checkRoute(pathname) {
  const url = new URL(pathname, baseUrl);
  const response = await fetch(url, { redirect: "manual" });
  const expected = mustBe200.has(pathname) ? new Set([200]) : okStatuses;
  if (!expected.has(response.status)) {
    throw new Error(`${pathname} returned ${response.status}`);
  }
  return { pathname, status: response.status, response };
}

const results = [];

for (const route of routes) {
  try {
    const result = await checkRoute(route);
    results.push(result);
    checked.set(route, result.status);
  } catch (error) {
    console.error(`FAIL ${route}: ${error.message}`);
    process.exitCode = 1;
  }
}

for (const result of results) {
  console.log(`OK   ${result.pathname} ${result.status}`);
}

try {
  await checkRetiredAnalysisRoute();
  console.log("OK   /analysis 404 (retired)");
} catch (error) {
  console.error(`FAIL /analysis: ${error.message}`);
  process.exitCode = 1;
}

/* Crawl every canonical route emitted by the sitemap, then inspect the HTML
   for root-relative links. This catches a page that builds correctly but is
   unreachable, as well as navigation pointing at a missing internal route. */
const sitemapResponse = await fetch(new URL("/sitemap.xml", baseUrl));
if (!sitemapResponse.ok) {
  console.error(`FAIL /sitemap.xml: returned ${sitemapResponse.status}`);
  process.exitCode = 1;
} else {
  const sitemap = await sitemapResponse.text();
  const sitemapPaths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map((match) => {
      try {
        return new URL(match[1]).pathname;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  const discoveredLinks = new Set();

  if (sitemapPaths.some((pathname) => pathname.replace(/\/$/, "") === "/analysis")) {
    console.error("FAIL /analysis is still present in the sitemap");
    process.exitCode = 1;
  }

  for (let index = 0; index < sitemapPaths.length; index += 12) {
    const batch = sitemapPaths.slice(index, index + 12);
    await Promise.all(
      batch.map(async (pathname) => {
        try {
          const result = await checkRoute(pathname);
          checked.set(pathname, result.status);
          if (result.status === 200) {
            const html = await result.response.text();
            for (const match of html.matchAll(/href=["'](\/[^"]*?)["']/g)) {
              const href = match[1];
              if (href.startsWith("//") || href.startsWith("/api/")) continue;
              const linked = new URL(href, baseUrl);
              discoveredLinks.add(`${linked.pathname}${linked.search}`);
            }
          }
        } catch (error) {
          console.error(`FAIL ${pathname}: ${error.message}`);
          process.exitCode = 1;
        }
      }),
    );
  }

  for (const pathname of discoveredLinks) {
    const pathOnly = new URL(pathname, baseUrl).pathname;
    if (checked.has(pathOnly)) continue;
    try {
      const result = await checkRoute(pathname);
      checked.set(pathOnly, result.status);
    } catch (error) {
      console.error(`FAIL linked route ${pathname}: ${error.message}`);
      process.exitCode = 1;
    }
  }

  const linkedPaths = new Set(
    [...discoveredLinks].map((href) => new URL(href, baseUrl).pathname.replace(/\/$/, "") || "/"),
  );
  const orphanedPaths = sitemapPaths.filter((pathname) => {
    const normalized = pathname.replace(/\/$/, "") || "/";
    return normalized !== "/" && !linkedPaths.has(normalized);
  });

  if (orphanedPaths.length) {
    console.error(`FAIL ${orphanedPaths.length} sitemap URLs have no rendered internal link:`);
    orphanedPaths.forEach((pathname) => console.error(`  ${pathname}`));
    process.exitCode = 1;
  }

  console.log(
    `AUDIT ${sitemapPaths.length} sitemap URLs, ${discoveredLinks.size} rendered internal links, ${checked.size} unique routes, ${orphanedPaths.length} orphaned`,
  );
}
