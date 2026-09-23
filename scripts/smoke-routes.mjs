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

/* the homepage is the root; /home-v2 permanently redirects to it. */
const mustBe200 = new Set(["/"]);

async function checkRoute(pathname) {
  const url = new URL(pathname, baseUrl);
  const response = await fetch(url, { redirect: "manual" });
  const expected = mustBe200.has(pathname) ? new Set([200]) : okStatuses;
  if (!expected.has(response.status)) {
    throw new Error(`${pathname} returned ${response.status}`);
  }
  return { pathname, status: response.status };
}

const results = [];

for (const route of routes) {
  try {
    results.push(await checkRoute(route));
  } catch (error) {
    console.error(`FAIL ${route}: ${error.message}`);
    process.exitCode = 1;
  }
}

for (const result of results) {
  console.log(`OK   ${result.pathname} ${result.status}`);
}
