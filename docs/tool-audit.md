# Tool audit — every tool page

Checked September 2026 against the running app: every tool route was fetched and
parsed (HTTP status, server-rendered HTML), every tool component was read, and
the shared furniture (headers, shells, notices) was inspected. Numbers below are
counted, not estimated.

## 1. Summary

| Tool | Route(s) | Source | Surface | Headings | Inputs | Notices | Verdict |
|---|---|---|---|---|---|---|---|
| Image Optimizer | `/tools/image-optimizer` | `ImageOptimizerNew` (2 277 lines) | flat workspace | default | labelled | toasts | **Solid** |
| Image Resizer | `/tools/image-resizer` | page (1 706) | flat workspace | default | labelled | toasts | **Needs work** (dead markup) |
| Image Converter | `/tools/image-converter/[conversion]` | `ImageConverter` (1 288) | flat page | default | labelled | toasts | **Solid** |
| Image Downloader | `/tools/image-downloader` | `ImageDownloader` (605) | flat page | default | labelled | toasts | **Needs work** (thin results UI) |
| FileDrops | `/tools/filedrops` (+ `/[token]`) | page (1 399) | flat workspace | default | labelled | toasts | **Solid** (remote API gated) |
| Password Generator | `/tools/password-generator` (+ `/saved`) | page (696) | hero shell | default | labelled | toasts | **Solid** (vault needs env) |
| ColorLens | `/tools/colorlens` + 6 sub-routes | `ColorLensTool` (1 328) | flat page | default | labelled | copy → toasts | **Needs work** (monolith) |
| Colour Palette | `/tools/color-palette` | `ColorPaletteExplorer` (626) | hero shell | default | labelled | copy → toasts | **Thin** |
| Palette Studio | `/tools/palette-studio` | `PaletteStudio` (378) | hero shell | default | labelled | copy → toasts | **Thin** |
| Code Diff Checker | `/tools/code-diff-checker` | `CodeDiffChecker` (810) | flat page | default | labelled | copy → toasts | **Solid** |
| Text Format Changer | — | none | — | — | — | — | **Not built** (`status: coming-soon`, `href: null`) |
| Gradient Generator | — | none | — | — | — | — | **Not built** (`status: coming-soon`, `href: null`) |

All ten live routes return **200**; `smoke:routes` is 16/16; lint is clean apart
from the pre-existing `<img>` warnings.

## 2. Fixed in this pass

**Surfaces.** The patterned hero (34px grid + green radial wash) is gone from
every tool surface — the pages above all render on the flat cream page now, with
the wash overlays deleted and the old positioning context kept inline.

**Headings.** 55 headings across 18 tool files dropped `font-bold`,
`font-black`, `font-semibold` and `font-medium`. They fall back to the heading
face at weight 400, which is the only weight that serif is cut for.

**Notices → shadcn toasts.** `sonner` is installed, wrapped in
`components/ui/sonner.jsx` (shadcn's Toast surface, styled as an editorial card)
and mounted once in `app/layout.js`. Every notice now reports through it:

- the global copy event (`lib/clipboard` → `CopyStatusToast`), so all colour,
  link and code copies across every tool toast,
- the optimizer's own 16 `addToast` call sites (its bespoke toast stack and the
  duplicate copy inside `ImageOptimizer.jsx` are gone),
- FileDrops: upload errors, receive-key errors and "starting download...",
- Image Converter, Image Downloader, Image Resizer: validation and fetch errors,
- Saved palettes and Saved passwords: their two hand-rolled floating pills.

Deliberately still inline, because they are not notices: per-file conversion
errors (`ImageConverter` detail panel), static warnings that are always true
(JPG transparency, vault setup), field-level rules next to their field
(FileDrops receive-key hint), and per-item status chips.

**Header chrome.** `ToolPageHeader` and `ToolHeroShell` were carrying emerald
chrome and `bg-white/76` pills that no longer matched anything; both now use the
sage accent, `bg-primary/10` labels and the shared chip/stat language, so
password generator, palette studio, colour palette and image resizer match the
FileDrops/optimizer masthead.

## 3. What still needs work (by priority)

### P1 — correctness or dead weight

1. **Image Resizer: hidden duplicate panels.** Two `<div className="hidden"
   aria-hidden="true">` blocks (around lines 1509 and 1638) contain a whole
   second "Resize settings" panel with the same buttons and handlers as the live
   one. ~130 lines that never render. Either delete them or wire the intended
   mobile/desktop split.
2. **FileDrops: the receive routes are no longer gated — resolved.** The store
   now carries `receive.php` (redeem a key) and `code.php` (issue or re-issue
   one), and `upload-complete.php` attaches a key to every finished drop. The
   workspace points the QR code and the typed key at `receive.php`, asks the
   store for a key whenever a drop arrives without one, and uploads to a remote
   store in parts, which is the only upload path proven against both stores.
3. **Password Generator vault and ColorLens saved palettes need Sanity write
   access** (`SANITY_API_WRITE_TOKEN`). Without it the pages render an amber
   explanation and saving silently degrades to guest mode.
4. **ColorLens has a dead dark theme.** 117 `dark:` classes exist in
   `ColorLensTool`, `darkMode: ["class"]` is configured, and nothing ever adds
   the `dark` class to `<html>` — so none of it can activate. Either add the
   toggle or strip the classes.

### P2 — design and structure

5. **ColorLens is one 1 328-line component serving 7 routes** (hub, picker,
   image picker, discover, contrast checker, palette extractor, colour detail).
   It is the biggest tool surface and the hardest to change. Split it into a
   shell + per-route bodies, and give the hub page the same masthead the other
   tools use.
6. **Palette Studio (378 lines) and Colour Palette (626) are the thinnest
   tools.** Both are built on the shared hero shell and have a single input
   each. The `/home-v2` extensions section promises the colour picker, so
   Palette Studio is the tool most likely to be visited next — it needs a real
   content area (saved palettes, export history, contrast checks) rather than a
   single card.
7. **Image Downloader's result area is minimal** for a scanning tool: no
   per-image size, no "select all by type", no persisted scan state, and the
   scan dies on pages that block cross-origin reads.
8. **Tools directory and category pages** (`/tools`, `/tools/categories/…`) use
   `ToolsDirectoryView`; they inherit the flat surface now but still show
   "coming soon" entries with no explanation of what is coming.

### P3 — hygiene

9. **Dead components and dependencies.** `BulkImageUploader`, `CsvProductImporter`,
   `WooUploader` and the legacy `ImageOptimizer` are unreferenced;
   `analyze:repo` still reports 30 unreachable files (8 257 lines) and 10 unused
   dependencies (226 MB).
10. **`<img>` warnings** on preview thumbnails (converter ×5, downloader ×5,
    optimizer ×2, FileDrops ×1 QR). Blob and data URLs must stay `<img>`;
    the static ones could move to `next/image`.
11. **`filedrops/[token]`, `colorlens/saved-palettes` and
    `password-generator/saved`** are secondary surfaces with less traffic; they
    got the toast and heading treatment but no independent design review yet.

## 4. How to re-run this audit

```bash
npm run smoke:routes      # 16 route checks incl. every tool page
npm run analyze:repo      # dead files, unused deps, health score
npx next lint             # errors must stay at zero
for r in /tools /tools/image-optimizer /tools/filedrops …; do
  curl -s -o /dev/null -w "$r %{http_code}\n" "http://127.0.0.1:3000$r"
done
```

Tool routes that must stay green: `/tools`, `/tools/code-diff-checker`,
`/tools/color-palette`, `/tools/colorlens` (+ picker, discover, contrast-checker,
image-picker, palette-extractor, saved-palettes, colours/[slug]),
`/tools/filedrops`, `/tools/image-converter/[conversion]`,
`/tools/image-downloader`, `/tools/image-optimizer`, `/tools/image-resizer`,
`/tools/palette-studio`, `/tools/password-generator` (+ saved).
