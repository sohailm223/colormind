/* ------------------------------------------------------------------ *
 * Specimens for the homepage index.
 *
 * The index prints one line per tool. This module supplies the material that
 * sits beside it on the plate: a short list of facts and, where the tool has
 * something to show, the real thing itself — swatches read out of the colour
 * libraries, the conversion formats the converter actually offers, a live
 * Vault password generated in the reader's own browser.
 *
 * Everything that can be read from the module that enforces it is read, so the
 * homepage cannot drift from the code: the FileDrops numbers come from
 * lib/filedropsLimits.js and the converter's formats from lib/imageConversions.js.
 * The few figures that live inside components are marked with their source and
 * must be re-checked when that component changes.
 *
 * This module is imported by app/page.js, which is a server component, so none
 * of it reaches the client bundle except the small props it produces.
 * ------------------------------------------------------------------ */
import { NAMED_COLOURS } from "@/lib/colorLens";
import { FALLBACK_COLOR_PALETTES } from "@/lib/colorPalettes/fallbackPalettes";
import { GRADIENT_PRESETS } from "@/data/gradientPresets";
import {
  CONVERSION_FORMATS,
  FORMAT_LABELS,
  conversionSlugs,
} from "@/lib/imageConversions";
import {
  FILEDROPS_CHUNK_BYTES,
  FILEDROPS_MAX_DROP_BYTES,
  FILEDROPS_MAX_FILE_BYTES,
  FILEDROPS_MAX_FILE_LABEL,
} from "@/lib/filedropsLimits";

const mb = (bytes) => `${Math.round(bytes / (1024 * 1024))} MB`;
const gb = (bytes) => `${Math.round(bytes / (1024 ** 3))} GB`;

/* Real entries from the recognised-colour index, looked up by name so a swatch
   can never show a hex the colour pages disagree with. */
function swatch(name) {
  const colour = NAMED_COLOURS.find((entry) => entry.name === name);
  if (!colour) throw new Error(`Named colour "${name}" is not in NAMED_COLOURS`);
  return { name: colour.name, hex: colour.hex };
}

/* The homepage's gradient swatch is generated from the same preset data as the
   editor, so the small preview cannot drift from a real preset. */
function presetBackground(preset) {
  const layer = preset?.layers?.[0];
  if (!layer || layer.type !== "linear") return "linear-gradient(120deg, #FFD3A5 0%, #FD6585 100%)";
  const stops = layer.stops.map((stop) => {
    const [colour, position] = String(stop).trim().split(/\s+/);
    const percent = position && position.endsWith("%") ? position : `${position || 0}%`;
    return `${colour} ${percent}`;
  });
  return `linear-gradient(${layer.angle ?? 180}deg, ${stops.join(", ")})`;
}

const featuredGradient = GRADIENT_PRESETS.find((preset) => preset.name === "Peach Sunrise");
const featuredGradientCss = presetBackground(featuredGradient);

export function getToolSpecimens() {
  const conversionCount = conversionSlugs().length;
  const converterFormats = CONVERSION_FORMATS.map((format) => FORMAT_LABELS[format]);
  const cataloguePalette = FALLBACK_COLOR_PALETTES[0];
  const oldFileLimit = FILEDROPS_MAX_FILE_BYTES === 5 * 1024 ** 3 ? "256 * 1024 * 1024" : null;

  return {
    "image-optimizer": {
      /* Source: components/ImageOptimizerNew.jsx — 10 MB per file, 20 files. */
      facts: ["10 MB per file, 20 at once", "Compares the result side by side", "Worker pool inside the tab"],
      material: { kind: "marks", items: ["JPG", "PNG", "WebP", "AVIF"], caption: "What it writes back." },
    },

    "image-resizer": {
      /* Source: app/tools/image-resizer/page.jsx — RESIZE_PRESETS, 25 entries. */
      facts: ["25 size presets, favicon to marketplace", "Batch resize, formats kept or converted", "Every pixel handled in the tab"],
      material: {
        kind: "marks",
        items: ["Open Graph 1200×630", "Instagram Square 1080×1080", "YouTube 1280×720", "Favicon 200×200"],
        caption: "Four of the presets it ships.",
      },
    },

    "image-downloader": {
      /* Source: app/api/image-downloader/route.js — it fetches the page and
         reads its <img>/srcset/CSS references; download route zips them. */
      facts: ["Reads the page, not your browser", "ZIP or one file at a time", "Skips tracking pixels and spacers"],
      material: null,
    },

    "image-converter": {
      facts: [
        `${conversionCount} conversion pairs`,
        `${converterFormats.length} output formats + HEIC/HEIF inputs`,
        "Animation kept where the format allows",
      ],
      material: { kind: "marks", items: converterFormats, caption: "Five outputs, with HEIC and HEIF accepted as inputs." },
    },

    "password-generator": {
      /* Source: app/tools/password-generator/page.jsx — Standard 16, Readable
         14, Strong 22; lib/vault/crypto.js — AES-256-GCM. */
      facts: ["16, 14 or 22 characters", "Entropy scored as you type", "The Vault seals them with AES-256-GCM"],
      material: { kind: "secret", length: 22 },
    },

    filedrops: {
      facts: [
        `${FILEDROPS_MAX_FILE_LABEL} per file, ${gb(FILEDROPS_MAX_DROP_BYTES)} per drop`,
        `Sent in ${mb(FILEDROPS_CHUNK_BYTES)} parts, so a dropped line resumes`,
        "Expiry you set, one to seven days",
      ],
      material: null,
    },

    "code-diff-checker": {
      /* Source: components/CodeDiffChecker.jsx — per-line copy, comment and
         jump controls; last two comparisons are kept. */
      facts: ["Line by line, side by side", "Copy, comment or jump per line", "Keeps your last two comparisons"],
      material: oldFileLimit
        ? {
            kind: "diff",
            lines: [
              { sign: "-", text: `FILEDROPS_MAX_FILE_BYTES = ${oldFileLimit};` },
              { sign: "+", text: `FILEDROPS_MAX_FILE_BYTES = ${FILEDROPS_MAX_FILE_BYTES / 1024 ** 3} * 1024 * 1024 * 1024;` },
            ],
            caption: "This site's own FileDrops ceiling, before and after.",
          }
        : null,
    },

    colorlens: {
      facts: [
        `${NAMED_COLOURS.length} named colours`,
        "Picker, image picker and discover",
        "WCAG contrast beside every pair",
      ],
      material: {
        kind: "swatches",
        items: ["Teal", "Sienna", "Goldenrod", "Medium Sea Green", "Slate Blue"].map(swatch),
        caption: "Five entries from the index.",
      },
    },

    "palette-studio": {
      /* Source: components/PaletteStudio.jsx — EXPORTS ["CSS","Tailwind","SCSS"] plus a JSON download. */
      facts: ["Lock what you keep, reroll the rest", "Spacebar rerolls in place", "Contrast checked on every pair"],
      material: { kind: "marks", items: ["CSS", "Tailwind", "SCSS", "JSON"], caption: "What it exports." },
    },

    "gradient-generator": {
      facts: [
        "Linear, radial, conic and repeating gradients",
        "Stack layers, tune blends and add motion",
        "Export CSS, Tailwind, SCSS, SVG or HTML",
      ],
      material: {
        kind: "gradient",
        background: featuredGradientCss,
        code: `background-image: ${featuredGradientCss};`,
        caption: `${featuredGradient?.name || "Peach Sunrise"} · an editable preset`,
      },
    },

    "color-palette": {
      facts: ["Style, trend, use case and season", "Every swatch printed with its HEX", "Saves palettes to your account"],
      material: {
        kind: "swatches",
        items: cataloguePalette.colors.slice(0, 5).map((hex) => ({ name: "", hex })),
        caption: `${cataloguePalette.title}, as the catalogue stores it.`,
      },
    },
  };
}
