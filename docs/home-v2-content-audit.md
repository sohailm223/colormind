# /home-v2 — content audit

> **Status.** The minimum cut of §4 was implemented and then partly reversed on
> request: the marquee, the stats band, the colour section and the testimonials
> are back, and two sections were added (upcoming extensions, an overhauled FAQ).
> Only "Why ColorMind.space" stays folded into the engine, where its two unique
> reasons now sit as an addenda row. The page order is:
>
> hero (+ marquee) → By the numbers → Fast in your browser (engine + Why) →
> The Index → Set the ink → Notes from the desk → Two extensions, in the build →
> Pro tips → Questions → Notebook → colophon.

Counted from the rendered page (`curl /home-v2`, September 2026) and from the data modules it imports.
The question this answers: **what does the page actually need, and what is being printed more than once.**

---

## 1 · What repeats, by the numbers

| Thing | Printed | Where |
| --- | --- | --- |
| The ten tool names | **30 slots** | Marquee (10 tools × 2 passes = 20), The Index (10 rows), footer Tools column (10 links) |
| The three flagship tools | **6 slots** | Hero window tabs (3), header nav (3, from `xl`) |
| "No account" | **7×** | Hero kicker · hero headline · hero credit line · Why card 02 · an FAQ answer · colophon · footer line |
| Tool-name mentions in body text | Image Optimizer **11**, FileDrops **13**, Password Generator **8**, Palette Studio **8**, ColorLens **7**, the other five **6 each** | — |
| Pro tips (6 disciplines) | **3 places** | Tips section, footer Pro Tips column (7 links), and the front page's own Pro Tips hub |
| Blog | **3 places** | Notebook section on /home-v2, footer "From the blog", footer bottom bar — plus the front page's own blog block |
| FAQs | **2 pages** | /home-v2 Questions and the front page FAQ render the same `data/homeFaqs.js`, byte for byte |
| "knowledge base" | 3× | Tips aside, discipline link, browse button |

## 2 · The overlap that matters most: 02 and 03 argue the same case

| 02 · Fast in your browser. Private by default. | 03 · Why ColorMind.space |
| --- | --- |
| 01 Local performance — 100% client-side processing | 01 Local by default — work runs in the tab |
| 02 Zero friction — no sign-up and no paywalls | 02 No account, no tiers — tools open straight away |
| 03 Absolute privacy — your files stay on your device | 04 Numbers on the label — limits are printed |
| 04 Developer ready — production-grade exports | 03 One job per page — nothing to configure |

Two four-item lists, four of the eight items making the same claim. This is the single biggest
duplication on the page, and the reason the middle of the page feels long.

## 3 · Verdict, section by section

| Section | Verdict | Why |
| --- | --- | --- |
| Hero (headline + live window) | **Keep** | The one place the three primary tools need to be. Already carries the claim that the whole toolbox rests on. |
| 01 By the numbers (10 / 4 / 0 / 256) | **Merge or cut** | "0 accounts" repeats the hero's "No account". The four figures could live as a strip inside the hero window or be dropped. |
| 02 Fast in your browser. Private by default. | **Keep — absorb 03** | The four pillars are the strongest argument on the page; they already cover 03's points. |
| 03 Why ColorMind.space | **Merge into 02** | Duplicated claims (see the table above). |
| 04 The Index (10 rows + plate) | **Keep** | The canonical list — the only place all ten tools are *navigable* rather than decorative. |
| 05 Set the ink (5 inks + specimen + bands) | **Decide** | It is the page's only interactive colour feature and it re-inks the whole cover, but colour is no longer in the primary-tool story you set (image · file share · vault). Keep as personality, or fix one ink and cut ~1 screen. |
| 06 Notes from the desk (3 quotes) | **Trim** | Social proof is required; three quotes is one too many against a tight page. Two, or one with a larger set. |
| 07 Pro tips, by discipline | **Keep** | You singled this out as important; it is also the only place the knowledge base is represented. |
| 08 Questions (7 FAQs) | **Keep, one source** | Required for search (`FAQPage` schema on `/`). Fine while /home-v2 is private; dedupe the day it replaces `/`. |
| Notebook (blog) | **Keep** | New, and the only editorial signal on the page. |
| Colophon | **Trim text** | "No account required · no ads · FileDrops expire…" is a third restatement. |
| Marquee | **Cut or halve** | Ten tool names × 2 passes for decoration only — the purest repetition on the page. |

## 4 · What is genuinely required (minimum viable cover)

1. **Hero** — headline, the claim, and the three primary tools in the live window.
2. **Fast in your browser. Private by default.** — the argument, four pillars (with Why merged in).
3. **The Index** — all ten tools, navigable.
4. **Pro tips, by discipline** — the knowledge base.
5. **Questions** — the FAQ, with schema.
6. **Notebook** — the blog.
7. **Colophon** — links and the legal line.

Cutting the marquee, the stats band, Why-as-its-own-section, one testimonial and the repeated
"no account" lines removes roughly **two screens** of scrolling without losing a single fact.

## 5 · Cross-page duplication (after the promotion)

**Promoted.** `/` now redirects to `/home-v2` (307, `next.config.js`), the route is indexable and
self-canonical, `app/sitemap.js` lists `${SITE_URL}/home-v2` first, and the old front-page
composition (`app/page.js`) is retired — its components are still in the repo but render nowhere.
The duplication below therefore lives in the footer only, and the questions answered "on the day"
are now settled:

- FAQs: one source (`data/homeFaqs.js`), rendered once — the retired page's FAQ block is gone.
- Pro tips: the hub on the old `/` is gone with it; the cover reprints 3 tips per discipline from
  `data/homeProTips.js`, still against the deeper `/pro-tips` pages.
- Blog: the cover keeps its Notebook section; the footer still repeats three posts. That is now the
  only page-level repeat left to consider.
- Extensions: the section lives on the cover, not in the footer — as decided here.

## 6 · One-line answer

**Required:** hero, engine (02, with 03 folded in), index, pro tips, FAQ, blog, colophon.
**Duplicated:** the ten tools (3×), "no account" (7×), four of the eight arguments (02 vs 03),
pro tips and blog (section + footer + the other page), and the FAQ across both pages.
