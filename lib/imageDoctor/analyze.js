/*
 * PixVitals rule engine and scoring.
 *
 * Input: extracted pages (see extract.js) plus measured fetch results per
 * image URL. Output: issues with evidence, per-category scores, and the
 * merged image inventory the UI renders.
 *
 * Labels follow the PRD: FAIL = deterministic evidence, WARN = heuristic,
 * REVIEW = needs a human and never moves the score. Anything the static
 * scanner cannot observe (rendered layout, measured LCP, crops) is listed
 * under `notAssessed` by the caller rather than guessed here.
 */

import { platformFixHint } from "./detect.js";

export const SEVERITY_WEIGHTS = { critical: 15, high: 8, medium: 3, low: 1 };
const CONFIDENCE = { FAIL: 1, WARN: 0.5, REVIEW: 0 };
const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${Math.round(bytes)} B`;
};

const filenameOf = (url) => {
  try {
    const path = new URL(url).pathname;
    return decodeURIComponent(path.split("/").pop() || "");
  } catch {
    return "";
  }
};

const GENERIC_ALTS = new Set([
  "image", "photo", "picture", "graphic", "img", "banner", "icon", "logo image",
  "placeholder", "untitled", "image description", "alt text", "text",
]);

const isFilenameLikeAlt = (alt) =>
  /\.(jpe?g|png|gif|webp|avif|svg)\s*$/i.test(alt) ||
  /^(img|dsc|pxl|image|screenshot)[_\-\s]?\d+/i.test(alt.trim());

const isWeakFilename = (name) => {
  const base = name.replace(/\.[a-z0-9]+$/i, "");
  return (
    /^(img|image|dsc|pxl|mvimg|screenshot|untitled|photo|pic|download)[_\-]?\d{2,}/i.test(base) ||
    /^[0-9a-f]{16,}$/i.test(base) ||
    /^\d{4,}$/.test(base)
  );
};

/* A draft suggestion only — it is always labelled needs_review and is never
   presented as ready to publish (PRD §4). Built from the filename words and
   the nearest heading; decorative images should get alt="" instead. */
const GENERIC_FILENAME_WORDS = new Set([
  "hero", "banner", "image", "img", "main", "top", "photo", "pic", "picture", "graphic", "bg", "background",
]);

const draftAltSuggestion = (occurrence) => {
  const words = filenameOf(occurrence.src)
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\d+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const meaningful = words
    .split(" ")
    .filter((word) => word && !GENERIC_FILENAME_WORDS.has(word.toLowerCase()))
    .join(" ");
  /* A descriptive multi-word filename beats page furniture; a bare "hero.jpg"
     says nothing, so the section heading is the better draft there. */
  const base =
    meaningful.split(" ").filter(Boolean).length >= 2
      ? meaningful
      : occurrence.nearbyHeading || meaningful || words;
  if (!base) return null;
  return base.charAt(0).toUpperCase() + base.slice(1);
};

const cacheMaxAge = (cacheControl) => {
  if (!cacheControl) return null;
  const value = cacheControl.toLowerCase();
  if (value.includes("no-store") || value.includes("no-cache")) return 0;
  const match = value.match(/max-age=(\d+)/);
  return match ? Number(match[1]) : null;
};

export function analyzeScan({ pages, fetches, platform = null }) {
  const issues = [];
  let issueSeq = 0;
  const addIssue = (issue) => {
    issueSeq += 1;
    /* platform-specific remedy appended where the platform changes the fix */
    const hint = platform?.id ? platformFixHint(platform.id, issue.ruleId) : null;
    issues.push({
      id: `issue-${issueSeq}`,
      estBytesSaved: 0,
      ...issue,
      fix: hint ? `${issue.fix} ${hint}` : issue.fix,
    });
  };

  const fetchOf = (url) => fetches.get(url) || null;

  /* duplicate binary groups (same bytes, different URLs) */
  const hashGroups = new Map();
  for (const [url, fetched] of fetches) {
    if (!fetched?.hash) continue;
    if (!hashGroups.has(fetched.hash)) hashGroups.set(fetched.hash, []);
    hashGroups.get(fetched.hash).push(url);
  }
  const duplicateUrls = new Map();
  for (const urls of hashGroups.values()) {
    if (urls.length < 2) continue;
    const [first, ...rest] = urls;
    for (const extra of rest) duplicateUrls.set(extra, first);
  }

  /* same alt text reused across different images (near-certain boilerplate) */
  const altReuse = new Map();
  for (const page of pages) {
    for (const occurrence of page.images) {
      if (occurrence.alt && occurrence.alt.trim().length > 3) {
        const key = occurrence.alt.trim().toLowerCase();
        if (!altReuse.has(key)) altReuse.set(key, new Set());
        altReuse.get(key).add(occurrence.src);
      }
    }
  }

  const referencedImages = new Map();
  for (const page of pages) {
    (page.jsonLdImages || []).forEach((url) => referencedImages.set(url, "JSON-LD structured data"));
    (page.metaImages || []).forEach((url) => {
      if (!referencedImages.has(url)) referencedImages.set(url, "an og:image / twitter:image meta tag");
    });
  }
  for (const [url, source] of referencedImages) {
    const fetched = fetchOf(url);
    if (fetched && !fetched.ok) {
      addIssue({
        ruleId: "SEO-009",
        category: "seo",
        severity: "medium",
        label: "FAIL",
        title: "Referenced share/structured-data image is unreachable",
        imageUrl: url,
        pageUrl: pages[0]?.url || "",
        evidence: `${source} references this image but fetching it returned ${fetched.status || fetched.error || "an error"}.`,
        fix: "Point the reference at a live, crawlable URL with the dimensions the target feature expects (1200×630 is the safe social-card size).",
      });
    }
  }

  for (const page of pages) {
    let pageBytes = 0;
    const countedOnPage = new Set();
    let highPriorityCount = 0;

    page.images.forEach((occurrence, position) => {
      const fetched = fetchOf(occurrence.src);
      const base = { imageUrl: occurrence.src, pageUrl: page.url };
      const name = filenameOf(occurrence.src);
      const isSvg = fetched?.format === "svg" || /\.svg(\?|$)/i.test(occurrence.src);
      const isTiny = occurrence.widthAttr === 1 && occurrence.heightAttr === 1;

      if (fetched?.bytes && !countedOnPage.has(occurrence.src)) {
        pageBytes += fetched.bytes;
        countedOnPage.add(occurrence.src);
      }
      if (occurrence.fetchPriority === "high") highPriorityCount += 1;

      /* IMG-001 — broken image */
      if (fetched && !fetched.ok) {
        addIssue({
          ...base,
          ruleId: "IMG-001",
          category: "delivery",
          severity: position === 0 ? "critical" : "high",
          label: "FAIL",
          title: "Broken image",
          evidence: `Fetching the image returned ${fetched.status ? `HTTP ${fetched.status}` : fetched.error || "a network error"}.`,
          fix: "Repair the URL, origin permissions, or replace the asset; visitors currently see a broken-image glyph.",
        });
      }

      if (fetched?.ok) {
        /* IMG-002 — very large transfer */
        if (fetched.bytes > 500_000) {
          addIssue({
            ...base,
            ruleId: "IMG-002",
            category: "delivery",
            severity: position < 3 ? "high" : "medium",
            label: "FAIL",
            title: `Very large image (${formatBytes(fetched.bytes)})`,
            evidence: `Transferred ${formatBytes(fetched.bytes)}${fetched.width ? ` at ${fetched.width}×${fetched.height}px` : ""}.`,
            fix: "Resize to the displayed size and serve WebP/AVIF; run it through the Image Optimizer for a quick win.",
            estBytesSaved: Math.max(0, fetched.bytes - 200_000),
          });
        }

        /* IMG-003 — oversized for its display width. With browser data the
           display width is MEASURED (FAIL); statically we can only compare
           against the declared width attribute (WARN, labelled as such). */
        const displayWidth = occurrence.renderedWidth || occurrence.widthAttr;
        if (
          fetched.width && displayWidth &&
          fetched.width > displayWidth * 2 && fetched.bytes > 30_000
        ) {
          const waste = 1 - Math.pow((displayWidth * 2) / fetched.width, 2);
          const measured = Boolean(occurrence.renderedWidth);
          addIssue({
            ...base,
            ruleId: "IMG-003",
            category: "delivery",
            severity: waste > 0.6 ? "high" : "medium",
            label: measured ? "FAIL" : "WARN",
            title: "Image much larger than its display size",
            evidence: measured
              ? `Source is ${fetched.width}px wide but renders at ${occurrence.renderedWidth}px in a desktop viewport (2× DPR needs ≈${displayWidth * 2}px).`
              : `Source is ${fetched.width}px wide but width="${occurrence.widthAttr}" (2× DPR needs ≈${occurrence.widthAttr * 2}px). Rendered size was not measured, so treat this as a strong hint.`,
            fix: "Generate a right-sized variant and describe it with srcset/sizes.",
            estBytesSaved: Math.round(fetched.bytes * waste * 0.8),
          });
        }

        /* IMG-005 — no responsive candidates on a large raster */
        if (
          fetched.width >= 800 && !occurrence.srcset.length &&
          !occurrence.pictureSources.length && !isSvg
        ) {
          addIssue({
            ...base,
            ruleId: "IMG-005",
            category: "delivery",
            severity: "medium",
            label: "WARN",
            title: "Large image with no responsive variants",
            evidence: `A single ${fetched.width}px source is served to every viewport.`,
            fix: "Add srcset widths (e.g. 480/800/1200) with a sizes attribute that matches the layout.",
          });
        }

        /* IMG-007 — modern-format opportunity (estimate, not a re-encode) */
        const hasModernSource = occurrence.pictureSources.some((source) =>
          /avif|webp/i.test(source.type || ""),
        );
        if (
          ["jpeg", "jpg", "png"].includes(fetched.format) && fetched.bytes > 50_000 &&
          !hasModernSource && !/\.(webp|avif)(\?|$)/i.test(occurrence.src)
        ) {
          addIssue({
            ...base,
            ruleId: "IMG-007",
            category: "delivery",
            severity: "medium",
            label: "WARN",
            title: "Modern format opportunity (WebP/AVIF)",
            evidence: `${fetched.format.toUpperCase()} at ${formatBytes(fetched.bytes)} with no WebP/AVIF alternative. Savings are estimated from typical re-encodes, not measured on this file.`,
            fix: "Serve WebP (or AVIF) via <picture> or convert with the Image Converter; verify quality per image.",
            estBytesSaved: Math.round(fetched.bytes * 0.3),
          });
        }

        /* IMG-011 — weak caching on a sizable asset */
        const maxAge = cacheMaxAge(fetched.cacheControl);
        if (fetched.bytes > 20_000 && (maxAge === null || maxAge < 86_400)) {
          addIssue({
            ...base,
            ruleId: "IMG-011",
            category: "delivery",
            severity: "low",
            label: "WARN",
            title: "Weak or missing cache policy",
            evidence: fetched.cacheControl
              ? `Cache-Control: ${fetched.cacheControl}`
              : "No Cache-Control header on the image response.",
            fix: "Serve versioned image URLs with a long max-age (immutable where filenames are fingerprinted).",
          });
        }

        /* IMG-013 — same bytes downloaded from a second URL */
        if (duplicateUrls.has(occurrence.src) && fetched.bytes > 20_000) {
          addIssue({
            ...base,
            ruleId: "IMG-013",
            category: "delivery",
            severity: "low",
            label: "WARN",
            title: "Duplicate image downloaded from multiple URLs",
            evidence: `Identical content hash as ${duplicateUrls.get(occurrence.src)}.`,
            fix: "Consolidate on one canonical image URL so repeat downloads hit the cache — with approval, since URLs may be shared externally.",
            estBytesSaved: fetched.bytes,
          });
        }

        /* IMG-014 — heavy GIF */
        if (fetched.format === "gif" && fetched.bytes > 500_000) {
          addIssue({
            ...base,
            ruleId: "IMG-014",
            category: "delivery",
            severity: "medium",
            label: "WARN",
            title: `Heavy animated GIF (${formatBytes(fetched.bytes)})`,
            evidence: "Animated GIFs carry every frame at full cost; muted looping video is typically a fraction of the size.",
            fix: "Consider MP4/WebM (autoplay, muted, loop, playsinline) or animated WebP.",
            estBytesSaved: Math.round(fetched.bytes * 0.6),
          });
        }

        /* IMG-015 — unsafe SVG content */
        if (isSvg && fetched.svgFlags?.length) {
          addIssue({
            ...base,
            ruleId: "IMG-015",
            category: "delivery",
            severity: "high",
            label: "FAIL",
            title: "SVG contains script-capable content",
            evidence: `Found: ${fetched.svgFlags.join(", ")}. Harmless as an <img> source, dangerous if ever inlined or opened directly.`,
            fix: "Sanitize the SVG (strip scripts, event handlers, foreignObject) or rasterize it.",
          });
        }

        /* VIS-001 — declared box distorts the intrinsic ratio */
        if (
          fetched.width && fetched.height && occurrence.widthAttr && occurrence.heightAttr &&
          !["cover", "contain", "none", "scale-down"].includes(occurrence.objectFit || "")
        ) {
          const intrinsic = fetched.width / fetched.height;
          const declared = occurrence.widthAttr / occurrence.heightAttr;
          if (Math.abs(intrinsic - declared) / intrinsic > 0.03) {
            addIssue({
              ...base,
              ruleId: "VIS-001",
              category: "visual",
              severity: "medium",
              label: "WARN",
              title: "Declared size distorts the image",
              evidence: `Intrinsic ratio ${intrinsic.toFixed(2)} vs declared ${occurrence.widthAttr}×${occurrence.heightAttr} (${declared.toFixed(2)}) with no object-fit crop.`,
              fix: "Match width/height to the real ratio, or set object-fit: cover with an intentional crop.",
            });
          }
        }

        /* VIS-003 — served smaller than its display width (upscale/blur).
           Declared-width comparison is a REVIEW statically; a browser-
           measured render box wider than the source is a verified WARN. */
        if (fetched.width && occurrence.renderedWidth && fetched.width < occurrence.renderedWidth * 0.95) {
          addIssue({
            ...base,
            ruleId: "VIS-003",
            category: "visual",
            severity: "medium",
            label: "WARN",
            title: "Image renders larger than its source (blurry)",
            evidence: `Source is ${fetched.width}px wide but renders at ${occurrence.renderedWidth}px (before device-pixel scaling, so retina screens see it softer still).`,
            fix: "Upload a higher-resolution source, ideally 2× the rendered width.",
          });
        } else if (fetched.width && occurrence.widthAttr && fetched.width < occurrence.widthAttr) {
          addIssue({
            ...base,
            ruleId: "VIS-003",
            category: "visual",
            severity: "low",
            label: "REVIEW",
            title: "Image may render blurry (upscaled)",
            evidence: `Source is ${fetched.width}px wide but declared at ${occurrence.widthAttr}px before device-pixel scaling.`,
            fix: "Upload a higher-resolution source, ideally 2× the display width.",
          });
        }
      }

      /* IMG-004 — no dimension reservation (pure DOM fact, fetch-independent) */
      if (
        !isSvg && !isTiny &&
        !(occurrence.widthAttr && occurrence.heightAttr) && !occurrence.aspectRatioReserved
      ) {
        addIssue({
          ...base,
          ruleId: "IMG-004",
          category: "delivery",
          severity: "medium",
          label: "FAIL",
          title: "No width/height (layout-shift risk)",
          evidence: "The <img> reserves no aspect ratio, so the page can reflow when the image loads (CLS).",
          fix: fetched?.width
            ? `Add width="${fetched.width}" height="${fetched.height}" (its real size) or CSS aspect-ratio.`
            : "Add width and height attributes (or CSS aspect-ratio) matching the real image.",
        });
      }

      /* IMG-006 — sizes/srcset mismatch */
      if (occurrence.sizes && !occurrence.srcset.length) {
        addIssue({
          ...base,
          ruleId: "IMG-006",
          category: "delivery",
          severity: "low",
          label: "WARN",
          title: "sizes attribute without srcset",
          evidence: "sizes is ignored when there is no srcset for the browser to choose from.",
          fix: "Add width-descriptor srcset candidates, or remove the sizes attribute.",
        });
      } else if (occurrence.srcset.some((candidate) => candidate.width) && !occurrence.sizes) {
        addIssue({
          ...base,
          ruleId: "IMG-006",
          category: "delivery",
          severity: "low",
          label: "WARN",
          title: "srcset without sizes defaults to 100vw",
          evidence: "With width descriptors and no sizes, browsers assume the image spans the viewport and may over-fetch.",
          fix: "Add a sizes value that describes the real layout slot (e.g. (max-width: 700px) 100vw, 50vw).",
        });
      }

      /* IMG-008 — hero image lazy-loaded. Statically this is a heuristic
         on the first <img>; with browser geometry (aboveFold / measured
         LCP) it is a verified FAIL. */
      if (occurrence.rendered && occurrence.aboveFold && occurrence.loading === "lazy" && !isSvg && !isTiny) {
        addIssue({
          ...base,
          ruleId: "IMG-008",
          category: "delivery",
          severity: occurrence.isLcp ? "critical" : "high",
          label: "FAIL",
          title: occurrence.isLcp ? "LCP image is lazy-loaded" : "Above-the-fold image is lazy-loaded",
          evidence: occurrence.isLcp
            ? "Browser measurement: this is the Largest Contentful Paint element and it carries loading=\"lazy\", which delays its discovery and directly hurts LCP."
            : `Browser measurement: this image renders above the fold (${occurrence.renderedWidth}×${occurrence.renderedHeight}px in the initial viewport) but carries loading="lazy".`,
          fix: "Use loading=\"eager\" with fetchpriority=\"high\" on the hero/LCP image; keep lazy for below-the-fold images.",
        });
      } else if (position === 0 && occurrence.loading === "lazy" && !isSvg && !isTiny) {
        addIssue({
          ...base,
          ruleId: "IMG-008",
          category: "delivery",
          severity: "high",
          label: "WARN",
          title: "First image on the page is lazy-loaded",
          evidence: "The first <img> in document order carries loading=\"lazy\". If it is the hero/LCP image, lazy loading delays its discovery. LCP was not measured in this static scan — verify in a field/lab trace.",
          fix: "Use loading=\"eager\" (or omit it) on the hero image; keep lazy for below-the-fold images.",
        });
      }

      /* IMG-016 — measured LCP image is not prioritized (browser scans) */
      if (
        occurrence.isLcp && occurrence.fetchPriority !== "high" &&
        !(page.preloadImages || []).includes(occurrence.src)
      ) {
        addIssue({
          ...base,
          ruleId: "IMG-016",
          category: "delivery",
          severity: "medium",
          label: "WARN",
          title: "LCP image is not prioritized",
          evidence: "Browser measurement picked this as the Largest Contentful Paint element, but it has neither fetchpriority=\"high\" nor a preload — the browser discovers it late in the queue.",
          fix: "Add fetchpriority=\"high\" (and preload it if it is CSS/LCP-critical) so it wins bandwidth over below-fold assets.",
        });
      }

      /* SEO-001 — missing alt attribute (empty alt="" is a different, valid state) */
      if (occurrence.alt === null && !isTiny) {
        addIssue({
          ...base,
          ruleId: "SEO-001",
          category: "seo",
          severity: "medium",
          label: "FAIL",
          title: "Missing alt attribute",
          evidence: occurrence.nearbyHeading
            ? `No alt attribute. Nearest heading: “${occurrence.nearbyHeading}”.`
            : "The <img> has no alt attribute at all (different from alt=\"\", which correctly marks decorative images).",
          fix: "Write concise, contextual alt text — or alt=\"\" if the image is purely decorative. Suggestions below are drafts for human review.",
          suggestion: draftAltSuggestion(occurrence),
          suggestionState: "needs_review",
        });
      }

      /* SEO-002 — alt exists but probably does not help */
      if (occurrence.alt) {
        const trimmed = occurrence.alt.trim();
        const reasons = [];
        if (isFilenameLikeAlt(trimmed)) reasons.push("reads like a filename");
        if (GENERIC_ALTS.has(trimmed.toLowerCase())) reasons.push("is a generic placeholder");
        if (trimmed.length > 160) reasons.push(`is very long (${trimmed.length} characters)`);
        if ((altReuse.get(trimmed.toLowerCase())?.size || 0) >= 3) {
          reasons.push(`is reused on ${altReuse.get(trimmed.toLowerCase()).size} different images`);
        }
        if (reasons.length) {
          addIssue({
            ...base,
            ruleId: "SEO-002",
            category: "seo",
            severity: "low",
            label: "REVIEW",
            title: "Alt text may not be helpful",
            evidence: `Alt “${trimmed.slice(0, 120)}” ${reasons.join(" and ")}.`,
            fix: "Rewrite to describe what this specific image adds to the page, in context.",
          });
        }
      }

      /* SEO-006 — meaningless filename */
      if (name && isWeakFilename(name)) {
        addIssue({
          ...base,
          ruleId: "SEO-006",
          category: "seo",
          severity: "low",
          label: "WARN",
          title: "Non-descriptive image filename",
          evidence: `Filename “${name}” carries no meaning for asset management or image search.`,
          fix: "Rename descriptively (e.g. blue-ceramic-vase.jpg) with redirects or an updated reference map so no URL breaks.",
        });
      }

      /* A11Y-004 — image-only link with no accessible name */
      if (
        occurrence.link && !occurrence.link.hasName &&
        (occurrence.alt === null || occurrence.alt.trim() === "")
      ) {
        addIssue({
          ...base,
          ruleId: "A11Y-004",
          category: "a11y",
          severity: "high",
          label: "FAIL",
          title: "Linked image has no accessible name",
          evidence: "The image is the only content of a link and has no alt text, link text, or aria-label — screen readers announce a bare, unnamed link.",
          fix: "Give the image alt text that names the destination/action, or add an aria-label to the link.",
        });
      }
    });

    /* IMG-010 — fetchpriority sprayed everywhere (page-level, once) */
    if (highPriorityCount > 2) {
      addIssue({
        ruleId: "IMG-010",
        category: "delivery",
        severity: "low",
        label: "WARN",
        title: "fetchpriority=\"high\" on many images",
        imageUrl: "",
        pageUrl: page.url,
        evidence: `${highPriorityCount} images on this page claim high priority, which cancels the signal.`,
        fix: "Reserve fetchpriority=\"high\" for the single most important (ideally measured LCP) image.",
      });
    }

    /* IMG-012 — page-level image weight */
    if (pageBytes > 2_500_000 || page.images.length > 50) {
      addIssue({
        ruleId: "IMG-012",
        category: "delivery",
        severity: "medium",
        label: "WARN",
        title: "Heavy image payload on this page",
        imageUrl: "",
        pageUrl: page.url,
        evidence: `${page.images.length} image elements; measured transfer of fetched images ≈ ${formatBytes(pageBytes)} (counted once per unique URL).`,
        fix: "Lazy-load below-the-fold images, paginate galleries, and compress the largest files first.",
      });
    }
  }

  /* ---- scoring ---- */
  const scoreCategory = (category) => {
    const relevant = issues.filter((issue) => issue.category === category && issue.label !== "REVIEW");
    const byRule = new Map();
    for (const issue of relevant) {
      if (!byRule.has(issue.ruleId)) byRule.set(issue.ruleId, []);
      byRule.get(issue.ruleId).push(issue);
    }
    let deduction = 0;
    for (const ruleIssues of byRule.values()) {
      const first = ruleIssues[0];
      const weight = SEVERITY_WEIGHTS[first.severity] || 1;
      /* Signed per occurrence so ten copies of one mistake cannot zero a
         site, but spread mistakes still accumulate. Per-rule cap = 2×. */
      const raw = ruleIssues.reduce(
        (sum, issue, idx) => sum + weight * CONFIDENCE[issue.label] * (idx === 0 ? 1 : 0.25),
        0,
      );
      deduction += Math.min(weight * 2, raw);
    }
    return Math.max(0, Math.round(100 - deduction));
  };

  /* Visual QA is only scored when a browser actually rendered the pages
     (rendered boxes are what VIS rules judge). Static scans keep it null —
     per the PRD a partially assessed module is never a confident number. */
  const anyRendered = pages.some((page) => page.images.some((occurrence) => occurrence.rendered));
  const scores = {
    delivery: scoreCategory("delivery"),
    seo: scoreCategory("seo"),
    a11y: scoreCategory("a11y"),
    visual: anyRendered ? scoreCategory("visual") : null,
  };
  const assessed = [scores.delivery, scores.seo, scores.a11y, scores.visual].filter((v) => v !== null);
  scores.health = Math.round(assessed.reduce((sum, v) => sum + v, 0) / assessed.length);

  /* ---- inventory: one row per unique image URL ---- */
  const inventory = new Map();
  for (const page of pages) {
    for (const occurrence of page.images) {
      if (!inventory.has(occurrence.src)) {
        const fetched = fetchOf(occurrence.src);
        inventory.set(occurrence.src, {
          url: occurrence.src,
          filename: filenameOf(occurrence.src),
          pages: [],
          altStates: new Set(),
          format: fetched?.format || null,
          bytes: fetched?.bytes || 0,
          width: fetched?.width || null,
          height: fetched?.height || null,
          status: fetched ? (fetched.ok ? fetched.status : fetched.status || 0) : null,
          fetched: Boolean(fetched),
          source: occurrence.rendered ? "rendered <img>" : "<img> tag",
          renderedWidth: occurrence.renderedWidth || null,
          renderedHeight: occurrence.renderedHeight || null,
          issueCount: 0,
        });
      }
      const row = inventory.get(occurrence.src);
      if (!row.pages.includes(page.url)) row.pages.push(page.url);
      row.altStates.add(occurrence.alt === null ? "missing" : occurrence.alt === "" ? "empty" : "present");
    }
  }
  /* inventory rows for images referenced without an <img> — CSS
     backgrounds, JSON-LD, social cards, embedded JSON media */
  const referenceSources = new Map();
  for (const page of pages) {
    (page.backgrounds || []).forEach((bg) => referenceSources.set(bg.url, `CSS background (${bg.from})`));
    (page.jsonLdImages || []).forEach((url) => referenceSources.set(url, "JSON-LD"));
    (page.metaImages || []).forEach((url) => referenceSources.set(url, "social card (og:image)"));
    (page.embeddedImages || []).forEach((entry) => referenceSources.set(entry.url, entry.from));
    (page.preloadImages || []).forEach((url) => {
      if (!referenceSources.has(url)) referenceSources.set(url, "preloaded");
    });
  }
  for (const [url, source] of referenceSources) {
    if (inventory.has(url)) continue;
    const fetched = fetchOf(url);
    inventory.set(url, {
      url,
      filename: filenameOf(url),
      pages: pages.filter((page) =>
        (page.backgrounds || []).some((bg) => bg.url === url) ||
        (page.jsonLdImages || []).includes(url) ||
        (page.metaImages || []).includes(url) ||
        (page.embeddedImages || []).some((entry) => entry.url === url),
      ).map((page) => page.url),
      altStates: new Set(),
      format: fetched?.format || null,
      bytes: fetched?.bytes || 0,
      width: fetched?.width || null,
      height: fetched?.height || null,
      status: fetched ? (fetched.ok ? fetched.status : fetched.status || 0) : null,
      fetched: Boolean(fetched),
      source,
      renderedWidth: null,
      renderedHeight: null,
      issueCount: 0,
    });
  }
  for (const issue of issues) {
    const row = issue.imageUrl ? inventory.get(issue.imageUrl) : null;
    if (row) row.issueCount += 1;
  }
  const images = [...inventory.values()].map((row) => ({
    ...row,
    altStates: [...row.altStates],
  })).sort((a, b) => b.bytes - a.bytes);

  issues.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      b.estBytesSaved - a.estBytesSaved ||
      a.ruleId.localeCompare(b.ruleId),
  );

  /* Savings are totalled per unique image, taking its single largest
     opportunity: a 2 MB hero flagged by three rules cannot "save" 7 MB, and
     the same file on five pages is fixed once. Per-issue figures remain on
     each issue as that fix's own estimate. */
  const bestSavingPerImage = new Map();
  for (const issue of issues) {
    if (!issue.imageUrl || !issue.estBytesSaved) continue;
    const current = bestSavingPerImage.get(issue.imageUrl) || 0;
    if (issue.estBytesSaved > current) bestSavingPerImage.set(issue.imageUrl, issue.estBytesSaved);
  }
  const estSavings = [...bestSavingPerImage.entries()].reduce((sum, [url, saving]) => {
    const row = inventory.get(url);
    return sum + Math.min(saving, row?.bytes || saving);
  }, 0);
  const totalBytes = images.reduce((sum, image) => sum + image.bytes, 0);

  return { issues, images, scores, estSavings, totalBytes };
}
