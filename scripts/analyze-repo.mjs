#!/usr/bin/env node
/**
 * ColorMind repository analyzer.
 *
 * Walks the source tree, derives objective metrics (import graph, dead modules,
 * dependency usage, API-route guard coverage, env-var drift, ...), merges them
 * with the curated findings below and writes data/analysis/repo-analysis.json.
 *
 * The static report page at /analysis renders that JSON.
 *
 * Usage: node scripts/analyze-repo.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const OUT_FILE = path.join(ROOT, "data", "analysis", "repo-analysis.json");

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".next-dev",
  "out",
  "dist",
  "build",
  "coverage",
  ".filedrops-storage",
  ".analysis",
]);

const CODE_EXT = new Set([".js", ".jsx", ".mjs"]);
const SOURCE_DIRS = ["app", "components", "lib", "data", "sanity", "hooks", "scripts"];
const ROOT_CONFIG_FILES = [
  "middleware.js",
  "next.config.js",
  "sanity.config.js",
  "sanity.cli.js",
  "tailwind.config.js",
  "postcss.config.mjs",
  ".eslintrc.json",
];

const ENTRY_BASENAMES = new Set([
  "page",
  "layout",
  "route",
  "template",
  "default",
  "error",
  "global-error",
  "loading",
  "not-found",
  "sitemap",
  "robots",
  "manifest",
  "middleware",
  "next.config",
  "sanity.config",
  "sanity.cli",
]);

const rl = (p) => {
  try {
    return fs.readFileSync(p, "utf8");
  } catch {
    return "";
  }
};

const walk = (dir, acc = []) => {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".") && entry.name !== ".env.example") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, acc);
    } else if (CODE_EXT.has(path.extname(entry.name))) {
      acc.push(full);
    }
  }
  return acc;
};

const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const countLines = (text) => (text ? text.split("\n").length : 0);

/* ------------------------------------------------------------------ */
/* 1. File inventory                                                   */
/* ------------------------------------------------------------------ */

const trackedFiles = (() => {
  try {
    const out = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" });
    return out.split("\0").filter(Boolean);
  } catch {
    return null;
  }
})();

const allFiles = (
  trackedFiles
    ? trackedFiles.filter((p) => CODE_EXT.has(path.extname(p)) && !p.startsWith("node_modules"))
    : SOURCE_DIRS.flatMap((dir) => walk(path.join(ROOT, dir))).map(rel)
)
  .filter((p) => !p.includes("node_modules") && !p.startsWith(".next"))
  .concat(ROOT_CONFIG_FILES.filter((p) => fs.existsSync(path.join(ROOT, p))))
  .filter((p, i, arr) => arr.indexOf(p) === i)
  .map((p) => path.join(ROOT, p));

const files = allFiles.map((abs) => {
  const source = rl(abs);
  const r = rel(abs);
  return {
    path: r,
    abs,
    lines: countLines(source),
    bytes: Buffer.byteLength(source),
    source,
    dir: r.includes("/") ? r.split("/")[0] : "(root)",
    isClient: /^\s*["']use client["']/m.test(source),
  };
});

const fileByPath = new Map(files.map((f) => [f.path, f]));

/* ------------------------------------------------------------------ */
/* 2. Import graph -> reachability                                     */
/* ------------------------------------------------------------------ */

const IMPORT_RE = /(?:^|\n)\s*(?:import|export)[\s\S]{0,400}?from\s+["']([^"']+)["']/g;
const REQUIRE_RE = /require\(\s*["']([^"']+)["']\s*\)/g;
const DYNAMIC_IMPORT_RE = /import\(\s*["']([^"']+)["']\s*\)/g;
/* Side-effect imports (`import "pkg"`) matter for CSS-only packages such as
   @fontsource, which are otherwise reported as unused dependencies. */
const SIDE_EFFECT_IMPORT_RE = /(?:^|\n)\s*import\s+["']([^"']+)["']/g;

const resolveLocal = (spec, fromPath) => {
  if (spec.startsWith(".")) {
    const base = path.posix.dirname(fromPath);
    const candidate = path.posix.normalize(path.posix.join(base, spec));
    return tryExtensions(candidate);
  }
  if (spec.startsWith("@/")) return tryExtensions(spec.slice(2));
  return null;
};

const tryExtensions = (candidate) => {
  const attempts = [
    candidate,
    `${candidate}.js`,
    `${candidate}.jsx`,
    `${candidate}.mjs`,
    `${candidate}/index.js`,
    `${candidate}/index.jsx`,
  ];
  return attempts.find((a) => fileByPath.has(a)) || null;
};

const importedBy = new Map();
const importsOf = new Map();
const bareImports = new Map();

for (const file of files) {
  const specs = new Set();
  for (const re of [IMPORT_RE, REQUIRE_RE, DYNAMIC_IMPORT_RE, SIDE_EFFECT_IMPORT_RE]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(file.source))) specs.add(m[1]);
  }
  const local = [];
  for (const spec of specs) {
    const resolved = resolveLocal(spec, file.path);
    if (resolved) {
      local.push(resolved);
      if (!importedBy.has(resolved)) importedBy.set(resolved, new Set());
      importedBy.get(resolved).add(file.path);
    } else if (!spec.startsWith(".") && !spec.startsWith("@/") && !spec.startsWith("node:")) {
      bone: {
        const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        /* Project stylesheets are not dependencies; package stylesheets are
           how CSS-only packages (e.g. @fontsource) get imported. */
        if (spec.startsWith("next/")) break bone;
        if (spec.endsWith(".css") && spec.startsWith(".")) break bone;
        bareImports.set(pkg, (bareImports.get(pkg) || 0) + 1);
      }
    }
  }
  importsOf.set(file.path, local);
}

const isEntryPoint = (p) => {
  if (!p.includes("/")) return true; // root-level configs are wired up by the framework
  if (p === "middleware.js" || p === "next.config.js" || p === "sanity.config.js" || p === "sanity.cli.js") return true;
  if (p.startsWith("scripts/")) return true;
  if (p.startsWith("app/workers/")) return true;
  const base = path.posix.basename(p).replace(/\.(jsx?|mjs)$/, "");
  return ENTRY_BASENAMES.has(base) && p.startsWith("app/");
};

const unreachable = files
  .filter((f) => !isEntryPoint(f.path) && !importedBy.has(f.path))
  .map((f) => ({ path: f.path, lines: f.lines, dir: f.dir }))
  .sort((a, b) => b.lines - a.lines);

/* ------------------------------------------------------------------ */
/* 3. Dependency audit                                                 */
/* ------------------------------------------------------------------ */

const pkgJson = JSON.parse(rl(path.join(ROOT, "package.json")) || "{}");
const declaredDeps = Object.keys(pkgJson.dependencies || {});
const declaredDev = Object.keys(pkgJson.devDependencies || {});

// Framework / tooling packages that are wired up by convention (next.config.js,
// .eslintrc.json, PostCSS/Tailwind pipelines) instead of by `import`.
const FRAMEWORK_CONVENTION_DEPS = new Set([
  "next",
  "react",
  "react-dom",
  "tailwindcss",
  "postcss",
  "autoprefixer",
  "eslint",
  "eslint-config-next",
]);

const dirSize = (p) => {
  let total = 0;
  const stack = [p];
  while (stack.length) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const full = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(full);
      else {
        try {
          total += fs.statSync(full).size;
        } catch {
          /* ignore */
        }
      }
    }
  }
  return total;
};

const kB = (n) => Math.round(n / 1024);

const dependencies = [...declaredDeps, ...declaredDev].map((name) => {
  const used = bareImports.get(name) || 0;
  // sub-path usage (e.g. "lucide/dist", "sanity/desk")
  const subPathUsed = [...bareImports.keys()].some((k) => k === name);
  const nmPath = path.join(ROOT, "node_modules", ...name.split("/"));
  const installed = fs.existsSync(nmPath);
  const weightKb = installed ? kB(dirSize(nmPath)) : 0;
  // frameworks/tooling that are consumed by config conventions rather than `import`
  const implicit = FRAMEWORK_CONVENTION_DEPS.has(name);
  return {
    name,
    kind: declaredDev.includes(name) && !declaredDeps.includes(name) ? "dev" : "runtime",
    importedIn: used,
    weightKb,
    installed,
    unused: used === 0 && !implicit,
    implicit,
  };
});

const unusedDeps = dependencies
  .filter((d) => d.unused)
  .sort((a, b) => b.weightKb - a.weightKb);

/* ------------------------------------------------------------------ */
/* 4. API route inventory                                              */
/* ------------------------------------------------------------------ */

const apiRoutes = files
  .filter((f) => f.path.startsWith("app/api/") && f.path.endsWith("route.js"))
  .map((f) => {
    const s = f.source;
    const methods = ["GET", "POST", "PUT", "PATCH", "DELETE"].filter((m) =>
      new RegExp(`export\\s+async\\s+function\\s+${m}\\b|export\\s+function\\s+${m}\\b`).test(s),
    );
    return {
      path: f.path,
      route: `/${f.path.replace(/^app\//, "").replace(/\/route\.js$/, "")}`,
      lines: f.lines,
      methods,
      forceDynamic: /export const dynamic = "force-dynamic"/.test(s),
      nodeRuntime: /export const runtime = "nodejs"/.test(s),
      authGuard: /requireVaultUser\(|auth\(\)|clerkMiddleware/.test(s),
      zodLikeValidation: /validatePayload|normalizeHex|normalizeUrl|sanitizeText|clampExpiryDays/.test(s),
      rateLimit: /rateLimit|ratelimit|upstash|throttle/i.test(s),
      filesystem: /from "node:fs/.test(s),
      sharp: /import\("sharp"\)/.test(s),
      formData: /request\.formData\(\)|req\.formData\(\)/.test(s),
      outboundFetch: /await fetch\(/.test(s),
      sizeGuard: /MAX_BYTES|MAX_FILE_SIZE|MAX_HTML_BYTES|MAX_ASSET_BYTES|content-length/i.test(s),
    };
  })
  .sort((a, b) => a.route.localeCompare(b.route));

/* ------------------------------------------------------------------ */
/* 5. Duplication, hygiene, env drift                                  */
/* ------------------------------------------------------------------ */

const HELPER_NAMES = [
  "sanitizeText",
  "normalizeHex",
  "normalizeUrl",
  "errorResponse",
  "requireVaultStorage",
  "requirePaletteStorage",
  "requireColorStorage",
  "isPrivateIp",
  "assertPublicHttpUrl",
  "readBundle",
  "getOwnerToken",
  "readLimitedText",
];

const duplicatedHelpers = HELPER_NAMES.map((name) => {
  const matches = files
    .filter((f) => new RegExp(`(function\\s+${name}\\b|const\\s+${name}\\s*=)`).test(f.source))
    .map((f) => f.path);
  return { name, copies: matches.length, files: matches };
})
  .filter((h) => h.copies > 1)
  .sort((a, b) => b.copies - a.copies);

const envInCode = new Set();
for (const f of files) {
  const re = /process\.env\.([A-Z0-9_]+)/g;
  let m;
  while ((m = re.exec(f.source))) envInCode.add(m[1]);
}
const envExample = new Set(
  rl(path.join(ROOT, ".env.example"))
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => l.split("=")[0]),
);

const envDocsDrift = {
  usedButUndocumented: [...envInCode].filter((k) => !envExample.has(k)).sort(),
  documentedButUnused: [...envExample].filter((k) => !envInCode.has(k)).sort(),
};

const countMatches = (re) => files.reduce((acc, f) => acc + (f.source.match(re) || []).length, 0);

const hygiene = {
  eslintDisableComments: countMatches(/eslint-disable/g),
  consoleLogs: countMatches(/console\.log\(/g),
  todos: countMatches(/\b(TODO|FIXME|HACK)\b/g),
  rawImgTags: countMatches(/<img\s/g),
  nextImageImports: countMatches(/from "next\/image"/g),
  dangerousHtml: countMatches(/dangerouslySetInnerHTML/g),
  useClientFiles: files.filter((f) => f.isClient).length,
  totalFiles: files.length,
  evalUsage: countMatches(/\beval\(|new Function\(/g),
};

const boundaryFiles = files
  .filter((f) => /\/(error|global-error|loading|not-found)\.(jsx?|js)$/.test(`/${f.path}`))
  .map((f) => f.path);

const pageFiles = files.filter((f) => /^app\/.*page\.(jsx?|js)$/.test(f.path));
const pagesWithCanonical = pageFiles.filter((f) => /alternates\s*:/.test(f.source)).length;

const areaStats = SOURCE_DIRS.map((dir) => {
  const scoped = files.filter((f) => f.dir === dir);
  return {
    area: dir,
    files: scoped.length,
    lines: scoped.reduce((a, f) => a + f.lines, 0),
    client: scoped.filter((f) => f.isClient).length,
  };
}).filter((a) => a.files > 0);

const largestFiles = [...files]
  .sort((a, b) => b.lines - a.lines)
  .slice(0, 20)
  .map((f) => ({ path: f.path, lines: f.lines, client: f.isClient }));

/* ------------------------------------------------------------------ */
/* 6. Curated findings                                                 */
/* ------------------------------------------------------------------ */

const findings = [
  {
    id: "filedrops-local-disk",
    title: "FileDrops stores uploads on the local filesystem (no durable storage)",
    severity: "critical",
    category: "Architecture",
    area: "FileDrops",
    effort: "L",
    impact: "Uploaded files vanish on redeploy, multi-instance traffic breaks, and the 5 GB promise is untestable.",
    evidence: [
      "lib/filedropsStorage.js:10 — on Vercel it falls back to `path.join(os.tmpdir(), '.filedrops-storage')`",
      "app/api/filedrops/upload/route.js:15 — `MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024`",
      "lib/filedropsSanity.js:1 — a Sanity-backed drop mirror exists but is imported by nothing",
    ],
    fix: "Move blobs to object storage (the Cloudflare R2 variables in .env.example are documented but never read in code) and keep only metadata (bundle.json) locally/Sanity. Until then cap `MAX_FILE_SIZE` at something a single request can actually buffer.",
  },
  {
    id: "filedrops-owner-header",
    title: "FileDrop ownership is claimable from a client-supplied header",
    severity: "high",
    category: "Security",
    area: "FileDrops",
    effort: "S",
    impact: "Anyone who learns or guesses an owner token can list, search and delete that owner's drops.",
    evidence: [
      "app/api/filedrops/owner/search/route.js:13 — `cookies.get('filedrops_owner')?.value || headers.get('x-filedrops-owner')`",
      "app/api/filedrops/owner/delete/route.js:13 — same fallback, delete then checks `bundle.ownerToken !== ownerToken`",
      "app/api/filedrops/owner/stats/route.js:13 — same fallback",
    ],
    fix: "Treat the owner token as a secret: keep it cookie-only (httpOnly, as upload already sets) or move ownership onto the signed-in Clerk user id. Drop the header path once the client stops depending on it.",
  },
  {
    id: "upload-buffer-in-memory",
    title: "Whole-file `arrayBuffer()` buffering on every image endpoint",
    severity: "high",
    category: "Performance",
    area: "API",
    effort: "M",
    impact: "A handful of concurrent large uploads is enough to OOM the Node process — a cheap DoS on the optimizer/converter routes.",
    evidence: [
      "app/api/filedrops/upload/route.js:128 — `Buffer.from(await f.arrayBuffer())` per file (limit 5 GB)",
      "app/api/optimize-sharp/route.js:102 — `const inputArrayBuffer = await file.arrayBuffer()`",
      "app/api/image-converter/route.js:115 — same pattern",
      "app/api/image-from-url/route.js:163 — buffer after `MAX_BYTES` check (10 MB, this one is bounded)",
    ],
    fix: "Stream uploads to disk/temp storage (`request.body` reader or formidable — the comments in upload/route.js already describe the intent) and pass a file path to sharp instead of a Buffer.",
  },
  {
    id: "no-rate-limiting",
    title: "No rate limiting or abuse throttling on any public API route",
    severity: "high",
    category: "Security",
    area: "API",
    effort: "M",
    impact: "Image conversion, remote URL scraping and ZIP generation are CPU/bandwidth heavy and completely unthrottled.",
    evidence: [
      "grep for `rateLimit|upstash|throttle` across app/ and lib/ returns zero source matches",
      "app/api/image-downloader/route.js:12 — `MAX_IMAGES = 120`, accepts any public URL and fetches up to 120 images per request",
      "app/api/image-from-url/route.js:9 — server-side fetch of attacker-supplied URLs (10 MB cap)",
    ],
    fix: "Add a token-bucket limiter keyed by IP + Clerk user (Upstash Redis, or an in-memory LRU for single-instance deploys) in middleware.js so every `/api/*` route is covered by default.",
  },
  {
    id: "sharp-limit-input-pixels",
    title: "`limitInputPixels: false` disables sharp's decompression-bomb guard",
    severity: "high",
    category: "Security",
    area: "Image tools",
    effort: "S",
    impact: "A 2 KB crafted image can expand to tens of gigapixels and hang or OOM the worker.",
    evidence: [
      "app/api/image-converter/route.js:116 — `sharp(inputBuffer, { animated: true, limitInputPixels: false })`",
      "app/api/image-converter/route.js:134 — the same flag again on the real pipeline",
    ],
    fix: "Delete the flag (sharp's default 268 MP ceiling is generous) or set an explicit budget such as `limitInputPixels: 100_000_000` and return 413 when exceeded.",
  },
  {
    id: "next-cve",
    title: "Next.js 14.2.33 carries unpatched critical advisories",
    severity: "high",
    category: "Dependencies",
    area: "Framework",
    effort: "L",
    impact: "The audit set includes DoS with Server Components, SSRF in WebSocket upgrades (8.6) and an RCE on Windows-hosted servers (9.0).",
    evidence: [
      "package.json:39 — `\"next\": \"14.2.33\"`",
      "`npm audit` (2026-09-22): 59 advisories total — 4 critical, 30 high, 22 moderate",
      "Advisories: GHSA-p293-qw3h-jr36 (RCE, CVSS 9.0), GHSA-c4j6-fc7j-m34r (SSRF, CVSS 8.6), GHSA-mwv6-3258-q52c (DoS, CVSS 7.5)",
    ],
    fix: "Upgrade to the newest patched Next.js line (audit suggests 16.3.5, a semver-major step) behind the existing `smoke:routes` script, and re-run `npm audit` in CI.",
  },
  {
    id: "image-optimizer-duplicate",
    title: "Two 1.8 k-line image optimizers, one of them dead",
    severity: "medium",
    category: "Maintainability",
    area: "Image tools",
    effort: "M",
    impact: "~3 800 lines of near-duplicate canvas/worker logic drift apart; bug fixes must be applied twice or silently miss the live copy.",
    evidence: [
      "components/ImageOptimizerNew.jsx — 2 039 lines (live, rendered by app/tools/image-optimizer/page.jsx:1)",
      "components/ImageOptimizer.jsx — 1 804 lines, imported by nothing",
      "both call `createWorkerPool` from lib/workerPool.js and POST to /api/optimize-sharp",
    ],
    fix: "Delete components/ImageOptimizer.jsx (verify the worker-pool options you still want are ported) and keep a single optimizer entry point.",
  },
  {
    id: "api-duplication",
    title: "Request-validation helpers copy-pasted across every API route",
    severity: "medium",
    category: "Maintainability",
    area: "API",
    effort: "M",
    impact: "10 helper implementations across 7 route files; a validation fix lands in one copy and the others keep the old behaviour.",
    evidence: [
      "sanitizeText — 5 copies (color-palettes/saved ×2, colors/saved, vault/passwords ×2)",
      "errorResponse — 7 copies, each with its own 401/500 message strings",
      "normalizeHex / normalizeUrl — 3 + 4 copies",
      "requireVaultStorage / requirePaletteStorage / requireColorStorage — 7 copies of the same 'not configured' guard",
    ],
    fix: "Extract lib/api/validation.js + lib/api/errors.js (single `jsonError(error)` helper) and reduce each route to its domain logic.",
  },
  {
    id: "dead-code",
    title: "Dead modules and orphaned components",
    severity: "medium",
    category: "Maintainability",
    area: "Repo",
    effort: "M",
    impact: "Roughly 5 000 lines of unreferenced code: readers cannot tell which of the duplicate paths is live.",
    evidence: [
      "data/color.js — 948 lines, imported by nothing",
      "lib/filedropsSanity.js (88 lines) and lib/presets.js (28 lines) — zero importers",
      "data/menu.js (62), data/megaMenuConfig.js (127) — zero importers",
      "orphan components: BgGlow, BulkImageUploader, CsvProductImporter, HomeFileDropPromo, HomeImpactNumbers, HomeToolRails, MainBanner, PageTransition, WooUploader, tools/ToolPageHeader, tools/ToolsShowcaseSlider, header/NewHeader, analytics/NewsletterSubscribeForm, ui/{animated-grid-pattern,dropdown-menu,navigation-menu,rainbow-button}",
    ],
    fix: "Delete after a `git grep` confirmation (the analyzer's reachability pass is reproduced by `npm run analyze:repo`). Anything kept 'for later' should move to a branch.",
  },
  {
    id: "woo-uploader-broken",
    title: "WooUploader posts to an API route that does not exist",
    severity: "medium",
    category: "Correctness",
    area: "Tools",
    effort: "S",
    impact: "The component (and its woocommerce dependency) is dead today, but if it is ever re-mounted it silently 404s.",
    evidence: [
      "components/WooUploader.jsx:28 — `fetch('/api/upload-to-woocommerce')`",
      "no route.js under app/api matches that path (22 routes enumerated)",
    ],
    fix: "Delete the component, or add the missing route handler and an integration test before reviving it.",
  },
  {
    id: "unused-deps",
    title: "Unused production dependencies inflate installs and supply-chain surface",
    severity: "medium",
    category: "Dependencies",
    area: "Repo",
    effort: "S",
    impact: "~255 MB of node_modules and 59 audit advisories, most of it for packages nothing imports.",
    evidence: [
      "googleapis ^166.0.0 — 193 MB, zero imports",
      "lucide ^0.546.0 — 27 MB, only lucide-react is used",
      "openai ^6.6.0 — 12 MB, zero imports",
      "@portabletext/react ^6.0.3 — 11 MB, zero imports (the blog renders `htmlContent` HTML instead)",
      "xlsx, styled-components, @woocommerce/woocommerce-rest-api, formidable, ogl, shadcn — zero imports",
    ],
    fix: "Prune package.json, then re-run the analyzer; `sharp` and `@sanity/vision` look unused but are not (dynamic `import('sharp')` in two routes, visionTool in sanity.config.js) — keep both.",
  },
  {
    id: "no-error-boundaries",
    title: "No error, loading or not-found boundaries anywhere",
    severity: "medium",
    category: "Reliability",
    area: "App",
    effort: "S",
    impact: "Any render-time throw in a tool page surfaces Next's default crash screen; slow Sanity-backed pages give no loading feedback; bad URLs get the unstyled default 404.",
    evidence: [
      "Zero `error.jsx / global-error.jsx / loading.jsx / not-found.jsx` files found under app/",
      "38 page files, 22 route handlers — a single root `global-error.jsx` would cover the crash case",
    ],
    fix: "Add app/global-error.jsx, app/not-found.jsx and a shared tools/loading.jsx; wrap the heavy client tools (optimizer, resizer, converter) in an error boundary so one bad file cannot take a page down.",
  },
  {
    id: "no-tests-no-ci",
    title: "No CI, no test runner, no lint gate",
    severity: "medium",
    category: "Process",
    area: "Repo",
    effort: "M",
    impact: "Regressions ship unseen: the only automated check is a manual 16-route smoke script, and lint is explicitly disabled during builds.",
    evidence: [
      "next.config.js:7 — `eslint: { ignoreDuringBuilds: true }`",
      "No .github/ directory, so `npm run smoke:routes` never runs automatically",
      "No jest/vitest/playwright config or test dependency (only a transitive @playwright/test entry in package-lock.json)",
    ],
    fix: "Add a GitHub Actions workflow running `npm run lint` + `npm run build` + `npm run smoke:routes`, and stand up Vitest for the pure helpers (vault crypto, normalizeHex, receive codes) which are cheap to test.",
  },
  {
    id: "canonical-inherited",
    title: "10 pages inherit the root canonical of `/`",
    severity: "medium",
    category: "SEO",
    area: "App",
    effort: "S",
    impact: "Google is told those tool pages are duplicates of the homepage, which suppresses or misattributes their rankings.",
    evidence: [
      "app/layout.js:207 — root metadata sets `alternates: { canonical: \"/\" }`",
      "28 of 38 page files declare their own `alternates`; the remaining 10 (tools/code-diff-checker, tools/color-palette, tools/colorlens, tools/filedrops, tools/image-downloader, tools/image-optimizer, tools/image-resizer, tools/palette-studio, tools/password-generator, studio) do not",
    ],
    fix: "Move the canonical out of the root layout and set it per page (or derive it from a shared `buildMetadata({ path })` helper).",
  },
  {
    id: "env-drift",
    title: "Environment variables drift between code and .env.example",
    severity: "low",
    category: "Process",
    area: "Config",
    effort: "S",
    impact: "New environments are mis-set: documented R2 credentials do nothing, and required tuning knobs are undiscoverable.",
    evidence: [
      "Documented but never read: CLOUDFLARE_R2_ACCOUNT_ID / ACCESS_KEY_ID / SECRET_ACCESS_KEY / BUCKET / PUBLIC_BASE_URL",
      "Read but undocumented: FILEDROPS_STORAGE_DIR, SANITY_FETCH_TIMEOUT_MS, SMOKE_BASE_URL, plus the SANITY_WRITE_TOKEN / SANITY_API_TOKEN / SANITY_AUTH_TOKEN aliases",
    ],
    fix: "Generate the env reference from `process.env` usage (this analyzer already lists it) and delete the R2 block until object storage lands.",
  },
  {
    id: "cms-html-injection",
    title: "CMS HTML rendered with dangerouslySetInnerHTML",
    severity: "low",
    category: "Security",
    area: "Blog",
    effort: "M",
    impact: "Trusted-editor-only today, but any editor-role compromise turns into stored XSS across blog pages.",
    evidence: [
      "app/blog/[slug]/page.jsx:168 — `<div className=\"article-html\" dangerouslySetInnerHTML={{ __html: block.html }} />`",
      "sanity/schemaTypes/post.js:304 — the `htmlContent` object field storing raw HTML",
    ],
    fix: "Sanitize at render time (isomorphic-dompurify) or validate on write inside Sanity; the remaining dangerouslySetInnerHTML usages are JSON-LD and are safe.",
  },
  {
    id: "home-payload",
    title: "Homepage ships a 326 KB HTML document with heavy client chrome",
    severity: "low",
    category: "Performance",
    area: "Home",
    effort: "M",
    impact: "35.9 KB gzipped markup plus 271 divs before hydration; the hero, tool rails and coverflow all pull framer-motion/swiper into the client graph.",
    evidence: [
      "Measured this session: GET / -> 325 794 bytes (35 859 gzipped), 271 <div> nodes",
      "components/HomeAnimatedHero.jsx:5 — framer-motion in the hero",
      "components/ui/cursor.jsx — 1 075 lines, mounted site-wide by the root layout",
    ],
    fix: "Push the animated hero/rails behind next/dynamic with ssr:false, slim or lazily mount the custom cursor, and confirm with the Next.js bundle analyzer.",
  },
  {
    id: "grep-unused-components",
    title: "Image-optimizer sub-components are orphaned",
    severity: "low",
    category: "Maintainability",
    area: "Image tools",
    effort: "S",
    impact: "Four helper components that look load-bearing but never render.",
    evidence: [
      "app/tools/image-optimizer/{OptimizationSummary,StorageSavingsChart,ToolDocumentation}.jsx — not imported by page.jsx or ImageOptimizerNew.jsx",
      "app/tools/image-resizer/{ImageResizerInfo,PresetTabsCarousel}.jsx — not imported by the resizer page",
      "PresetTabsCarousel is the only swiper carousel in the resizer and swiper carries a critical advisory",
    ],
    fix: "Either wire them into the pages they were written for or delete them; removing PresetTabsCarousel also removes the last swiper usage in that tool.",
  },
  {
    id: "route-duplication-filedrops",
    title: "FileDrop bundle reads are repeated in five route handlers",
    severity: "low",
    category: "Maintainability",
    area: "FileDrops",
    effort: "S",
    impact: "Each copy re-implements read/parse/expiry-check, so an expiry-policy change has five edit sites.",
    evidence: [
      "readBundle() defined in download/[token], metadata/[token], filedropsSanity and open-coded in owner/search, owner/delete, regenerate-code",
      "expiry semantics differ: download deletes the bundle on expiry (410), metadata does the same, owner/search silently skips",
    ],
    fix: "Centralise in lib/filedrops/store.js: readBundle, isExpired, deleteBundle, getOwnerToken — then all routes share one policy.",
  },
  {
    id: "vault-key-derivation",
    title: "Vault key derivation falls back to a single unsalted SHA-256",
    severity: "low",
    category: "Security",
    area: "Vault",
    effort: "S",
    impact: "AES-256-GCM usage itself is correct, but a short human-chosen PASSWORD_VAULT_SECRET becomes a fast-to-brute-force key, and there is no key versioning for rotation.",
    evidence: [
      "lib/vault/crypto.js:22 — `crypto.createHash('sha256').update(secret).digest()` fallback",
      "lib/vault/crypto.js:11 — accepts 64-char hex, 32-byte base64, or anything else",
      "no `keyVersion` field on stored items, so rotating the secret orphans every encrypted password",
    ],
    fix: "Require the 64-hex/32-byte-base64 form (fail fast otherwise), record a key version per item, and document a re-encrypt-on-read migration path.",
  },
];

/* ------------------------------------------------------------------ */
/* 7. Report assembly                                                  */
/* ------------------------------------------------------------------ */

const SEVERITY_WEIGHT = { critical: 12, high: 7, medium: 3, low: 1 };

const totals = {
  files: files.length,
  lines: files.reduce((a, f) => a + f.lines, 0),
  pages: pageFiles.length,
  apiRoutes: apiRoutes.length,
  clientComponents: hygiene.useClientFiles,
  unreachableFiles: unreachable.length,
  unreachableLines: unreachable.reduce((a, f) => a + f.lines, 0),
  unusedDeps: unusedDeps.length,
  unusedDepWeightKb: unusedDeps.reduce((a, d) => a + d.weightKb, 0),
  duplicatedHelperCopies: duplicatedHelpers.reduce((a, h) => a + h.copies, 0),
  boundaries: boundaryFiles.length,
  pagesWithCanonical,
  rawImgTags: hygiene.rawImgTags,
  nextImageImports: hygiene.nextImageImports,
};

const penalty = findings.reduce((a, f) => a + SEVERITY_WEIGHT[f.severity], 0);
const healthScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));

const severityCounts = findings.reduce((acc, f) => ({ ...acc, [f.severity]: (acc[f.severity] || 0) + 1 }), {});

// Facts confirmed by actually running the project in this checkout.
const verification = [
  {
    label: "Dependency install",
    command: "npm install --no-audit --no-fund",
    status: "pass",
    detail: "1 678 packages installed in 33 s against package-lock.json (10 deprecation warnings, incl. @sanity/next-loader).",
  },
  {
    label: "Dev server",
    command: "npm run dev",
    status: "pass",
    detail: "Serves 0.0.0.0:3000; GET / -> 200 in 13.9 s cold, 325 794-byte document (35 859 gzipped).",
  },
  {
    label: "Production build",
    command: "npm run build",
    status: "blocked",
    detail:
      "Fails in this sandbox: `next/font` cannot reach fonts.googleapis.com to fetch Courier Prime / Inter Tight (ECONNRESET). Build-time network access to Google Fonts is therefore a hard dependency of every deploy.",
  },
  {
    label: "Smoke routes",
    command: "npm run smoke:routes",
    status: "manual",
    detail: "16 routes checked by hand; never wired into CI.",
  },
  {
    label: "Dependency audit",
    command: "npm audit --json",
    status: "fail",
    detail: "59 advisories: 4 critical (next, swiper, tar, decompress), 30 high, 22 moderate, 3 low.",
  },
];

const report = {
  generatedAt: new Date().toISOString(),
  verification,
  repo: {
    name: pkgJson.name || "colormind",
    version: pkgJson.version || "0.0.0",
    framework: `Next.js ${(pkgJson.dependencies || {}).next || "?"}`,
    react: (pkgJson.dependencies || {}).react || "?",
    scripts: Object.keys(pkgJson.scripts || {}),
  },
  healthScore,
  severityCounts,
  totals,
  areaStats,
  largestFiles,
  apiRoutes,
  unusedDeps,
  dependencies,
  unreachable,
  duplicatedHelpers,
  envDocsDrift,
  hygiene,
  boundaryFiles,
  findings,
};

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, `${JSON.stringify(report, null, 2)}\n`);

const summary = [
  `ColorMind analysis -> ${rel(OUT_FILE)}`,
  `health ${healthScore}/100 · files ${totals.files} · lines ${totals.lines}`,
  `findings ${findings.length} (${Object.entries(severityCounts).map(([k, v]) => `${k}:${v}`).join(", ")})`,
  `unreachable ${totals.unreachableFiles} files (${totals.unreachableLines} lines) · unused deps ${totals.unusedDeps} (${Math.round(totals.unusedDepWeightKb / 1024)} MB)`,
];

console.log(summary.join("\n"));
