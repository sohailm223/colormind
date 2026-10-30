# PixHolm.com — application overview

A code-verified guide to the live product, its architecture, privacy boundaries,
and deployment. Values below reflect this repository as of 26 October 2026.

_Last updated: 26 October 2026 · branch `arena/e7030fbd-colormind` · analyzer health 99/100._

---

## 1. Product

PixHolm.com is a free browser toolkit for creators and developers. It has **11
live tools**; Text Format Changer is listed as coming soon. Most tools work
without an account. Clerk is used for accounts and saved features.

| Principle | Implementation |
| --- | --- |
| Start without an account | The public tools are available signed out; sign-in is used for saved palettes, saved colours, the password Vault, and FileDrops history. |
| Keep local work local | Resizing, colour tools, palette work, gradients, code comparison, and password generation run in the browser. |
| Be clear about server processing | Image Optimizer and Image Converter stream uploads to private, short-lived temporary working directories, process from disk, and stream the result back. Their temporary files are removed after the response finishes or if processing fails. The Image Downloader fetches public URLs on the server. |
| Store only what the feature needs | FileDrops deliberately retains shared files until expiry or deletion. Image conversion work is temporary and is not kept as a long-term copy. |

---

## 2. Live tools

| Tool | Route | Processing and key limits |
| --- | --- | --- |
| **Image Optimizer** | `/tools/image-optimizer` | Server-side Sharp; streamed upload, up to 10 MB per file and 20 files per batch. JPEG, PNG, WebP, and AVIF workflows. |
| **Image Resizer** | `/tools/image-resizer` | Browser Canvas; preset sizes and custom dimensions. The selected image stays in the browser. |
| **Image Downloader** | `/tools/image-downloader` | Server fetches a public page; bounded HTML/assets, 18 assets scanned, up to 120 images listed, and 36 HEAD checks. Redirects and resolved addresses are validated. |
| **Image Converter** | `/tools/image-converter/[conversion]` | Server-side Sharp; each streamed upload is limited to 24 MB. Supports PNG, JPG, WebP, AVIF, and GIF conversions. |
| **ColorLens** | `/tools/colorlens` | Colour name lookup, picker, image picker, palette extraction, discovery, contrast checks, and 147 prerendered colour pages. Signed-in users can save colours and palettes. |
| **Palette Studio** | `/tools/palette-studio` | Generate and tune palettes, check WCAG contrast, share palettes, and export CSS, Tailwind, or SCSS. |
| **Color Palette Generator** | `/tools/color-palette` | Browse and copy curated palettes by category. |
| **Gradient Generator** | `/tools/gradient-generator` | Create layered CSS gradients, use Normal / Transparent / Creative presets, optionally animate, and export CSS. It is linked from the site and promoted on the homepage. |
| **Password Generator** | `/tools/password-generator` | Generate passwords with configurable rules. The optional Vault encrypts saved items with AES-256-GCM and derives keys with scrypt. |
| **FileDrops** | `/tools/filedrops` | Share up to 5 GB per file / 10 GB per drop, in 4 MB chunks, with expiring links, a six-digit receive code, and QR codes. Multi-file drops can be delivered as a ZIP up to the configured ZIP ceiling. |
| **Code Diff Checker** | `/tools/code-diff-checker` | Compare text locally in the browser; nothing is uploaded for the comparison. |

The catalog also lists **Text Format Changer** as coming soon; it has no live route.

---

## 3. Site surfaces

- **Homepage (`/`)** — light, editorial creative-toolkit landing page. The first-paint preview is focused on Gradient Generator; visitors can explore other tool previews. It includes a tool index, product/privacy information, tips, FAQs, and recent articles.
- **Tools index (`/tools`)** and category hubs (`/tools/categories/[category]`).
- **Pro tips (`/pro-tips`)** — topic pages with practical development guidance.
- **Blog (`/blog`)** — local articles plus Sanity CMS content. CMS-provided HTML is sanitized before rendering.
- **Other pages** — `/about`, `/privacy`, `/terms`, `/contact`, `/faqs`, `/testimonials`, and `/search`.
- **Accounts and saved work** — Clerk-backed login/profile, saved palettes/colours, and the password Vault.
- **Sanity Studio** — `/studio`, for editors.
- **Repository analysis** — `npm run analyze:repo` updates the internal report at `data/analysis/repo-analysis.json`. There is intentionally no public `/analysis` page or site navigation link to one.

---

## 4. Architecture

**Stack:** Next.js 16.4.3 App Router, React 19.3.1, Tailwind CSS, shadcn-style UI primitives, and Sanity 6.20.0. The latest production build compiled successfully and generated 333 static pages.

```text
app/                         pages, layouts, proxy-protected API routes
components/                  tool experiences, site chrome, homepage, UI primitives
lib/                         API validation, streaming, FileDrops, CMS, crypto, rate limits
hostinger-filedrops/         PHP implementation of the durable remote FileDrops service
sanity/                      CMS schemas and configuration
data/                        tool catalog, copy, tips, SEO and generated analysis report
scripts/                     route smoke, repository analyzer and PHP self-test
 tests/                      Node built-in unit tests
```

- `proxy.js` applies API rate limiting and blocks local FileDrops storage endpoints on Vercel serverless deployments. The read-only limits endpoint remains available.
- `lib/streamMultipartImage.mjs` streams multipart image uploads to private temporary files with request and file-size limits. Sharp reads the input path; output files are streamed back. Cleanup runs on errors and when the response stream closes.
- `lib/publicUrlSafety.mjs` provides shared HTTP(S), credential, DNS, and private-address validation for server-side image URL fetching.
- `lib/api/validation.mjs`, `lib/apiErrors.js`, and `lib/filedropsServer.js` centralize commonly reused request, error, FileDrops bundle, and owner-token helpers.

---

## 5. FileDrops and deployment storage

The browser uses the same init → chunk → complete upload contract with either backend. The built-in Next.js API stores files on a filesystem; `FILEDROPS_STORAGE_DIR` can select a persistent location for self-hosted deployments. Its `os.tmpdir()` fallback is intended only for local or otherwise ephemeral use.

**On Vercel, local FileDrops storage APIs are blocked.** The FileDrops client defaults to the durable PHP backend at `https://filedrop.pixholm.com` in production (or uses `NEXT_PUBLIC_FILEDROPS_API_BASE` when explicitly configured). The PHP source lives in `hostinger-filedrops/` and is deployed to the remote host's document root. Do not direct production traffic to the local Node store on a serverless filesystem.

The built-in limits are shared in `lib/filedropsLimits.js`: 5 GB per file, 10 GB per drop, 4 MB chunks, 8 MB single-shot threshold, and bounded previews/ZIP generation. Receive codes are short-lived; the owner token is a secret and owner-only operations require it.

---

## 6. Security and privacy controls

- Image multipart uploads are size-limited and streamed rather than materialized as full JavaScript buffers. Temporary work directories are removed after the response or on failure.
- Server-side URL fetches accept only HTTP(S), reject embedded credentials and private/local addresses, and validate redirect targets before following them.
- `proxy.js` rate-limits API routes. The in-memory limiter is appropriate for a single instance; a multi-instance deployment should use a shared rate-limit store.
- FileDrops local storage APIs are blocked on Vercel; production uses the durable remote backend.
- Sanity HTML is sanitized with an allowlist before it reaches `dangerouslySetInnerHTML`.
- Vault items use AES-256-GCM; keys are derived with scrypt for new records, while legacy encrypted rows remain readable.
- Dependency overrides pin patched transitive packages without downgrading Sanity. `npm audit --audit-level=moderate` currently reports zero vulnerabilities.

---

## 7. Quality gates and current health

| Check | Command | Latest result |
| --- | --- | --- |
| Unit tests | `npm test` | 21 passed, 0 failed |
| Lint | `npm run lint` | 0 errors, 9 warnings |
| Production build | `npm run build` | Success; 333 static pages generated |
| Dependency audit | `npm audit --audit-level=moderate` | 0 vulnerabilities |
| Repository analysis | `npm run analyze:repo` | **99/100**; 19 findings resolved, 1 low-severity finding open; 0 unreachable files and 0 unused direct dependencies |
| FileDrops PHP checks | `npm i --no-save @php-wasm/node && node scripts/filedrops-php-selftest.mjs` | 106 passed, 0 failed |
| Combined gate | `npm run verify` | Tests, lint, build, and route/sitemap smoke checks |

The one analyzer finding still open is `home-payload`: the built homepage HTML is approximately 308 KB, above the analyzer's 250 KB target. It is a performance opportunity, not a failed build.

---

## 8. Environment and hosting

See `.env.example` for the complete variable list. The main deployment values are:

- `NEXT_PUBLIC_SITE_URL` — defaults to `https://www.pixholm.com`.
- `NEXT_PUBLIC_FILEDROPS_API_BASE` — optional remote PHP backend override; production defaults to `https://filedrop.pixholm.com`.
- `FILEDROPS_STORAGE_DIR` — filesystem root for self-hosted local storage; use only a persistent volume.
- Sanity, Clerk, and `PASSWORD_VAULT_SECRET` credentials/settings.

The website is built as a Next.js app for Vercel. The PHP FileDrops service must be deployed separately to its durable host. Never rely on Vercel's local filesystem for FileDrops persistence.
