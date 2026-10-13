# ColorMind.space — application summary

A complete description of what the app is, what it does, how it is built, and
where it stands today. Everything below is taken from the code in this
repository, not from ambition: where a limit is stated, it is the value the
running code enforces.

_Last updated: September 2026 · branch `arena/01a0c87c-colormind` · health 74/100._

---

## 1. What it is

ColorMind.space is a **free browser toolkit**: ten utilities for images, colour,
security and code, plus a knowledge base of 80 pro tips and a blog. Every tool
works without an account; two of them optionally keep your data if you sign in.

The product decisions that shape everything else:

| Decision | Where it shows up |
| --- | --- |
| **No account to start** | Every tool is usable signed out. Clerk gates only the Vault and the FileDrops dashboard. |
| **Work stays near the user** | Colour tools, resizer, diff checker and password generation run entirely in the browser (Canvas APIs). The encoder tools (optimizer, converter, downloader) run on the server, in memory, and return the result without storing it. |
| **Nothing is kept by default** | Conversions and optimizations are not written to disk. Only FileDrops stores files, and only until the drop expires or is deleted. |
| **The page is the artefact** | Minimal marketing copy; the tool is the content. |
| **Numbers come from the code** | Size limits, contrast ratios, expiry windows and stats all read from the modules that enforce them. |

---

## 2. The ten tools

### Image (4)

| Tool | Route | Runs | Limits |
| --- | --- | --- | --- |
| **Image Optimizer** | `/tools/image-optimizer` | Server (sharp), in memory | 10 MB per file, 20 files at once. JPG · PNG · WebP · AVIF. Side-by-side before/after, quality ladder per format. |
| **Image Resizer** | `/tools/image-resizer` | Browser (Canvas) | 30 presets (social, ads, ecommerce, web) plus custom. Files never leave the tab. |
| **Image Downloader** | `/tools/image-downloader` | Server | Scans a public page: ≤ 2.5 MB of HTML, ≤ 3.5 MB per asset, 18 assets scanned, 120 images listed, 36 head checks. |
| **Image Converter** | `/tools/image-converter/[conversion]` | Server (sharp), in memory | 24 MB per file, 10 files. 20 prerendered conversion paths (PNG↔JPG↔WebP↔AVIF→GIF). |

### Colour (3)

| Tool | Route | What it does |
| --- | --- | --- |
| **ColorLens** | `/tools/colorlens` | Names colours from a picker, hex code or uploaded image, against a 147-name library. Sub-tools: picker, image picker, palette extractor, discover, contrast checker, and **147 prerendered colour pages** (`/tools/colorlens/colours/[slug]`). Saved palettes for signed-in users. |
| **Palette Studio** | `/tools/palette-studio` | Generation with lock/reroll per swatch, live WCAG contrast, export to CSS, Tailwind and SCSS, shareable palette URLs. |
| **Color Palette Generator** | `/tools/color-palette` | Curated palettes by category — browse and copy, no generation settings to learn. |

### Security (2)

| Tool | Route | What it does |
| --- | --- | --- |
| **Password Generator** | `/tools/password-generator` | Configurable rules, instant copy. Signed in, it saves into the **Vault**: AES-256-GCM per item, key derived from `PASSWORD_VAULT_SECRET` via scrypt (legacy SHA-256 rows still decrypt). |
| **FileDrops** | `/tools/filedrops` | Send files as a link that expires. Chunked upload, 5 GB per file, 10 GB per drop, ≤ 50 files, 4 MB parts, multi-file drops delivered as one streamed ZIP (up to 512 MB, then per-file links), 3 downloads per drop, expiry 1/5/7 days, plus a **six-digit receive key** and QR code so a phone needs no link. Owner dashboard: stats, search, delete. |

### Developer (1)

| Tool | Route | What it does |
| --- | --- | --- |
| **Code Diff Checker** | `/tools/code-diff-checker` | Local line diff of two versions of a file, keeps the last two comparisons. Nothing is uploaded. |

Two more are visible in the catalogue as **coming soon** and have no route yet:
Text Format Changer (Text) and Gradient Generator (Design).

---

## 3. Beyond the tools

- **Home (`/`)** — the "Second Edition" cover: a printed-page layout with a live
  tool window. The reader sets the ink (five themes: Sage Press, Saffron
  Dispatch, Cobalt Quarterly, Clay & Rose, Absinthe) and the whole page
  re-typesets through CSS variables, with contrast ratios computed live. Sections:
  cover, marquee, By the numbers, Fast/Private, The Index (ten tools with
  specimen plates), Set the ink, Notes from the desk, On the bench (two
  extensions in development), Pro tips (by discipline), Questions, Blog, footer.
- **Pro tips (`/pro-tips`)** — 80 hand-written tips across 7 disciplines
  (Next.js 11, React 12, JavaScript 8, CSS 17, WordPress 16, Performance 8,
  HTML 8). One long read plus two short ones per shelf; code printed as a
  terminal block.
- **Blog (`/blog`)** — six articles plus category pages. Written as React
  components in `content/blog/`, merged with whatever the Sanity CMS returns
  (CMS wins per slug), so the blog is complete with or without a CMS. Each
  article carries its own FAQ, which feeds both the visible accordion and the
  `FAQPage` schema.
- **Tools index (`/tools`)** and **category hubs** (`/tools/categories/[category]`)
  — the full catalogue with per-tool figures.
- **Docs pages** — `/about`, `/privacy`, `/terms`, `/contact`.
- **Search (`/search`)** — site search over tools, tips and articles.
- **Account** — `/login`, `/signup`, `/profile`, `/reset-password` (Clerk), with
  the Vault (`/tools/password-generator/saved`), saved colours
  (`/tools/colorlens/saved-palettes`) and FileDrops history behind the same
  session.
- **Studio (`/studio`)** — embedded Sanity Studio for the content editors.
- **Analysis (`/analysis`)** — internal dashboard rendering the repository
  health report (see §7).

---

## 4. Architecture

```
Next.js 14 (App Router) · React 18 · Tailwind · shadcn-style primitives
├── app/                     40 pages, 27 API routes
│   ├── page.js              the cover (renders components/home-v2/EditorialCover)
│   ├── tools/…              one directory per tool + shared shell
│   ├── blog/, pro-tips/     content routes
│   └── api/                 image, colour, vault and filedrops endpoints
├── components/              51 components (chrome, tools, home, ui primitives)
├── lib/                     34 modules (limits, storage, crypto, rate limit, blog, vault)
├── data/                    tools catalogue, pro tips, FAQs, SEO copy, analysis report
├── content/blog/            articles as components + their metadata
├── sanity/                  CMS schemas (posts, categories, palettes, drops, vault items)
└── scripts/                 smoke routes, repo analyzer, FileDrops PHP self-test
```

**Runtime shape**

- `components/SiteChrome.jsx` chooses the shell by route: tool pages get the
  icon rail (`ToolSidebar`) instead of the marketing header; everything else gets
  `Header` + footer. Both carry search and the account control.
- **Phones behave like an app**: a fixed bottom tab bar (Tools · FileDrops ·
  Blog · Pro Tips) hidden on auth and studio routes, notch-safe padding on both
  bars, a web manifest, `overscroll-behavior: none`, and a press layer for
  touch. The same site renders desktop chrome from `lg` up.
- **The header account control is ours, not Clerk's**: a server-rendered link to
  `/login` that Clerk upgrades to the avatar menu once it reports a session — so
  the control exists in the HTML even before any third-party script loads.

**Third-party services**

| Service | Used for |
| --- | --- |
| Vercel | Hosting the site (`www.colormind.space`), analytics and speed insights |
| Sanity | Blog posts, categories, palettes, FileDrops and vault records for editors |
| Clerk | Accounts, sessions, profile; gates the Vault and the dashboard |
| Hostinger | The FileDrops PHP store at `filedrop.colormind.space` |
| Google Tag Manager | `GTM-T7PQ7KCS`, plus a no-JS fallback |

---

## 5. FileDrops in detail

The most involved subsystem, and the only one with two backends.

**Browser flow.** `upload-init` → `upload-chunk` (4 MB parts, retried with
backoff, resumable from localStorage) → `upload-complete`. Every remote upload is
chunked, whatever its size, because init/chunk/complete is the contract both
stores share. Progress is per file and overall; a dropped connection costs only
the chunks still in flight.

**Two stores, one API.**

| | Built-in (Next.js) | Hostinger (PHP) |
| --- | --- | --- |
| Location | `FILEDROPS_STORAGE_DIR` on the server | `filedrop.colormind.space` |
| Files | `hostinger-filedrops/*.php` in this repo (14 files) | same files, uploaded to the subdomain |
| Tested by | Node path verified to 5 GB, sha-exact, Range 206/416, ZIP CRC | `scripts/filedrops-php-selftest.mjs` — 106 checks through php-wasm 8.3 |

**Limits** (identical in both stores and in `lib/filedropsLimits.js`): 5 GB per
file · 10 GB per drop · ≤ 50 files · 4 MB parts · 8 MB single-shot threshold ·
512 MB ZIP ceiling · 32 MB preview ceiling · 3 downloads · 7 day maximum expiry ·
10 minute receive key.

**Ownership.** The first upload issues a 256-bit owner token; the workspace keeps
it in `localStorage` and sends it as `X-FileDrops-Owner`. Owner endpoints compare
it with `hash_equals` and only ever read records carrying it. Receive keys are
single-use — redeeming one deletes it before the redirect, so a key read aloud
cannot be replayed.

---

## 6. Limits, security and privacy

| Area | What is in place |
| --- | --- |
| Upload ceilings | Enforced in the browser, in the API routes, and in the PHP store from the same constants. |
| Rate limiting | In-memory token bucket in middleware, covering all 27 API routes; chunked FileDrops uploads get their own generous bucket. |
| Vault | AES-256-GCM per item; scrypt key derivation from `PASSWORD_VAULT_SECRET`; reveal is a separate authenticated route. |
| Owner isolation | FileDrops owner tokens (above). |
| HTTPS | Enforced on FileDrops downloads; the site is served over HTTPS with HSTS at the platform level. |
| SEO | 290 sitemap URLs (154 colour, 20 conversion, 88 pro tips, 10 blog, static pages), canonicals on 30 routes, JSON-LD for WebSite, Organization, SoftwareApplication, Service + OfferCatalog, BlogPosting, FAQPage and BreadcrumbList, plus `llms.txt` / `llms-full.txt`. |
| Not indexed | Account pages, studio, and result URLs; the retired blog slug redirects to the article that replaced it. |

---

## 7. Quality gates and current health

| Gate | Command | Current |
| --- | --- | --- |
| Lint | `npm run lint` | 0 errors, 17 warnings (existing `<img>` and hook-deps notices) |
| Build | `npm run build` | 304/304 pages, exit 0 |
| Route smoke | `node scripts/smoke-routes.mjs` | 23/23 OK |
| Repo health | `npm run analyze:repo` | **74/100**, 12 findings resolved, 8 open |
| FileDrops PHP | `node scripts/filedrops-php-selftest.mjs` | 106/106 checks |

**Repo size:** 214 tracked files, 41,586 lines, 40 pages, 27 API routes,
46 client components, 0 unused dependencies, 2 unreachable files (298 lines).

**The 8 open findings**, from `data/analysis/repo-analysis.json`:

| Severity | Finding | What it means |
| --- | --- | --- |
| High | `upload-buffer-in-memory` | Image endpoints read the whole upload into memory before sharp sees it. |
| High | `next-cve` | The pinned Next.js 14.2.35 still carries advisories only a major upgrade clears. |
| Medium | `filedrops-local-disk` | The built-in store writes to local disk (fine on a VPS, not on serverless). |
| Medium | `api-duplication` | Request-validation helpers are copy-pasted across routes. |
| Medium | `no-tests-no-ci` | No unit tests; GitHub rejects workflow files from this repo. |
| Low | `cms-html-injection` | CMS HTML rendered with `dangerouslySetInnerHTML`. |
| Low | `route-duplication-filedrops` | Bundle reads repeated across FileDrops handlers. |
| Low | `sanity-toolchain-advisories` | Sanity studio toolchain advisories (studio-only surface). |

---

## 8. Deployment

| Piece | Where | How |
| --- | --- | --- |
| Website | Vercel → `www.colormind.space` | Deploy this branch/`main`; framework preset Next.js, build `npm run build`. |
| FileDrops store | Hostinger → `filedrop.colormind.space` | Upload everything in `hostinger-filedrops/` into the subdomain's document root (hPanel File Manager or FTP). Verify with `/limits.php`. |

**Environment variables** (see `.env.example`): site URL, Sanity project/dataset
tokens, Clerk keys, `PASSWORD_VAULT_SECRET`, `FILEDROPS_STORAGE_DIR`,
`NEXT_PUBLIC_FILEDROPS_API_BASE=https://filedrop.colormind.space`,
`FILEDROPS_MAX_FILE_SIZE=5368709120`, `FILEDROPS_MAX_DROP_SIZE=10737418240`,
`FILEDROPS_CHUNK_SIZE=4194304`, optional rate-limit and Sanity timeout overrides.

If `NEXT_PUBLIC_FILEDROPS_API_BASE` is set but the PHP store is not uploaded,
every FileDrops upload fails — the store must be deployed for that tool to work
in production.

---

## 9. Known gaps and next moves

1. **Deploy** — the live site is serving an older build: the header login fix, the
   hero change and the five blog articles are all in this branch, not yet on
   `www.colormind.space`.
2. **FileDrops store** — the PHP package is written and tested, but must be
   uploaded to Hostinger before the live tool works.
3. **Content levers not yet pulled** — inbound links to the 147 colour pages
   (most are only reachable from their hub), the 20 conversion pages already in
   the sitemap but thinly linked, and blog depth (six articles).
4. **Code health** — the two high findings above are the honest next step:
   stream image uploads instead of buffering them, and plan the Next.js upgrade.
5. **Tests** — `no-tests-no-ci` remains open; the smoke script and the analyzer
   are the current substitutes, and the FileDrops self-test shows the pattern
   worth extending.
