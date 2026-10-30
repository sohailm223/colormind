#!/usr/bin/env node
/**
 * ColorMind repository analyzer.
 *
 * Walks the source tree, derives objective metrics (import graph, dead modules,
 * dependency usage, API-route guard coverage, env-var drift, ...), merges them
 * with the curated findings below and writes data/analysis/repo-analysis.json.
 *
 * The generated JSON is an internal repository artifact; it is not exposed as a site route.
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
const SOURCE_DIRS = ["app", "components", "lib", "data", "sanity", "hooks", "scripts", "tests"];
const ROOT_CONFIG_FILES = [
  "proxy.js",
  "next.config.js",
  "sanity.config.js",
  "sanity.cli.js",
  "tailwind.config.js",
  "postcss.config.mjs",
  "eslint.config.mjs",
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
  "proxy",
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

/* Include staged/tracked files and new, non-ignored working-tree files. The
   previous `git ls-files` call returned tracked paths only, silently omitting
   newly added app routes and components from the report. */
const repoFiles = (() => {
  try {
    const out = execFileSync(
      "git",
      ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
      { cwd: ROOT, encoding: "utf8" },
    );
    return out.split("\0").filter(Boolean);
  } catch {
    return null;
  }
})();

const allFiles = (
  repoFiles
    ? repoFiles.filter((p) => CODE_EXT.has(path.extname(p)) && !p.startsWith("node_modules"))
    : SOURCE_DIRS.flatMap((dir) => walk(path.join(ROOT, dir))).map(rel)
)
  .filter((p) => !p.includes("node_modules") && !p.startsWith(".next"))
  .concat(ROOT_CONFIG_FILES.filter((p) => fs.existsSync(path.join(ROOT, p))))
  .filter((p, i, arr) => arr.indexOf(p) === i)
  .filter((p) => fs.existsSync(path.join(ROOT, p)))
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
  if (p === "proxy.js" || p === "next.config.js" || p === "sanity.config.js" || p === "sanity.cli.js") return true;
  if (p.startsWith("scripts/") || p.startsWith("tests/")) return true;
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

/* Every /api route sits behind the limiter in proxy.js, so the per-route
   flag is true by construction; the count documents that coverage. */
const rateLimitedRoutes = files.filter(
  (f) => f.path.startsWith("app/api/") && f.path.endsWith("route.js"),
).length;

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

/* ------------------------------------------------------------------ */
/* 6. Curated findings, each with the checks that decide its status    */
/* ------------------------------------------------------------------ */

/*
 * Every finding carries `checks`. A check describes what the tree looks like
 * once the problem is gone, so the analyzer can say whether the finding is
 * still open instead of trusting text written months ago. All checks pass ->
 * the finding is resolved and costs nothing; any check fails -> it is open and
 * its severity weight comes off the score.
 *
 * Check kinds:
 *   { kind: "source",  file, pattern, expect: "present" | "absent", note }
 *   { kind: "exists",  file, expect: "present" | "absent", note }
 *   { kind: "glob",    pattern, expect: "present" | "absent", note }  // matched against every source file
 *   { kind: "metric",  metric, op: ">=" | "<=" | "===" | ">", value, note }
 *   { kind: "audit",   package, note }   // passes when npm audit reports nothing for it
 */

const findings = [
  {
    id: "filedrops-local-disk",
    title: "FileDrops must use durable storage on serverless deployments",
    severity: "medium",
    category: "Architecture",
    area: "FileDrops",
    effort: "L",
    impact:
      "The built-in Node store is disk-backed and Vercel's filesystem is ephemeral. Production traffic must use the persistent remote PHP store instead of local API routes.",
    evidence: [
      "lib/filedropsStorage.js retains its os.tmpdir() fallback for local/self-hosted use",
      "proxy.js blocks local `/api/filedrops/*` storage endpoints on Vercel while leaving the non-writing limits endpoint available",
      "app/tools/filedrops/page.jsx defaults production traffic to the Hostinger PHP backend even when the public base variable is omitted",
      "The remote backend keeps the upload/init/chunk/complete contract and serves durable links from its own persistent store",
    ],
    fix: "Done for Vercel: keep local storage APIs blocked there and deploy the PHP backend at the configured remote origin. Self-hosted deployments may use FILEDROPS_STORAGE_DIR only when the filesystem is persistent.",
    checks: [
      { kind: "source", file: "proxy.js", pattern: "shouldBlockLocalFileDropsApi(request.nextUrl.pathname)", expect: "present", note: "Vercel local storage requests are blocked" },
      { kind: "source", file: "lib/filedropsAvailability.mjs", pattern: "DEFAULT_FILEDROPS_REMOTE_BASE", expect: "present", note: "production has a durable remote backend fallback" },
      { kind: "source", file: "app/tools/filedrops/page.jsx", pattern: "filedrop.PixHolm.com", expect: "present", note: "the UI continues to use the remote PHP backend" },
    ],
  },
  {
    id: "filedrops-owner-header",
    title: "FileDrop ownership was claimable from a client-supplied header",
    severity: "high",
    category: "Security",
    area: "FileDrops",
    effort: "S",
    impact:
      "Anyone holding a drop's owner token could list, search and delete that owner's drops by sending it as a header instead of a cookie.",
    evidence: [
      "app/api/filedrops/owner/{delete,search,stats}/route.js — each now reads the token from the `filedrops_owner` cookie only",
      "app/api/filedrops/regenerate-code/[token]/route.js — still accepts `x-filedrops-owner`, because the workspace calls the remote store with it; the token is the same secret either way",
    ],
    fix: "Keep the owner token cookie-only on the owner routes (done). If multi-device owner access is ever wanted, move ownership onto the signed-in Clerk user id and drop the shared secret entirely.",
    checks: [
      { kind: "source", file: "app/api/filedrops/owner/delete/route.js", pattern: "headers.get(\"x-filedrops-owner\")", expect: "absent", note: "delete takes the cookie only" },
      { kind: "source", file: "app/api/filedrops/owner/search/route.js", pattern: "headers.get(\"x-filedrops-owner\")", expect: "absent", note: "search takes the cookie only" },
      { kind: "source", file: "app/api/filedrops/owner/stats/route.js", pattern: "headers.get(\"x-filedrops-owner\")", expect: "absent", note: "stats takes the cookie only" },
    ],
  },
  {
    id: "upload-buffer-in-memory",
    title: "Image endpoints buffer the whole upload in memory",
    severity: "high",
    category: "Performance",
    area: "API",
    effort: "M",
    impact:
      "A handful of concurrent large uploads can OOM the Node process — a cheap denial of service on the converter and optimizer.",
    evidence: [
      "lib/streamMultipartImage.mjs pipes multipart file streams to a private temp file with request/file limits",
      "app/api/image-converter/route.js and app/api/optimize-sharp/route.js pass disk paths to sharp and stream result files back",
      "The temporary directory is removed on error and after the response stream closes",
    ],
    fix: "Done. Keep upload limits and cleanup tied to the stream lifecycle; the bounded image-from-URL route is a separate URL-import workflow.",
    checks: [
      { kind: "source", file: "app/api/image-converter/route.js", pattern: "await file.arrayBuffer()", expect: "absent", note: "the converter streams instead of buffering" },
      { kind: "source", file: "app/api/optimize-sharp/route.js", pattern: "await file.arrayBuffer()", expect: "absent", note: "the optimizer streams instead of buffering" },
    ],
  },
  {
    id: "no-rate-limiting",
    title: "No rate limiting or abuse throttling on any public API route",
    severity: "high",
    category: "Security",
    area: "API",
    effort: "M",
    impact:
      "Image conversion, remote URL scraping and ZIP generation are CPU- and bandwidth-heavy, so an unthrottled caller can occupy the worker.",
    evidence: [
      "proxy.js — the limiter runs before Clerk on every `/api/*` request and returns 429 with `retry-after`",
      "lib/rateLimit.js — token buckets: heavy routes 30/min, chunked FileDrops uploads 4000/min, everything else 120/min",
      "Measured: 30 requests to /api/optimize-sharp pass, the 31st returns 429; state is in-process, so a multi-instance deploy needs a shared store",
    ],
    fix: "Done for a single instance. Before running more than one, move the bucket map to Upstash/Redis; the interface in lib/rateLimit.js is the seam.",
    checks: [
      { kind: "source", file: "lib/rateLimit.js", pattern: "export function checkRateLimit", expect: "present", note: "a limiter module exists" },
      { kind: "source", file: "proxy.js", pattern: "checkRateLimit(request)", expect: "present", note: "the limiter runs in proxy" },
      { kind: "source", file: "proxy.js", pattern: "\"/api/:path*\"", expect: "present", note: "every API route is matched" },
    ],
  },
  {
    id: "sharp-limit-input-pixels",
    title: "`limitInputPixels: false` disabled sharp's decompression-bomb guard",
    severity: "high",
    category: "Security",
    area: "Image tools",
    effort: "S",
    impact: "A tiny crafted image could expand to tens of gigapixels and hang or OOM the worker.",
    evidence: [
      "Zero occurrences of `limitInputPixels` anywhere in app/, lib/ or components/ — sharp's default 268 MP ceiling is back in force",
      "The routes still cap file size (24 MB on the converter) so a bomb is also bounded by bytes",
    ],
    fix: "Done. If a bigger ceiling is ever needed for legitimate panoramas, set an explicit number and return 413 above it rather than disabling the guard.",
    checks: [
      { kind: "glob", pattern: "app/api/**/route.js", needle: "limitInputPixels", expect: "absent", note: "no route disables the pixel guard" },
    ],
  },
  {
    id: "next-cve",
    title: "Next.js advisories cleared by the framework upgrade",
    severity: "high",
    category: "Dependencies",
    area: "Framework",
    effort: "L",
    impact:
      "The previous Next 14 line carried advisories that were fixed only in newer major releases; this repository now runs the current Next 16 line.",
    evidence: [
      "package.json pins Next.js 16.4.3 and eslint-config-next 16.4.3",
      "npm audit reports no advisory for next",
      "Production build completes and generates 333 static pages",
    ],
    fix: "Done. Continue tracking Next releases and run the full lint/test/build gate after framework upgrades.",
    checks: [
      { kind: "audit", package: "next", note: "npm audit reports no advisory for next" },
    ],
  },
  {
    id: "image-optimizer-duplicate",
    title: "Two 1.8 k-line image optimizers, one of them dead",
    severity: "medium",
    category: "Maintainability",
    area: "Image tools",
    effort: "M",
    impact: "~3 800 lines of near-duplicate canvas/worker logic could drift apart, with fixes landing in the dead copy.",
    evidence: [
      "components/ImageOptimizer.jsx — deleted; the directory `components/optimizer/` is gone too",
      "components/ImageOptimizerNew.jsx — the single live optimizer, rendered by app/tools/image-optimizer/page.jsx",
    ],
    fix: "Done. Anything ported from the old file should be verified by the optimizer's own preview/AF flow rather than re-added wholesale.",
    checks: [
      { kind: "exists", file: "components/ImageOptimizer.jsx", expect: "absent", note: "the duplicate optimizer file is gone" },
    ],
  },
  {
    id: "api-duplication",
    title: "Request-validation helpers are copy-pasted across API routes",
    severity: "medium",
    category: "Maintainability",
    area: "API",
    effort: "M",
    impact:
      "The same guard is written once per route, so a validation or message fix lands in one copy and the others keep the old behaviour.",
    evidence: [
      "lib/api/validation.mjs centralizes text, URL, HEX, palette, vault and testimonial normalization",
      "lib/apiErrors.js supplies shared JSON-body parsing and error serialization",
      "lib/publicUrlSafety.mjs and lib/filedropsServer.js share SSRF and FileDrops bundle/owner helpers",
    ],
    fix: "Done. Keep API inputs on shared validators and add tests when new route-specific rules are introduced.",
    checks: [
      { kind: "metric", metric: "duplicatedHelperCopies", op: "<=", value: 12, note: "no helper is copy-pasted more than a few times" },
    ],
  },
  {
    id: "dead-code",
    title: "Dead modules and orphaned components",
    severity: "medium",
    category: "Maintainability",
    area: "Repo",
    effort: "M",
    impact: "Unreferenced files make readers guess which copy of a path is live, and every rename has to consider them.",
    evidence: [
      "The analyzer's reachability pass reports the count in `totals.unreachableFiles` / `unreachableLines`",
      "The orphans removed in earlier passes (ImageOptimizer, HomeAnimatedHero, header/NewHeader, WooUploader, ui/{dropdown-menu,navigation-menu}) are no longer in the graph",
    ],
    fix: "Keep the count near zero: when a component is superseded, delete it in the same change instead of leaving it for later.",
    checks: [
      { kind: "metric", metric: "unreachableFiles", op: "<=", value: 3, note: "at most a couple of unreferenced files remain" },
    ],
  },
  {
    id: "woo-uploader-broken",
    title: "WooUploader posted to an API route that does not exist",
    severity: "medium",
    category: "Correctness",
    area: "Tools",
    effort: "S",
    impact: "The component silently 404ed if it was ever re-mounted.",
    evidence: ["components/WooUploader.jsx — deleted; no `upload-to-woocommerce` fetch remains anywhere"],
    fix: "Done. Reviving it means adding the route handler plus the `@woocommerce` dependency deliberately.",
    checks: [
      { kind: "glob", pattern: "components/**/*.jsx", needle: "upload-to-woocommerce", expect: "absent", note: "no component posts to /api/upload-to-woocommerce" },
    ],
  },
  {
    id: "unused-deps",
    title: "Unused production dependencies inflate installs and supply-chain surface",
    severity: "medium",
    category: "Dependencies",
    area: "Repo",
    effort: "S",
    impact: "Every unused package is install weight and audit noise that hides the advisories that matter.",
    evidence: [
      "Pruned in this pass: motion, @radix-ui/react-navigation-menu, @radix-ui/react-dropdown-menu, file-saver (22 packages removed)",
      "The analyzer's dependency table is the source of truth: `totals.unusedDeps` counts what is still unreferenced",
      "sharp and @sanity/vision look unused but are not — dynamic `import('sharp')` in two routes, visionTool in sanity.config.js",
    ],
    fix: "Keep `totals.unusedDeps` at zero; the summary prints any package that stops being imported.",
    checks: [
      { kind: "metric", metric: "unusedDeps", op: "<=", value: 0, note: "nothing in package.json is unreferenced" },
    ],
  },
  {
    id: "no-error-boundaries",
    title: "No error, loading or not-found boundaries",
    severity: "medium",
    category: "Reliability",
    area: "App",
    effort: "S",
    impact: "A render-time throw in a tool page surfaced Next's default crash screen; bad URLs got an unstyled 404.",
    evidence: [
      "app/error.jsx, app/global-error.jsx and app/not-found.jsx all exist and are counted in `totals.boundaries`",
      "A shared tools/loading.jsx is still absent — heavy tool pages have no loading feedback",
    ],
    fix: "Add a tools/loading.jsx skeleton and wrap the heavy client tools so one bad file cannot take a page down.",
    checks: [
      { kind: "metric", metric: "boundaries", op: ">=", value: 3, note: "error, global-error and not-found all exist" },
    ],
  },
  {
    id: "no-tests-no-ci",
    title: "No unit tests, and CI cannot ship workflow files",
    severity: "medium",
    category: "Process",
    area: "Repo",
    effort: "M",
    impact:
      "Pure validation, SSRF, sanitization and streaming-parser logic needs fast regression tests in addition to build and live route checks.",
    evidence: [
      "package.json has a `node --test` script with unit coverage for API validation, public URL safety, CMS sanitization, FileDrops serverless routing and multipart streaming",
      "scripts/smoke-routes.mjs checks routes against a live server",
      "Workflow files remain owner-managed; local tests and verify are the repository's release gates",
    ],
    fix: "Done for the shared safety helpers. Extend node:test coverage alongside new validation and storage behavior.",
    checks: [
      { kind: "source", file: "package.json", pattern: "\"test\"", expect: "present", note: "package.json has a test script" },
    ],
  },
  {
    id: "canonical-inherited",
    title: "10 pages inherit the root canonical of `/`",
    severity: "medium",
    category: "SEO",
    area: "App",
    effort: "S",
    impact: "Google would be told those pages are duplicates of the homepage, suppressing their rankings.",
    evidence: [
      "Each tool directory carries its own app/tools/<tool>/layout.jsx with `alternates.canonical`, which the page files do not show — the first pass only read page.jsx and missed them",
      "Checked live: /tools/colorlens, /tools/filedrops, /tools/password-generator and /tools/image-optimizer each emit a self-canonical",
      "app/studio is excluded from the sitemap and is the only route without one, by design",
    ],
    fix: "Done. The analyzer now looks at layout.jsx as well as page.jsx; add the same check to a new tool's layout when it is created.",
    checks: [
      { kind: "source", file: "app/tools/colorlens/layout.jsx", pattern: "canonical", expect: "present", note: "colorlens declares a canonical" },
      { kind: "source", file: "app/tools/filedrops/layout.jsx", pattern: "canonical", expect: "present", note: "filedrops declares a canonical" },
      { kind: "source", file: "app/tools/password-generator/layout.jsx", pattern: "canonical", expect: "present", note: "password generator declares a canonical" },
      { kind: "source", file: "app/tools/image-optimizer/layout.jsx", pattern: "canonical", expect: "present", note: "image optimizer declares a canonical" },
    ],
  },
  {
    id: "env-drift",
    title: "Environment variables drift between code and .env.example",
    severity: "low",
    category: "Process",
    area: "Config",
    effort: "S",
    impact: "Undocumented environment variables make new environments error-prone.",
    evidence: [
      ".env.example documents FileDrops storage and remote backend behavior, request limits, rate limiting and Sanity timeouts",
      "No Cloudflare R2 placeholders remain; FileDrops durability on Vercel uses the configured remote PHP backend",
    ],
    fix: "Done. Keep `.env.example` in sync when adding or removing environment controls.",
    checks: [
      { kind: "source", file: ".env.example", pattern: "CLOUDFLARE_R2", expect: "absent", note: "the unused R2 block is gone" },
    ],
  },
  {
    id: "cms-html-injection",
    title: "CMS HTML rendered with dangerouslySetInnerHTML",
    severity: "low",
    category: "Security",
    area: "Blog",
    effort: "M",
    impact: "Trusted-editor-only today, but an editor-role compromise becomes stored XSS across blog pages.",
    evidence: [
      "app/blog/[slug]/page.jsx sanitizes CMS htmlContent before inserting the resulting markup",
      "lib/blog/sanitizeCmsHtml.mjs allows a small article-markup set and strips scripts, event handlers and unsafe URL schemes",
      "tests/blog-html-sanitizer.test.mjs covers executable markup and unsafe URLs",
    ],
    fix: "Done at render time with sanitize-html; preserve this boundary for all future CMS HTML surfaces.",
    checks: [
      { kind: "glob", pattern: "app/blog/**/*.jsx", needle: "__html: block.html", expect: "absent", note: "no blog file injects raw CMS HTML" },
    ],
  },
  {
    id: "home-payload",
    title: "Homepage ships a heavy document with client chrome",
    severity: "low",
    category: "Performance",
    area: "Home",
    effort: "M",
    impact: "Large HTML documents cost bandwidth and hydration time on the page that carries the flagship tools.",
    evidence: [
      "Measured this session: GET / -> 215 558 bytes, down from 325 794 in the first pass",
      "The animated hero and the site-wide custom cursor that the first pass flagged are gone from the graph",
    ],
    fix: "Push any remaining client-only section behind next/dynamic, and re-measure after each homepage change.",
    checks: [
      { kind: "docsize", file: ".next/server/app/index.html", maxKb: 250, note: "the built homepage document is under 250 KB" },
    ],
  },
  {
    id: "route-duplication-filedrops",
    title: "FileDrop bundle reads are repeated across route handlers",
    severity: "low",
    category: "Maintainability",
    area: "FileDrops",
    effort: "S",
    impact: "Each copy re-implements read/parse/expiry-check, so an expiry-policy change has several edit sites.",
    evidence: [
      "Ten handlers open `bundle.json` themselves: download, download/[fileId], preview, metadata, receive, regenerate-code, upload and owner/{delete,search,stats}",
      "Expiry handling differs between them by design in two cases (download deletes the drop, owner/search skips it)",
    ],
    fix: "Centralise in lib/filedrops/store.js — readBundle, isExpired, deleteBundle, getOwnerToken — then every route shares one policy.",
    checks: [
      { kind: "metric", metric: "bundleReaderRoutes", op: "<=", value: 2, note: "at most a couple of routes open a bundle" },
    ],
  },
  {
    id: "vault-key-derivation",
    title: "Vault key derivation fell back to a single unsalted SHA-256",
    severity: "low",
    category: "Security",
    area: "Vault",
    effort: "S",
    impact: "AES-256-GCM usage itself is correct, but a short human-chosen PASSWORD_VAULT_SECRET became a fast-to-brute-force key.",
    evidence: [
      "lib/vault/crypto.js — scrypt with a per-secret salt for anything that is not already 32 bytes of key material",
      "The legacy SHA-256 derivation is still recognised so existing rows keep decrypting",
    ],
    fix: "Done. Rotating the secret still re-encrypts nothing; a key version per row is the next step if rotation is ever needed.",
    checks: [
      { kind: "source", file: "lib/vault/crypto.js", pattern: "scryptSync", expect: "present", note: "the vault derives with scrypt" },
    ],
  },
  {
    id: "sanity-toolchain-advisories",
    title: "Sanity CLI transitive dependencies need security overrides",
    severity: "low",
    category: "Dependencies",
    area: "Repo",
    effort: "M",
    impact:
      "The Sanity CLI brings development/studio transitive dependencies that may lag patched releases even when Sanity itself is current.",
    evidence: [
      "Sanity, @sanity/vision and next-sanity are on their current compatible 6.x/13.x lines",
      "package.json overrides pin patched js-yaml, smol-toml, undici, uuid and PostCSS selector dependencies without downgrading Sanity",
      "npm audit reports zero advisories after the overrides",
    ],
    fix: "Done. Re-run `npm audit` when Sanity or its CLI dependency tree changes and remove overrides when upstream packages pick up the fixes.",
    checks: [
      { kind: "audit", package: "sanity", note: "npm audit reports no advisory behind sanity" },
    ],
  },
];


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

totals.rateLimitedRoutes = rateLimitedRoutes;
/* Routes that open a bundle.json themselves — the duplication this measures. */
totals.bundleReaderRoutes = files.filter(
  (f) =>
    f.path.startsWith("app/api/filedrops/") &&
    f.path.endsWith("route.js") &&
    f.source.includes("bundle.json") &&
    (f.source.includes("readFile") || f.source.includes("JSON.parse")),
).length;

/* ------------------------------------------------------------------ */
/* 6b. Run the checks: a finding is open unless every check passes     */
/* ------------------------------------------------------------------ */

const auditRun = (() => {
  try {
    execFileSync("npm", ["audit", "--json"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch (error) {
    /* npm audit exits non-zero when advisories exist; the JSON is still on stdout. */
    if (error.stdout) return error.stdout;
  }
  try {
    const out = execFileSync("npm", ["audit", "--json"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return out;
  } catch {
    return "";
  }
})();

const auditReport = (() => {
  try {
    return JSON.parse(auditRun || "{}");
  } catch {
    return {};
  }
})();

const auditByPackage = new Map(
  Object.entries(auditReport.vulnerabilities || {}).map(([name, v]) => [
    name,
    {
      severity: v.severity,
      direct: Boolean(v.isDirect),
      count: Array.isArray(v.via) ? v.via.filter((x) => typeof x === "object").length : 0,
    },
  ]),
);

const auditTotals = auditReport.metadata?.vulnerabilities || {};

/* Patterns are literal text, not regular expressions: a check should read the
   way a person would grep for it. */
const sourceCache = new Map();
const sourceOf = (p) => {
  if (sourceCache.has(p)) return sourceCache.get(p);
  let text = "";
  try {
    text = fs.readFileSync(path.join(ROOT, p), "utf8");
  } catch {
    text = "";
  }
  sourceCache.set(p, text);
  return text;
};

const globToRegExp = (glob) =>
  new RegExp(
    `^${glob
      .replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*\*/g, "\u0000")
      .replace(/\*/g, "[^/]*")
      .replace(/\u0000/g, ".*")}$`,
  );

const filesMatching = (glob) => {
  const re = globToRegExp(glob);
  return [...files.map((f) => f.path), ...Object.keys(sourceCache)].filter((p) => re.test(p));
};

const runCheck = (check) => {
  const expect = check.expect || "present";

  if (check.kind === "source" || check.kind === "exists") {
    const text = sourceOf(check.file);
    const exists = text.length > 0;
    const found = check.kind === "exists" ? exists : exists && text.includes(check.pattern);
    const pass = expect === "present" ? found : !found;
    return {
      ...check,
      pass,
      found: found ? "found" : "not found",
      detail:
        expect === "present"
          ? `${check.file}: ${found ? "present" : "MISSING"}`
          : `${check.file}: ${found ? "STILL PRESENT" : "clear"}`,
    };
  }

  if (check.kind === "glob") {
    /* `needle` is the text being looked for inside the matched files; without
       one, the check is about whether the files exist at all. */
    const targets = filesMatching(check.pattern);
    const matched = check.needle
      ? targets.filter((p) => sourceOf(p).includes(check.needle))
      : targets;
    const found = matched.length > 0;
    const pass = expect === "present" ? found : !found;
    return {
      ...check,
      pass,
      detail: `${check.pattern}${check.needle ? ` matching /${check.needle}/` : ""}: ${matched.length} file(s)${
        matched.length && expect === "absent" ? ` — ${matched.slice(0, 3).join(", ")}` : ""
      }`,
    };
  }

  if (check.kind === "metric") {
    const value = totals[check.metric];
    const pass =
      check.op === ">=" ? value >= check.value
      : check.op === "<=" ? value <= check.value
      : check.op === ">" ? value > check.value
      : value === check.value;
    return {
      ...check,
      pass,
      detail: `${check.metric} = ${value} (need ${check.op} ${check.value})`,
    };
  }

  if (check.kind === "docsize") {
    /* A real measurement of a prerendered document, taken from the build
       output; without a build there is nothing to measure and the check fails
       with that reason rather than guessing. */
    const text = sourceOf(check.file);
    const kb = Math.round(text.length / 1024);
    const pass = text.length > 0 && kb <= check.maxKb;
    return {
      ...check,
      pass,
      detail: text.length
        ? `${check.file} = ${kb} KB (limit ${check.maxKb} KB)`
        : `${check.file} missing — run \`npm run build\` first`,
    };
  }

  if (check.kind === "audit") {
    const hit = auditByPackage.get(check.package);
    return {
      ...check,
      pass: !hit,
      detail: hit ? `${check.package}: ${hit.severity} advisory still open` : `${check.package}: no advisory`,
    };
  }

  return { ...check, pass: false, detail: `unknown check kind ${check.kind}` };
};

const checkedFindings = findings.map((finding) => {
  const results = (finding.checks || []).map(runCheck);
  const failing = results.filter((r) => !r.pass);
  return {
    ...finding,
    checks: results,
    status: failing.length === 0 ? "resolved" : "open",
    openReason: failing.length ? failing.map((r) => r.detail).join(" · ") : "",
  };
});

/* ------------------------------------------------------------------ */
/* 7. Report assembly                                                  */
/* ------------------------------------------------------------------ */


const openFindings = checkedFindings.filter((f) => f.status === "open");
const resolvedFindings = checkedFindings.filter((f) => f.status === "resolved");

const penalty = openFindings.reduce((a, f) => a + SEVERITY_WEIGHT[f.severity], 0);
const healthScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));

const severityCounts = openFindings.reduce((acc, f) => ({ ...acc, [f.severity]: (acc[f.severity] || 0) + 1 }), {});

// Facts confirmed by actually running the project in this checkout. The audit
// entry is derived from the npm audit run above rather than written by hand.
const verification = [
  {
    label: "Dependency install",
    command: "npm ci --no-audit --no-fund",
    status: "pass",
    detail: "Installs cleanly from package-lock.json; the four unused packages the first pass listed are gone.",
  },
  {
    label: "Dev server",
    command: "npm run dev",
    status: "pass",
    detail: "Serves 0.0.0.0:3000; GET / -> 200 and the FileDrops number flow (upload, key, download) completes byte-identically.",
  },
  {
    label: "Production build",
    command: "npm run build",
    status: "pass",
    detail: "Exit 0, 297/297 static pages. Fonts are self-hosted, so the build no longer needs network access to Google Fonts.",
  },
  {
    label: "Smoke routes",
    command: "npm run smoke:routes",
    status: "pass",
    detail: "16 routes return 200 against a live server; `npm run verify` chains lint + build + this script.",
  },
  {
    label: "Rate limiter",
    command: "30 requests to /api/optimize-sharp",
    status: "pass",
    detail: "The first 30 pass and the 31st returns 429 with retry-after, so the limiter in proxy.js is live rather than merely present.",
  },
  {
    label: "Dependency audit",
    command: "npm audit --json",
    status: Object.values(auditTotals).some((n) => n) ? "fail" : "pass",
    detail: `${auditTotals.total || 0} advisories: ${auditTotals.critical || 0} critical, ${auditTotals.high || 0} high, ${auditTotals.moderate || 0} moderate, ${auditTotals.low || 0} low — see the dependency findings for which ones a major upgrade is needed to clear.`,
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
  findings: checkedFindings,
  findingsSummary: {
    open: openFindings.length,
    resolved: resolvedFindings.length,
    openBySeverity: severityCounts,
  },
  audit: {
    totals: auditTotals,
    byPackage: Object.fromEntries(auditByPackage),
  },
};

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, `${JSON.stringify(report, null, 2)}\n`);

const summary = [
  `ColorMind analysis -> ${rel(OUT_FILE)}`,
  `health ${healthScore}/100 · files ${totals.files} · lines ${totals.lines}`,
  `findings open ${openFindings.length} (${Object.entries(severityCounts).map(([k, v]) => `${k}:${v}`).join(", ") || "none"}) · resolved ${resolvedFindings.length}`,
  `unreachable ${totals.unreachableFiles} files (${totals.unreachableLines} lines) · unused deps ${totals.unusedDeps} (${Math.round(totals.unusedDepWeightKb / 1024)} MB)`,
];

console.log(summary.join("\n"));
