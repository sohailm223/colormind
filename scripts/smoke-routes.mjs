const baseUrl = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";

const routes = [
  "/",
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
  "/pro-tips",
  "/blog",
  "/login",
  "/signup",
  "/profile",
];

const okStatuses = new Set([200, 301, 302, 307, 308]);

async function checkRoute(pathname) {
  const url = new URL(pathname, baseUrl);
  const response = await fetch(url, { redirect: "manual" });
  if (!okStatuses.has(response.status)) {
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
