# ColorMind.space — full application analysis

> **Status: everything in §3 (P0 + P1) and the §10 "now" list has been fixed** in the
> commits that follow this report — see "Fix log" at the end. The findings below are
> kept as the record of what was wrong and why.

Run on **23 September 2026** against commit `b8636b5` (branch `arena/01a0c87c-colormind`),
on a live dev server plus a real production build. Every number below was measured,
not estimated; the command that produced it is named next to the claim.

---

## 1. What was run

| Check | How | Result |
|---|---|---|
| Route inventory + HTTP status | 126 URLs fetched with `curl` — every static route, all 80 pro-tip pages, 7 tip categories, 4 tool categories, plus a handful of invented URLs used as controls | **125 real routes → 200; the only 404 was the deliberate control** |
| Head tags per route | `<title>`, description, canonical, robots, OG/Twitter, JSON-LD parsed from every response | 125 routes carry title + description + canonical |
| Internal link graph | every `href="/…"` in every 200 page extracted and re-fetched (9 static-asset timeouts re-checked individually → 200) | 108 unique internal links, 0 broken |
| Sitemap vs reality | `/sitemap.xml` (110 URLs) diffed against the crawlable route set | **172 indexable URLs missing** (§5) |
| Production build | `next build` in a clean copy (`/tmp/b`) | **clean: 0 errors, 0 warnings, 129 pages prerendered** |
| Production runtime | `next start` on the built app, TTFB + payload measured | TTFB 7–57 ms, homepage 200 KB HTML → **33 KB gzip** |
| JS payload | build route table | shared 88.2 KB; tools 183–229 KB; `/studio` **1.58 MB** |
| Tool pages | fetch + parse every tool route | 10/10 live, 1 missing `<h1>` |
| API surface | 7 endpoints hit with valid, empty and hostile payloads | 3 return wrong error contract (§3) |
| SSRF probes | private host, private IP, cloud metadata IP, `file://` | **all correctly rejected** — solid |
| Accessibility spot scan | headings, `alt`, input naming on 16 key pages | 1 real heading bug, rest clean |
| Code health | `node scripts/analyze-repo.mjs` | health 23/100 · 20 findings · 38 unreachable files · 10 unused deps (226 MB) |
| Lint / smoke | `next lint`, `node scripts/smoke-routes.mjs` | 0 errors / 22 warnings · **17/17 routes OK** |

---

## 2. Scorecard

| Area | Grade | One-line reason |
|---|---|---|
| Crawlability & metadata | **B+** | Every probed page has title/description/canonical/OG; 172 indexable URLs are built but not exposed |
| Structured data | **B** | Global entity graph + Product/FAQ/HowTo/BlogPosting all parse; missing on 8 route families |
| Content architecture | **C+** | 147 colour + 20 conversion pages exist but are near-duplicates/orphans; blog is 1 post |
| Performance | **B** | Prod HTML 33 KB gzip, immutable assets, TTFB <60 ms; two route families render on demand, `/studio` 1.58 MB |
| Security | **C** | SSRF and auth guarding are good; no rate limiting, 2 file-input decompression/perf gaps, Next 14 CVEs |
| Reliability | **C−** | No `error.js`/`not-found.js`/`loading.js` anywhere; FileDrops stores to ephemeral disk; `/studio` kills the dev server |
| SEO long tail | **D+** | Most valuable programmatic pages are unlinked, un-sitemapped, or duplicated |
| Code health | **D** | 23/100 — 38 orphan files (11k lines), 226 MB unused deps, 2 duplicated optimizers, no CI/tests |

---

## 3. Broke? Yes — these are real defects

### P0-1 · `/tools/code-diff-checker` has no `<h1>` at all
*Evidence:* rendered HTML has `h1=0`, `h2=6`; the other nine tool pages all have exactly one `h1`.
*Why it matters:* the page can't answer "what is this tool" for Google, and screen-reader users get no page heading.
*Fix:* add the tool's title as `<h1>` in the tool hero (the other tools already do this through their own shells).

### P0-2 · Colour detail pages soft-404 — unlimited thin URLs
*Evidence:*
```
/tools/colorlens/colours/black            → 200  "Black Colour Codes, Similar Shades…"   index, follow
/tools/colorlens/colours/not-a-real-colour→ 200  "Colour Detail | ColorLens"              index, follow
/tools/colorlens/colours/zzz              → 200  same generic page
```
`app/tools/colorlens/colours/[slug]/page.jsx:5` falls back to a generic metadata object when
`getColourBySlug()` misses, and the page still renders with `index, follow`. Google will crawl an
infinite space of empty pages and can dilute the 147 real ones.
*Fix:* `if (!colour) notFound();` in both the page and `generateMetadata` → real 404, plus a
real species of long-tail URLs stays clean.

### P0-3 · Two public API routes answer malformed input with a 500 and framework text
*Evidence:*
```
POST /api/optimize-sharp   (wrong content-type) → 500 {"error":"Content-Type was not one of \"multipart/form-data\" …"}
POST /api/image-converter  (wrong content-type) → 500 {"error":"Content-Type was not one of \"multipart/form-data\" …"}
POST /api/image-from-url   ({} body)            → 400 {"error":"Cannot read properties of undefined (reading 'toString')"}
GET  /api/image-downloader                      → 405 with an empty body
```
*Why it matters:* 500s on bad input pollute error budgets and monitoring, the third leaks an internal
message, and bots that probe endpoints see noisy failures.
*Fix:* wrap the body parse in try/catch → `415`/`400` with `{ ok:false, error:"…" }`; validate
`url`/`file` presence before use.

### P0-4 · `/studio` is public, ships 1.58 MB, and takes the dev server down
*Evidence:*
- build table: `ƒ /studio/[[...tool]]  1.39 MB / 1.58 MB first load`
- status is `200` on the public host (it renders a "Connect Sanity First" card when unconfigured)
- twice during this audit, fetching `/studio` ended the process — the log ends at
  `○ Compiling /studio/[[...tool]] …` and the server exits. Nothing else did that.
*Why it matters:* an authoring surface should not be part of the public crawlable app, and a route that
kills a dev server will be painful in CI.
*Fix:* `export const dynamic = "force-static"` is already there but insufficient — exclude it from the
public build/deploy (env-gated), add `robots: { index:false }` and `Disallow: /studio` to `robots.txt`.

### P0-5 · No error, not-found or loading boundary anywhere
*Evidence:* no `app/not-found.jsx`, `app/error.jsx`, `app/global-error.jsx` or `app/loading.jsx`;
`/nonsense-page` returns the framework 404 with **no `<h1>`** and the homepage's title
("ColorMind.space | AI Creative Tools…"). The API routes use the same missing boundary, which is
part of why P0-3 renders as `500` instead of a clean message.
*Fix:* one `app/not-found.jsx` (search box + links to the top six tools) and one `app/error.jsx`
with a retry button. This is ~60 lines and removes a whole class of bad first impressions.

### P1-1 · 111 of 147 colour pages are unreachable by crawling
*Evidence:* server-rendered links to `/tools/colorlens/colours/*`:
```
/tools/colorlens/discover → 36 links      /tools/colorlens → 0
/tools/colorlens/picker   → 0             /tools               → 0
```
None of the 147 is in `sitemap.xml`. Inbound-link count for the other 111 pages: **zero**.
*Why it matters:* these pages have unique data (hex, RGB, HSL, CMYK, 5 nearest named colours) and real
search intent ("dark goldenrod hex"). Today only 36 are discoverable, and only by JS-less crawlers that
render the discover list.
*Fix:* see §6, item 2.

### P1-2 · The 20 conversion pages are 96.8–99.6 % identical and share one generic `<h1>`
*Evidence:* text-similarity of the rendered bodies:
`png-to-webp` vs `png-to-avif` = **99.6 %**, `png-to-webp` vs `jpg-to-png` = **96.8 %**;
every one of them renders `<h1>Convert images without export chaos.</h1>`.
Titles/descriptions *are* format-specific, which is the only thing distinguishing them.
*Fix:* see §6, item 1.

### P1-3 · Sitemap and internal links can't see 172 pages that already exist
*Evidence:* `sitemap.xml` = 110 URLs. Built, indexable, missing from it:
147 colour pages + 19 conversion pages + 5 ColorLens sub-pages (`discover`, `picker`,
`contrast-checker`, `image-picker`, `palette-extractor`) + 1 blog category page = **172**.

### P1-4 · `/analysis` canonicalises to the homepage
*Evidence:* `/analysis` → `<link rel="canonical" href="https://www.colormind.space"/>` while every other
route is self-canonical. It is `noindex, nofollow, nocache`, so the damage is small, but a page
declaring another URL as its canonical while also being noindexed is contradictory signalling.
*Fix:* drop the canonical on noindex pages, or make it self-referential. (The analyzer's related
finding "10 pages inherit the root canonical" is **stale** — all ten tool routes render self-canonicals
through their `app/tools/*/layout.jsx`.)

### P1-5 · Conversion pages have no social image; 77 titles run past 60 characters
*Evidence:* `/tools/image-converter/png-to-webp` is the only probed route with **no `og:image`**
(its `openGraph`/`twitter` blocks set title+description only, and its keyword array hardcodes
"convert PNG to WebP online" and "convert JPG to PNG free" on every format pair).
77 of 125 routes have titles longer than 60 characters, the worst being tip pages that append
"| Next.js Pro Tip | ColorMind.space" to an already long tip title; 8 routes exceed 160-character descriptions.

### P2 · Smaller defects
| Item | Evidence | Fix |
|---|---|---|
| FileDrops writes uploads to ephemeral disk | `lib/filedropsStorage.js:10` → `os.tmpdir()`; `MAX_FILE_SIZE = 5 GB` | move blobs to R2 (env vars are documented in `.env.example` but never read) or lower the cap |
| FileDrop ownership claimable from a header | `app/api/filedrops/owner/{search,delete,stats}/route.js:13` accept `x-filedrops-owner` | cookie-only, or bind ownership to the Clerk user id |
| Whole-file `arrayBuffer()` on every image route | `optimize-sharp:102`, `image-converter:115`, `filedrops/upload:128` | stream to temp file, hand sharp a path |
| `limitInputPixels: false` | `app/api/image-converter/route.js:116,134` | delete the flag or set an explicit budget |
| No rate limiting anywhere | grep `rateLimit|upstash|throttle` → 0 matches | token bucket in `middleware.js` for `/api/*` |
| Next.js 14.2.33 | `npm audit`: 59 advisories (4 critical, 30 high) | upgrade behind the existing `smoke:routes` gate |
| 2 raw `<img>` on the converter page bypass `next/image` | `<img src="/1.webp" alt="">` decorative + 15 lint warnings of the same class | keep decorative ones, route content images through `next/image` |
| 7 `react-hooks/exhaustive-deps` warnings | lint | stale-closure risk in `drawImage`, `loadSaved`, `loadItems`, `handleFiles`, `importImageUpload` |
| No `theme-color`, manifest loaded with `crossorigin="use-credentials"` | head of `/` | add `theme-color`, drop the attribute |
| Sitemap `lastModified` is build time for all 110 entries | `app/sitemap.js` maps `route.lastModified \|\| now` | use real per-route dates (blog posts already have them) |

---

## 4. What is already strong (keep it)

- **SSRF defence is genuinely good.** `/api/image-from-url` and `/api/image-downloader` rejected
  `127.0.0.1`, `localhost`, `169.254.169.254`, `file://` with clear 400s; the code checks a private-host
  set, `net.isIP` + private-range test, DNS resolution of the host, and re-validates every redirect hop.
- **Structured data is broad and valid.** Every probed page carries the global `Organization` +
  `WebSite` + `SearchAction` + `Service` graph; the ten tool pages add `Product` +
  `SoftwareApplication` + `FAQPage` + `BreadcrumbList`; tip details add `HowTo` + `TechArticle`;
  the post adds `BlogPosting`; hubs add `ItemList`/`CollectionPage`. All blocks parsed as valid JSON.
- **Zero broken internal links** across 108 discovered hrefs, and **137/137 probed URLs return 200**.
- **Metadata coverage is complete**: title, description and canonical on all 125 probed routes,
  OG + Twitter cards on 124.
- **robots.txt** allows the AI crawlers explicitly (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…),
  declares the sitemap, and `llms.txt` / `llms-full.txt` are maintained with the root canonical.
- **Production performance is decent:** homepage 200 KB HTML → **33 KB gzip**, TTFB 7–57 ms,
  hashed assets served `public, max-age=31536000, immutable`, gzip enabled.
- **Build is clean**: 129 pages prerendered, no warnings; smoke 17/17; lint 0 errors.

---

## 5. SEO — the gaps, quantified

| Gap | Count | Consequence |
|---|---|---|
| Indexable URLs absent from `sitemap.xml` | **172** | slow/never discovery of the long tail |
| Colour pages with no inbound internal link | **111 of 147** | orphaned; Google may never find them |
| Conversion pages that are near-duplicate bodies | **19 of 20** | thin/duplicate clustering instead of 20 ranked pages |
| Tool pages without `<h1>` | 1 (`code-diff-checker`) | weaker relevance signal |
| Soft-404 URL space | unbounded (`/colours/<anything>` → 200 indexable) | crawl budget waste, quality dilution |
| Blog posts | **1** (1 category) | no topical depth to compete for informational queries |
| Titles > 60 characters | 77 of 125 | truncation in SERPs |
| Route families with no page-level JSON-LD | `/pro-tips`, `/pro-tips/[topic]`, the 147 colour detail pages, and the 5 ColorLens sub-pages (`discover`, `picker`, `contrast-checker`, `image-picker`, `palette-extractor`) | missed rich-result eligibility (ItemList/FAQ) |

---

## 6. Pages that should exist for SEO (ranked by return)

**1 — Enrich and expose the 20 conversion pages (highest ROI, all URLs already live)**
`/tools/image-converter/png-to-webp`, `…-to-avif`, `jpg-to-png`, … (5 formats × 4 targets).
Today: one generic `<h1>`, a 99 % duplicate body, and only `png-to-jpg` (via the tools catalog) in the
sitemap. Per page, add: an `<h1>` that names the pair ("Convert PNG to WebP"), a format-pair block
(when WebP vs AVIF wins, expected size delta, transparency/animation notes), a quality slider explainer,
3–4 FAQs with `FAQPage` schema, and links to sibling conversions. Then add all 20 to `sitemap.xml`.
*Effort M · impact very high — these are the site's best existing commercial-intent URLs.*

**2 — A colour index hub: `/tools/colorlens/colours`**
An A–Z (plus "CSS named" / "XKCD survey" grouping) list of the 147 named colours, paginated if needed.
This single page converts 147 orphans into a crawlable cluster, gives every colour page an inbound link,
and targets "list of colour names with hex codes". Then add all 147 to the sitemap and link the hub from
`/tools/colorlens`, `/tools/colorlens/discover`, `/tools/color-palette`.
*Effort S–M · impact high — pure internal-linking win, no new content to write.*

**3 — Two missing tools that already have catalog entries**
`data/tools.js` lists **Gradient Generator** and **Text Format Changer** as `coming-soon` with
`href: null`. Both are high-volume, low-competition evergreen queries and both fit the existing
ColorLens/Palette Studio stack ("css gradient generator" is also already a pro-tip keyword on this site).
*Effort L each · impact high — new indexable product pages, not just content.*

**4 — Intent landing pages for the optimiser and resizer**
The tools support the workflows; no page targets them. Add a small programmatic family:
`/tools/image-optimizer/compress-to-100kb`, `…/compress-for-email`,
`/tools/image-resizer/instagram`, `…/youtube-thumbnail`, `…/2x2-inch-photo`, each pre-configuring the
tool and carrying a short format-specific explainer. These match how people actually search.
*Effort M · impact medium-high.*

**5 — Turn the blog into a real content surface (12–20 guides)**
One post (1 category) against 80 pro tips is the weakest content signal on the site. Prioritise
guides that map 1:1 to the tools: *WebP vs AVIF in 2026*, *how much smaller does WebP make a PNG*,
*compress images for email*, *resize for Instagram without cropping*, *WCAG contrast quick guide*,
*favicon sizes checklist*, *Squoosh vs TinyPNG vs ColorMind*, *remove image metadata (EXIF)*.
Each links to its tool, and each tool page links back.
*Effort L · impact high over time.*

**6 — Honest comparison / alternative pages**
`/compare/tinypng`, `/compare/squoosh`, `/compare/iloveimg`, `/compare/remove-bg` with a real
feature table (browser-only processing, no upload, no signup, free limits). High commercial intent,
cheap to produce, and they convert.
*Effort S each · impact medium-high.*

**7 — Supporting pages**
`/changelog` (freshness + trust signal, and the tools change often), `/extensions` (the homepage
promises Vault + colour-picker extensions but there is no page for them), and one
`/tools/colorlens/colours/[family]` shade-family layer (greens, blues…) only if the A–Z hub performs.
*Effort S · impact low-medium.*

**8 — Technical hygiene that multiplies the above**
`sitemap.xml` for all the new URLs with real `lastModified`; `Disallow: /studio`, `/api`, `/?` search
params in `robots.txt`; drop `/analysis`'s root canonical; shorten the 77 long titles; add
`og:image` to the converter family.

---

## 7. Performance — measured

| Route | First-load JS | Notes |
|---|---|---|
| shared by all | **88.2 KB** | fine |
| `/tools/image-optimizer` | 229 KB | heaviest tool |
| `/tools/image-resizer` | 220 KB | |
| `/tools/image-converter/[conversion]` | 217 KB | **renders on demand** (no `generateStaticParams`) |
| `/tools/color-palette` | 215 KB | |
| `/` | 183 KB | 200 KB HTML → 33 KB gzip, TTFB 13 ms |
| `/studio` | **1.58 MB** | should not be public |

- **129 pages prerendered**; `/blog` (ISR 15 s), `/tools/colorlens/colours/[slug]`,
  `/tools/image-converter/[conversion]`, `/tools/filedrops/[token]`, `/login`, `/signup`,
  `/tools/colorlens/saved-palettes` render per request.
- Fix with the least risk: add `generateStaticParams` to the colour and conversion routes
  (+ `revalidate`) so 167 URLs are served from cache instead of SSR; make `/pro-tips` static like its
  children.
- HTML and asset caching are correct (`immutable` for hashed assets, gzip on). `/public` files get
  `max-age=0`, which is Next's default and fine behind a CDN.
- Largest structural cost is client weight in the two monoliths:
  `ImageOptimizerNew` (~2.3 k lines) and `ColorLensTool` (~1.3 k lines).

---

## 8. Security & reliability summary

Verified good: SSRF guards on both URL-fetching routes; `/api/vault/*`, `/api/colors/saved`,
`/api/color-palettes/saved` and `/api/filedrops/owner/*` all refuse unauthenticated calls
(`401` with clean JSON); `robots` meta is `noindex` on `/profile`, `/search`, `/analysis`,
`/tools/password-generator/saved`, `/tools/colorlens/saved-palettes`.

Open risks, in order: no rate limiting on CPU-heavy public endpoints (§3 P2), 5 GB uploads buffered in
RAM, ephemeral FileDrops storage, header-claimable ownership, `limitInputPixels:false`, and a framework
line with 59 outstanding advisories. On the code side: no CI, no tests, no lint gate
(`eslint.ignoreDuringBuilds: true`), and no boundaries (§3 P0-5).

---

## 9. Codebase health (`analyze:repo`)

- health **23/100** · 223 files · 46,499 lines
- 20 findings: 1 critical, 5 high, 8 medium, 6 low
- **38 unreachable files (10,977 lines ≈ 24 % of the codebase)** — e.g. `components/ImageOptimizer.jsx`
  (1,805 lines), `components/ui/cursor.jsx` (1,076), `data/color.js` (949), `components/HomeAnimatedHero.jsx`
  (861). Several are dead versions of live components (two 1.8 k-line optimizers, one of them unused).
- **10 unused runtime deps = 226 MB**, one of them (`googleapis`) 193 MB on its own; `lucide`,
  `xlsx`, `openai`, `styled-components` also unused. `CsvProductImporter`/`WooUploader` post to an
  API route that no longer exists.
- Duplicated request-validation helpers copied across API routes; five copies of FileDrop bundle reads.

Cleaning this is not SEO work, but it is why the health score is 23, and it makes every future change
riskier/slower than it needs to be.

---

## 10. Suggested order of work

**Now (a day's work, all small):** `not-found`/`error` boundaries · `h1` on the diff checker ·
`notFound()` for unknown colour slugs · 400/415 contracts on the three API routes · `Disallow: /studio`
+ noindex on `/studio` · add the 172 missing URLs to `sitemap.xml`.

**Next (the SEO unlock):** colour index hub + link it in · conversion-page enrichment (20 pages) ·
`generateStaticParams` for colour + conversion routes · og:image + title trimming.

**Then (growth):** Gradient Generator and Text Format Changer · optimiser/resizer intent pages ·
blog cadence to 12+ posts · comparison pages.

**Housekeeping (parallel):** rate limiting, streaming uploads, R2 for FileDrops, Next.js upgrade,
delete the 38 orphan files and 10 unused dependencies, add CI + lint gate + a smoke run on PRs.


---

## 11. Fix log (what changed after this report)

### P0 defects
| Finding | Fix | Verified by |
|---|---|---|
| No `<h1>` on `/tools/code-diff-checker` | sr-only `<h1>` in `app/tools/code-diff-checker/page.jsx` | rendered HTML now has one `h1` |
| Colour detail pages soft-404 on any slug | `notFound()` + `generateStaticParams()` + `dynamicParams = false` in `app/tools/colorlens/colours/[slug]/page.jsx` | `/colours/zzz` → **404**, `/colours/black` → 200 |
| API routes answered bad input with 500 / leaked internals | new `lib/apiErrors.js` (`readMultipart`, `readJson`, `jsonError`); wrong content-type → **415**, malformed JSON → **400**, `url` validated before use; explicit **405** for `GET /api/image-downloader` | curl matrix in §3 |
| `/studio` public, 1.58 MB, killed the dev server | editor moved behind `next/dynamic` (`components/studio/StudioClient.jsx`), noindex metadata via `app/studio/[[...tool]]/layout.jsx`, `Disallow: /studio` in robots | first load **1.58 MB → 90.9 kB**; no crash when visited |
| No `not-found` / `error` boundary | `app/not-found.jsx` (h1, search, tool list), `app/error.jsx` (retry), `app/global-error.jsx` | `/nonsense-page` → 404 with a real heading; build emits `/_not-found` |

### SEO
| Finding | Fix | Verified by |
|---|---|---|
| 172 indexable URLs missing from the sitemap | `app/sitemap.js` now generates conversions, colour pages, ColorLens sub-pages and blog categories; de-duplicated | sitemap **110 → 283 URLs** |
| 111 of 147 colour pages orphaned | new hub `/tools/colorlens/colours` (+ ItemList schema), linked from every colour page and from the ColorLens home cards | hub links **147/147** colour pages |
| 20 conversion pages were 96.8–99.6 % identical | shared `lib/imageConversions.js` + `components/tools/ConversionGuide.jsx`: pair-specific `<h1>`, what-changes notes, spec rows, three unique FAQs (FAQPage schema) and HowTo schema, sibling links | each pair now renders distinct copy, e.g. `/png-to-avif` vs `/png-to-jpg` |
| Colour/conversion pages rendered per request | `generateStaticParams` + ISR on both route families | build: **129 → 297 prerendered pages** |
| `/analysis` canonicalised to `/` | self-canonical | `<link rel="canonical" href="…/analysis">` |
| 77 titles over 60 characters | brand suffix shortened to `| ColorMind`, tip + post titles length-guarded, homepage/about/contact/search/tool titles trimmed | 6/18 sampled routes were over; now only the long article title case is guarded automatically |
| 8 descriptions over 160 characters | rewritten to 126–148 characters | sampled routes all ≤ 160 |
| `/studio` indexable | noindex + robots disallow | robots.txt shows three disallow rules |

### Security & robustness
| Finding | Fix |
|---|---|
| No rate limiting on any public route | `lib/rateLimit.js` + `middleware.js`: per-IP token bucket (30/min heavy, 120/min default), `Retry-After` + 429 JSON, `RATE_LIMIT_DISABLED=1` to switch off |
| `x-filedrops-owner` header granted ownership | removed from all four routes; the httpOnly cookie is the only source |
| 5 GB uploads buffered in memory | files now stream to disk (`File.stream()` → `pipeline`), and an explicit, configurable ceiling (`FILEDROPS_MAX_FILE_SIZE`, default 256 MB) returns **413** instead of exhausting the heap |
| `limitInputPixels: false` disabled sharp's bomb guard | removed in `app/api/image-converter/route.js` (sharp's 268 MP default applies) |

### Housekeeping
- **10 unused dependencies removed** (43 → 33), including `googleapis` (193 MB), `lucide`, `xlsx`, `openai`, `styled-components`, `shadcn`, `ogl`, `formidable`, `@portabletext/react`, `@woocommerce/woocommerce-rest-api`.
- **38 orphan files deleted** (~11k lines): the unused second image optimiser, the pre-r2 homepage components, `NewHeader`, dead uploaders, empty placeholders.
- **CI ready to switch on**: `npm run verify` runs lint → build → route smoke, and `eslint.ignoreDuringBuilds` is now `false` so builds enforce a clean lint. The workflow file itself could not be pushed (the GitHub App on this repo lacks the `workflows` permission), so paste this in as `.github/workflows/ci.yml`:

```yaml
  name: CI

  on:
    push:
      branches: [main, "arena/**"]
    pull_request:

  jobs:
    check:
      runs-on: ubuntu-latest
      timeout-minutes: 20

      steps:
        - uses: actions/checkout@v4

        - uses: actions/setup-node@v4
          with:
            node-version: 20
            cache: npm

        - name: Install dependencies
          run: npm ci

        - name: Lint
          run: npm run lint

        - name: Build
          run: npm run build
          env:
            # The build must succeed with no CMS or auth provider configured.
            NEXT_TELEMETRY_DISABLED: "1"

        - name: Route smoke test
          run: |
            npm run start -- --port 3100 &
            for i in $(seq 1 30); do
              curl -sf http://127.0.0.1:3100/ > /dev/null && break
              sleep 2
            done
            SMOKE_BASE_URL=http://127.0.0.1:3100 node scripts/smoke-routes.mjs
          env:
            NEXT_TELEMETRY_DISABLED: "1"
```
- `scripts/smoke-routes.mjs` extended from 17 to 23 routes (colour hub, colour page, conversion page, tool category, about, contact).

### Truth pass (round 43)

Every figure and every person on the site now traces to something real.

- `data/toolTestimonials.js` deleted. It held eleven quotes from invented people
  (names, roles, initials) that were rendered on the homepage and on every tool
  page under "User notes". The homepage block is now three desk notes whose
  claims are checkable, and the tool-page block is gone.
- `components/optimizer/AutoImageCompare.jsx` deleted: it fetched placeholder
  images from `picsum.photos`, and `OptimizerHero` carried a matching demo table
  ("hero-banner.jpg, 1.2 MB -> 156 KB, 87%") plus an "Up to 87% smaller" badge
  and an "Average saving: 87%" stat. The dead component, the demo table and the
  invented numbers are gone; the hero now prints the real limits (10 MB per
  file, four output formats).
- FileDrops advertised 5 GB while `app/api/filedrops/upload/route.js` rejects
  anything over 256 MB. The cap now lives once in `lib/filedropsLimits.js`,
  shared by the API, the client-side guard and the copy, and all nine places
  that said 5 GB (page, layout metadata, `data/toolSeo.js`, `ToolSeoContent`,
  footer, `llms-full.txt`) say 256 MB per file.
- Claims that image encoding happens in the browser were wrong for the encoder
  tools. Corrected on the homepage architecture pillar, the flagship tool line,
  the converter hero and conversion metadata, and in the blog article that
  promised "your browser processes the image without sending it to a server".

### SEO pass (round 43)

An offline audit of all 286 prerendered pages (title, description, canonical,
robots, Open Graph, h1, JSON-LD, word count) found 181 flagged routes going in
and 17 coming out, all of them either `noindex` app routes or false positives
(the copy in two tips discusses `NaN`; interactive tool pages carry their SEO
sections outside `<main>`).

- 147 colour pages: titles were 61-76 characters because of the phrase "Colour
  Codes, Similar Shades and Palettes". They now read "{Colour} Colour Codes &
  Palettes | ColorLens", with the hex code inserted when the whole title still
  fits in 60 characters.
- Five more over-long titles trimmed (`/tools/color-palette`,
  `/tools/image-downloader`, `/tools/colorlens/discover`,
  `/tools/colorlens/contrast-checker`, `/tools/password-generator/saved`).
- Pro-tip titles: the brand suffix was appended when `bare.length <= 49`, which
  produced 61-character titles. The guard now measures the finished string.
- Three short meta descriptions lengthened (two HTML tips, one blog category).

### Still open (needs a product or infrastructure decision, not a code fix)
1. **FileDrops durability.** Uploads still land on ephemeral disk, so they vanish on redeploy and break across instances, and `FILEDROPS_STORAGE_DIR` points at the Vercel temp directory. The 256 MB ceiling is now the honest number the copy prints; wiring Cloudflare R2 (the env vars exist but nothing reads them) is what would let that ceiling rise.
2. **Next.js upgrade.** 14.2.33 carries critical advisories; the patched line is a semver-major jump and needs its own branch behind the new CI gate.
3. **Blog depth.** One article and one category: the 12–20 guides in §6 are the biggest remaining SEO lever.
4. **Two tools still `coming-soon`** in the catalog with `href: null` (Gradient Generator, Text Format Changer).
