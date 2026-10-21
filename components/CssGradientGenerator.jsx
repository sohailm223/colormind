"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  FileCode,
  History,
  Layers as LayersIcon,
  Link2,
  Maximize2,
  Pause,
  Pipette,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";

import {
  GRADIENT_CATEGORIES,
  GRADIENT_PRESETS,
  PRESET_KINDS,
  findPreset,
  presetKind,
  presetToLayers,
} from "@/data/gradientPresets";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { Switch as SwitchControl } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { hexToRgb, rgbToHex } from "@/lib/colorLens";
import { copyText } from "@/lib/clipboard";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const LIVE_CLASS = "phg-live";
const GRAIN_CLASS = "phg-grain";
const ANGLE_PROP = "--pixholm-angle";
const PREVIEW_PREFIX = "phg-motion";
const EXPORT_PREFIX = "pixholm-gradient";
const EXPORT_CLASS = "pixholm-gradient";
const HEX_PATTERN = /^#[0-9A-F]{6}$/;

/* Inlined as a data URI so the grain travels inside the exported CSS. The hash
   in url(#n) has to be escaped or the browser reads it as a page fragment. */
const GRAIN_URL =
  'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27120%27 height=%27120%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.82%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27120%27 height=%27120%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")';

const TYPES = [
  { id: "linear", label: "Linear" },
  { id: "radial", label: "Radial" },
  { id: "conic", label: "Conic" },
  { id: "repeating-linear", label: "Repeat linear" },
  { id: "repeating-radial", label: "Repeat radial" },
  { id: "repeating-conic", label: "Repeat conic" },
];

const ANIMATIONS = [
  { id: "none", label: "Still", hint: "No animation. A clean static gradient." },
  { id: "pan", label: "Pan", hint: "Drifts the gradient diagonally. Loops seamlessly." },
  { id: "shift", label: "Slide", hint: "Slides the gradient sideways behind the content." },
  { id: "hue", label: "Hue cycle", hint: "Rotates every colour around the wheel." },
  { id: "angle", label: "Angle sweep", hint: "Turns the gradient itself. Needs a linear or conic layer." },
  { id: "pulse", label: "Pulse", hint: "Breathes the gradient in and out." },
];

const EASINGS = [
  { id: "linear", label: "Linear" },
  { id: "ease", label: "Ease" },
  { id: "ease-in-out", label: "Ease in-out" },
  { id: "ease-in", label: "Ease in" },
  { id: "ease-out", label: "Ease out" },
  { id: "cubic-bezier(0.16, 1, 0.3, 1)", label: "Silky (custom)" },
];

const SURFACES = [
  { id: "card", label: "Card", icon: LayersIcon },
  { id: "text", label: "Text", icon: Eye },
  { id: "band", label: "Full width", icon: Maximize2 },
];

const BLENDS = [
  "normal",
  "multiply",
  "screen",
  "overlay",
  "soft-light",
  "hard-light",
  "color-dodge",
  "difference",
  "hue",
];

const EXPORT_FORMATS = ["CSS", "Tailwind", "SCSS", "SVG", "HTML"];

const ANGLE_TYPES = ["linear", "repeating-linear", "conic", "repeating-conic"];
const POSITION_TYPES = ["radial", "conic", "repeating-radial", "repeating-conic"];
const RADIAL_TYPES = ["radial", "repeating-radial"];

const STARTER_PRESET =
  GRADIENT_PRESETS.find((preset) => preset.name === "Northern Lights") || GRADIENT_PRESETS[0];


/* ── CSS builders ───────────────────────────────────────────────────── */

const sortedStops = (stops) => [...stops].sort((a, b) => a.pos - b.pos);

/*
 * Stop alpha. A boolean fade means "hold this colour at zero"; the colour
 * picker writes a number instead, so a stop can sit at any alpha between.
 * Layer opacity multiplies whatever the stop asks for.
 */
const stopAlphaOf = (stop, layerOpacity) => {
  const own =
    typeof stop.fade === "number" ? Math.min(1, Math.max(0, stop.fade)) : stop.fade ? 0 : 1;
  return own * (layerOpacity / 100);
};

/*
 * Layer opacity and the fade flag both fold into the stop's alpha, so a
 * translucent stop interpolates against its own colour rather than against
 * transparent black. Fully opaque stops stay plain hex.
 */
const stopCss = (stop, layerOpacity) => {
  const alpha = stopAlphaOf(stop, layerOpacity);
  if (alpha >= 1) return `${HEX_PATTERN.test(stop.color) ? stop.color : "#000000"} ${stop.pos}%`;
  const { r, g, b } = hexToRgb(stop.color);
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(2))}) ${stop.pos}%`;
};

const angleExpr = (layer, animateAngle) =>
  animateAngle ? `calc(var(${ANGLE_PROP}) + ${layer.angle}deg)` : `${layer.angle}deg`;

const layerCss = (layer, animateAngle) => {
  const stops = sortedStops(layer.stops).map((stop) => stopCss(stop, layer.opacity)).join(", ");

  switch (layer.type) {
    case "radial":
      return `radial-gradient(${layer.shape} at ${layer.x}% ${layer.y}%, ${stops})`;
    case "conic":
      return `conic-gradient(from ${angleExpr(layer, animateAngle)} at ${layer.x}% ${layer.y}%, ${stops})`;
    case "repeating-radial":
      return `repeating-radial-gradient(${layer.shape} at ${layer.x}% ${layer.y}%, ${stops})`;
    case "repeating-conic":
      return `repeating-conic-gradient(from ${angleExpr(layer, animateAngle)} at ${layer.x}% ${layer.y}%, ${stops})`;
    case "repeating-linear":
      return `repeating-linear-gradient(${angleExpr(layer, animateAngle)}, ${stops})`;
    default:
      return `linear-gradient(${angleExpr(layer, animateAngle)}, ${stops})`;
  }
};

const backgroundImageCss = (layers, animateAngle, join = ",\n    ") =>
  layers.map((layer) => layerCss(layer, animateAngle)).join(join);

const needsSize = (type) => type === "pan" || type === "shift";
const sizeFor = (type) => (type === "pan" ? "200% 200%" : "200% 100%");

const keyframesFor = (type, name) => {
  switch (type) {
    case "pan":
    case "shift":
      return `@keyframes ${name} {\n  0% { background-position: 0% 50%; }\n  50% { background-position: 100% 50%; }\n  100% { background-position: 0% 50%; }\n}`;
    case "hue":
      return `@keyframes ${name} {\n  from { filter: hue-rotate(0deg); }\n  to { filter: hue-rotate(360deg); }\n}`;
    case "angle":
      return `@keyframes ${name} {\n  to { ${ANGLE_PROP}: 360deg; }\n}`;
    case "pulse":
      return `@keyframes ${name} {\n  0%, 100% { transform: scale(1); }\n  50% { transform: scale(1.06); }\n}`;
    default:
      return "";
  }
};

/* One pass when the loop is off, endless otherwise. */
const iterationValue = (animation) => (animation.loop === false ? "1" : "infinite");

const animationValue = (animation, prefix) =>
  `${prefix}-${animation.type} ${animation.duration}s ${animation.easing} ${iterationValue(
    animation,
  )}${animation.alternate ? " alternate" : ""}`;

const blendList = (layers) =>
  layers.length > 1 ? layers.map((layer) => layer.blend).join(", ") : "";

/* ── preset previews ────────────────────────────────────────────────── */

/*
 * Every preset's background-image is built once at module load. The mesh and
 * aurora presets expand to four or five layers each, so building these during
 * render would cost real work on a grid of forty-eight cards.
 */
const PRESET_CARDS = GRADIENT_PRESETS.map((preset) => ({
  ...preset,
  css: backgroundImageCss(presetToLayers(preset), false, ", "),
  layerCount: (preset.layers || []).length,
}));

/* ── SVG export ─────────────────────────────────────────────────────── */

/*
 * SVG has no conic primitive, so the export declines rather than shipping a
 * shape that does not match the preview. Linear and radial map exactly: the
 * gradient line is computed the way CSS computes it, aspect ratio included.
 */
const buildSvg = (layers) => {
  if (layers.some((layer) => layer.type.includes("conic"))) return null;

  const W = 1200;
  const H = 800;
  const defs = [];
  const rects = [];

  /* CSS paints layers[0] on top; SVG paints in document order, so reverse. */
  [...layers].reverse().forEach((layer, index) => {
    const id = `g${index + 1}`;
    const stops = sortedStops(layer.stops)
      .map((stop) => {
        const alpha = stopAlphaOf(stop, layer.opacity);
        return `      <stop offset="${stop.pos}%" stop-color="${stop.color}" stop-opacity="${Number(
          alpha.toFixed(2),
        )}" />`;
      })
      .join("\n");

    const repeating = layer.type.startsWith("repeating") ? ' spreadMethod="repeat"' : "";

    if (layer.type === "radial" || layer.type === "repeating-radial") {
      const cx = (layer.x / 100) * W;
      const cy = (layer.y / 100) * H;
      const dx = Math.max(cx, W - cx);
      const dy = Math.max(cy, H - cy);

      if (layer.shape === "ellipse") {
        const rx = Math.sqrt(dx * dx + ((dy * W) / H) * ((dy * W) / H)) || dx;
        const ry = rx * (H / W);
        defs.push(
          `    <radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${repeating}>\n${stops}\n    </radialGradient>`,
        );
      } else {
        const r = Math.hypot(dx, dy);
        defs.push(
          `    <radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"${repeating}>\n${stops}\n    </radialGradient>`,
        );
      }
    } else {
      /* CSS measures the angle from "to top", clockwise. */
      const rad = (layer.angle * Math.PI) / 180;
      const ux = Math.sin(rad);
      const uy = -Math.cos(rad);
      const length = Math.abs(W * ux) + Math.abs(H * uy);
      const x1 = W / 2 - (ux * length) / 2;
      const y1 = H / 2 - (uy * length) / 2;
      const x2 = W / 2 + (ux * length) / 2;
      const y2 = H / 2 + (uy * length) / 2;
      defs.push(
        `    <linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1.toFixed(1)}" y1="${y1.toFixed(
          1,
        )}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"${repeating}>\n${stops}\n    </linearGradient>`,
      );
    }

    const blend = layer.blend !== "normal" ? ` style="mix-blend-mode: ${layer.blend}"` : "";
    rects.push(`  <rect width="${W}" height="${H}" fill="url(#${id})"${blend} />`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n  <defs>\n${defs.join(
    "\n",
  )}\n  </defs>\n${rects.join("\n")}\n</svg>`;
};

/* ── export builders ────────────────────────────────────────────────── */

const buildCssExport = ({ layers, animation, grain, surface }) => {
  const animateAngle = animation.type === "angle";
  const animated = animation.type !== "none";
  const blends = blendList(layers);
  const parts = [];

  parts.push("/* PixHolm CSS Gradient Generator */");

  if (animateAngle) {
    parts.push(
      `@property ${ANGLE_PROP} {\n  syntax: "<angle>";\n  inherits: false;\n  initial-value: 0deg;\n}`,
    );
  }

  const rules = ["  position: relative;", "  isolation: isolate;"];
  rules.push(`  background-image:\n    ${backgroundImageCss(layers, animateAngle)};`);
  if (needsSize(animation.type)) rules.push(`  background-size: ${sizeFor(animation.type)};`);
  if (animated) rules.push("  background-position: 0% 50%;");
  if (blends) rules.push(`  background-blend-mode: ${blends};`);

  if (animated) {
    rules.push(`  animation: ${animationValue(animation, EXPORT_PREFIX)};`);
    parts.push(`.${EXPORT_CLASS} {\n${rules.join("\n")}\n}`);
    parts.push(keyframesFor(animation.type, `${EXPORT_PREFIX}-${animation.type}`));
    parts.push(
      `@media (prefers-reduced-motion: reduce) {\n  .${EXPORT_CLASS} {\n    animation: none;\n  }\n}`,
    );
  } else {
    parts.push(`.${EXPORT_CLASS} {\n${rules.join("\n")}\n}`);
  }

  if (grain > 0) {
    parts.push(
      `.${EXPORT_CLASS}::after {\n  content: "";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  background-image: ${GRAIN_URL};\n  opacity: ${(grain / 100).toFixed(
        2,
      )};\n  mix-blend-mode: overlay;\n  pointer-events: none;\n}`,
    );
  }

  if (surface === "text") {
    parts.push(
      `.${EXPORT_CLASS}--text {\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n}`,
    );
  }

  return parts.join("\n\n");
};

const keyframesToObject = (type) => {
  switch (type) {
    case "pan":
    case "shift":
      return `{\n          "0%": { backgroundPosition: "0% 50%" },\n          "50%": { backgroundPosition: "100% 50%" },\n          "100%": { backgroundPosition: "0% 50%" },\n        }`;
    case "hue":
      return `{\n          from: { filter: "hue-rotate(0deg)" },\n          to: { filter: "hue-rotate(360deg)" },\n        }`;
    case "angle":
      return `{\n          to: { "${ANGLE_PROP}": "360deg" },\n        }`;
    case "pulse":
      return `{\n          "0%, 100%": { transform: "scale(1)" },\n          "50%": { transform: "scale(1.06)" },\n        }`;
    default:
      return "{}";
  }
};

const buildTailwindExport = ({ layers, animation }) => {
  const animateAngle = animation.type === "angle";
  const image = backgroundImageCss(layers, animateAngle, ", ");
  const arbitrary = image.replace(/\s+/g, "_");
  const animated = animation.type !== "none";
  const name = `${EXPORT_PREFIX}-${animation.type}`;
  const iteration = iterationValue(animation);
  const sizeClass = needsSize(animation.type)
    ? ` bg-[length:${sizeFor(animation.type).replace(/\s+/g, "_")}]`
    : "";
  const classList = `bg-[${arbitrary}]${sizeClass}${
    animated
      ? ` animate-[${name}_${animation.duration}s_${animation.easing.replace(/\s+/g, "_")}_${iteration}${
          animation.alternate ? "_alternate" : ""
        }]`
      : ""
  }`;

  const parts = [];
  parts.push("// Paste straight into className — Tailwind allows commas, and every");
  parts.push("// space becomes an underscore.");
  parts.push(`<div className="${classList}" />`);

  if (animated) {
    parts.push("");
    parts.push("// The keyframes themselves live in your Tailwind config:");
    if (animateAngle) {
      parts.push(`// Requires @property ${ANGLE_PROP} in your global stylesheet.`);
    }
    parts.push("module.exports = {");
    parts.push("  theme: {");
    parts.push("    extend: {");
    parts.push("      keyframes: {");
    parts.push(`        "${name}": ${keyframesToObject(animation.type)},`);
    parts.push("      },");
    parts.push("      animation: {");
    parts.push(
      `        "${name}": "${name} ${animation.duration}s ${animation.easing} ${iteration}${
        animation.alternate ? " alternate" : ""
      }",`,
    );
    parts.push("      },");
    parts.push("    },");
    parts.push("  },");
    parts.push("};");
  }

  return parts.join("\n");
};

const buildScssExport = ({ layers, animation, grain }) => {
  const animateAngle = animation.type === "angle";
  const animated = animation.type !== "none";
  const blends = blendList(layers);
  const parts = [];

  parts.push("// PixHolm CSS Gradient Generator");
  layers.forEach((layer, layerIndex) => {
    sortedStops(layer.stops).forEach((stop, stopIndex) => {
      parts.push(`$stop-${layerIndex + 1}-${stopIndex + 1}: ${stop.color};`);
    });
  });
  parts.push("");
  parts.push(`$gradient-image: ${backgroundImageCss(layers, animateAngle).replace(/\n {4}/g, "\n  ")};`);
  parts.push("");
  parts.push("@mixin pixholm-gradient {");
  parts.push("  position: relative;");
  parts.push("  isolation: isolate;");
  parts.push("  background-image: $gradient-image;");
  if (needsSize(animation.type)) parts.push(`  background-size: ${sizeFor(animation.type)};`);
  if (animated) parts.push("  background-position: 0% 50%;");
  if (blends) parts.push(`  background-blend-mode: ${blends};`);
  if (animated) parts.push(`  animation: ${animationValue(animation, EXPORT_PREFIX)};`);
  parts.push("}");
  parts.push("");
  parts.push(".gradient {");
  parts.push("  @include pixholm-gradient;");
  parts.push("}");

  if (animated) {
    parts.push("");
    parts.push(keyframesFor(animation.type, `${EXPORT_PREFIX}-${animation.type}`));
  }

  if (grain > 0) {
    parts.push("");
    parts.push("// Grain overlay");
    parts.push(`.${EXPORT_CLASS}::after {`);
    parts.push('  content: "";');
    parts.push("  position: absolute;");
    parts.push("  inset: 0;");
    parts.push("  border-radius: inherit;");
    parts.push(`  background-image: ${GRAIN_URL};`);
    parts.push(`  opacity: ${(grain / 100).toFixed(2)};`);
    parts.push("  mix-blend-mode: overlay;");
    parts.push("  pointer-events: none;");
    parts.push("}");
  }

  return parts.join("\n");
};

const buildHtmlExport = (ctx) => {
  const css = buildCssExport(ctx)
    .split("\n")
    .map((line) => (line ? `      ${line}` : ""))
    .join("\n");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>PixHolm gradient</title>
    <style>
      :root { color-scheme: dark; }
      body {
        margin: 0;
        min-height: 100svh;
        display: grid;
        place-items: center;
        font-family: system-ui, sans-serif;
      }
${css}

      .surface {
        width: min(1100px, 92vw);
        height: min(640px, 70svh);
        border-radius: 28px;
        overflow: hidden;
        position: relative;
      }
      .surface::after { border-radius: inherit; }
    </style>
  </head>
  <body>
    <div class="surface ${EXPORT_CLASS}"></div>
  </body>
</html>`;
};

/* One place that knows every format, so the copy button, the Save menu and
   the downloader can never disagree about what a format contains. */
const buildExportValue = (formatName, ctx, svgMarkup) => {
  switch (formatName) {
    case "Tailwind":
      return buildTailwindExport(ctx);
    case "SCSS":
      return buildScssExport(ctx);
    case "SVG":
      return (
        svgMarkup ||
        "SVG has no conic gradient primitive.\n\nSwitch the layer type to linear or radial, or export CSS instead — conic gradients are CSS-only."
      );
    case "HTML":
      return buildHtmlExport(ctx);
    default:
      return buildCssExport(ctx);
  }
};

/* ── additions for the studio layout ────────────────────────────────── */

const clamp01 = (n) => Math.min(1, Math.max(0, n));

const rgbToHsv = ({ r, g, b }) => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const spread = max - min;
  let h = 0;
  if (spread) {
    if (max === rn) h = ((gn - bn) / spread) % 6;
    else if (max === gn) h = (bn - rn) / spread + 2;
    else h = (rn - gn) / spread + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? spread / max : 0, v: max };
};

const hsvToHex = (h, s, v) => {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const table = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][Math.floor(h / 60) % 6];
  const to = (n) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
  return `#${to(table[0])}${to(table[1])}${to(table[2])}`.toUpperCase();
};

const hexToHsv = (hex) => rgbToHsv(hexToRgb(HEX_PATTERN.test(hex) ? hex : "#000000"));

const rgbaOf = (hex, alpha) => {
  const { r, g, b } = hexToRgb(HEX_PATTERN.test(hex) ? hex : "#000000");
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const HUE_TRACK =
  "linear-gradient(90deg, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)";
const CHECKER = "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)";

/* The three kinds, as a shadcn Tabs control. Tabs rather than a chip row
   because these are one choice, not three. */
function KindTabs({ value, onChange, className = "", listClassName = "" }) {
  return (
    <Tabs value={value} onValueChange={onChange} className={className}>
      <TabsList
        className={`grid w-full grid-cols-3 gap-1 rounded-full bg-[#f6f3ee] p-1 ${listClassName}`}
      >
        {PRESET_KINDS.map((name) => (
          <TabsTrigger
            key={name}
            value={name}
            className="h-9 rounded-full px-2 text-xs font-black text-slate-500 transition data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
          >
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

/* How many images sit in a background-image list? Commas inside a function
   belong to that function, so the scan tracks bracket depth. */
const imageCount = (css) => {
  let depth = 0;
  let count = 1;
  for (const char of css) {
    if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (char === "," && depth === 0) count += 1;
  }
  return count;
};

/* A checkerboard behind the gradient, so a fade lands on transparency instead
   of on white. The checker is one more image than the gradient has layers, so
   both lists are written out in full: too few values and the browser starts
   repeating the list, which tiles a gradient and stretches the board.
   `lead` is the size the gradient layers want — pan and shift drag a layer
   wider than its box, and pinning them to `auto` stops that movement dead. */
const swatchStyle = (css, lead = "auto") => {
  const sheets = Math.max(1, imageCount(css));
  const list = (value, last) => [...Array(sheets).fill(value), last].join(", ");
  return {
    backgroundImage: `${css}, ${CHECKER}`,
    backgroundSize: list(lead, "18px 18px"),
    backgroundRepeat: list("no-repeat", "repeat"),
  };
};
const CHANNELS = ["R", "G", "B", "A"];

/* The rail shows three kinds of gradient and four kinds of motion; the rest
   live one tap away behind "More", so the panel stays short. */
const TOP_TYPES = ["linear", "radial", "conic"];
const PRIMARY_ANIMATIONS = ["none", "pan", "shift", "pulse"];
const MAX_LAYERS = 6;

/* A pill button. The only control the page uses for choices. `onLight` is for
   the pills that sit on the gradient itself: over a dark composition they are
   glass, and over a light one — text mode, or a preset that lets the page
   through — the same pill has to carry dark ink or it disappears. */
function Chip({
  active,
  onClick,
  children,
  className = "",
  disabled = false,
  title,
  glass = false,
  onLight = false,
}) {
  const tone = glass
    ? onLight
      ? active
        ? "bg-slate-950 text-white"
        : "bg-slate-900/[0.07] text-slate-600 ring-1 ring-slate-900/10 backdrop-blur hover:bg-slate-900/[0.13] hover:text-slate-900"
      : active
        ? "bg-white text-slate-950"
        : "bg-white/15 text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/25"
    : active
      ? "bg-slate-950 text-white"
      : "bg-white text-slate-500 ring-1 ring-slate-200 hover:text-slate-950";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={active}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-40 ${tone} ${className}`}
    >
      {children}
    </button>
  );
}

/* Label, live value, native range. The workhorse of the right column. */
function SliderRow({ label, value, min, max, step = 1, suffix = "", onChange, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">
          {label}
        </span>
        <span className="font-highlight text-xs font-bold text-slate-950">
          {value}
          {suffix}
        </span>
      </span>
      <Slider
        className="mt-3"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next)}
        aria-label={label}
        trackClassName="h-2 bg-slate-200/80"
        rangeClassName="bg-primary"
        thumbClassName="h-4 w-4 border-white shadow-[0_1px_4px_rgba(15,23,42,0.2)]"
      />
    </label>
  );
}

/* A white panel with a heading. Every card in the two columns is one. */
function Card({ title, hint, action, children, className = "" }) {
  return (
    <section
      className={`rounded-[1.5rem] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04] ${className}`}
    >
      {title || hint || action ? (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            {title ? (
              <h2 className="font-heading text-base leading-tight">{title}</h2>
            ) : null}
            {hint ? (
              <p className="mt-0.5 text-xs font-semibold leading-5 text-slate-500">{hint}</p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/* A track you can drag or arrow through; the fill shows what it changes. */
function DragBar({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  background,
  backgroundSize,
  handleColor,
  ariaLabel,
  className = "",
  trackClass = "h-3",
}) {
  return (
    <Slider
      className={className}
      value={[value]}
      min={min}
      max={max}
      step={step}
      onValueChange={([next]) => onChange(next)}
      aria-label={ariaLabel}
      trackClassName={`${trackClass} ${background ? "" : "bg-slate-100"}`}
      trackStyle={background ? { background, backgroundSize } : undefined}
      rangeClassName="bg-transparent"
      thumbClassName="border-white"
      thumbStyle={handleColor ? { boxShadow: `0 0 0 2px ${handleColor}33` } : undefined}
    />
  );
}

/* Saturation and brightness on top of the hue the other controls hold. */
function SvSquare({ h, s, v, color, onChange }) {
  const ref = useRef(null);

  const pick = (event) => {
    const rect = ref.current.getBoundingClientRect();
    const x = clamp01((event.clientX - rect.left) / rect.width);
    const y = clamp01((event.clientY - rect.top) / rect.height);
    onChange(x, 1 - y);
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuenow={Math.round(s * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
      }}
      onKeyDown={(event) => {
        const dx = event.key === "ArrowLeft" ? -0.02 : event.key === "ArrowRight" ? 0.02 : 0;
        const dy = event.key === "ArrowDown" ? -0.02 : event.key === "ArrowUp" ? 0.02 : 0;
        if (!dx && !dy) return;
        event.preventDefault();
        onChange(clamp01(s + dx), clamp01(v + dy));
      }}
      style={{
        backgroundImage: `linear-gradient(to top, #000000, rgba(0,0,0,0)), linear-gradient(to right, #ffffff, hsl(${h} 100% 50%))`,
      }}
      className="relative h-[170px] w-full cursor-crosshair touch-none overflow-hidden rounded-2xl ring-1 ring-slate-900/10 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <span
        className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(15,23,42,0.5)]"
        style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: color }}
      />
    </div>
  );
}

function Stepper({ value, onChange, min = 0, max = 100, suffix, ariaLabel, className = "" }) {
  return (
    <span
      className={`flex h-11 items-center gap-1 rounded-xl bg-white px-3 ring-1 ring-slate-200 focus-within:ring-primary ${className}`}
    >
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        aria-label={ariaLabel}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (Number.isNaN(next)) return;
          onChange(Math.min(max, Math.max(min, Math.round(next))));
        }}
        className="w-full min-w-0 bg-transparent text-center font-highlight text-xs font-bold text-slate-950 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      {suffix ? (
        <span className="shrink-0 text-[10px] font-black text-slate-400">{suffix}</span>
      ) : null}
    </span>
  );
}

/* shadcn's switch, with the label of the page kept alongside it. */
function Switch({ checked, onChange, label, id }) {
  const reactId = useId();
  const controlId = id || `switch-${reactId}`;
  return (
    <span className="inline-flex items-center gap-2">
      <SwitchControl
        id={controlId}
        checked={checked}
        onCheckedChange={onChange}
      />
      {label ? (
        <Label
          htmlFor={controlId}
          className="cursor-pointer text-[11px] font-black tracking-normal text-slate-600"
        >
          {label}
        </Label>
      ) : null}
    </span>
  );
}

function Dropdown({
  label,
  icon: Icon,
  options,
  onSelect,
  align = "right",
  variant = "quiet",
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-xs font-black transition ${
            variant === "primary"
              ? "bg-primary text-white hover:bg-primary/90"
              : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-950"
          }`}
        >
          {Icon ? <Icon className="h-4 w-4" /> : null}
          {label}
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align === "right" ? "end" : "start"}>
        {options.map((option) => {
          const OptionIcon = option.icon;
          return (
            <DropdownMenuItem
              key={option.id}
              onSelect={() => onSelect(option.id)}
              disabled={option.disabled}
            >
              {OptionIcon ? (
                <OptionIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              ) : null}
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* Copies live in localStorage, so the menu is empty until after mount. */
const HISTORY_KEY = "pixholm:gradient-history";
const HISTORY_LIMIT = 24;

function useHistory() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) setItems(parsed.slice(0, HISTORY_LIMIT));
    } catch {
      /* a corrupted entry is not worth a broken page */
    }
  }, []);

  const save = (next) => {
    setItems(next);
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* private mode, or full — the session still works */
    }
  };

  const remember = useCallback((entry) => {
    setItems((prev) => {
      const next = [entry, ...prev.filter((item) => item.image !== entry.image)].slice(
        0,
        HISTORY_LIMIT,
      );
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const clear = useCallback(() => save([]), []);

  return { items, remember, clear };
}

const timeAgo = (at) => {
  const seconds = Math.max(1, Math.round((Date.now() - at) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
};

function HistoryMenu({ items, onPick, onClear }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-xs font-black text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-950"
        >
          <History className="h-4 w-4" />
          History
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[21rem]">
        <DropdownMenuLabel>Copied gradients</DropdownMenuLabel>
        {items.length ? (
          items.map((item) => (
            <DropdownMenuItem
              key={item.id}
              onSelect={() => onPick(item)}
              className="gap-3"
            >
              <span
                className="h-9 w-14 shrink-0 rounded-lg ring-1 ring-slate-900/10"
                style={swatchStyle(item.image)}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-black text-slate-950">
                  {item.name}
                </span>
                <span className="block truncate text-[10px] font-semibold text-slate-400">
                  {item.label} · {timeAgo(item.at)}
                </span>
              </span>
            </DropdownMenuItem>
          ))
        ) : (
          <p className="px-3 pb-2 pt-1 text-xs font-semibold leading-5 text-slate-500">
            Copy a gradient and it lands here. Saved on this device only.
          </p>
        )}
        {items.length ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onClear} className="text-slate-500">
              <Trash2 className="h-3.5 w-3.5 shrink-0" />
              Clear history
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* The stop bar: a preview of the layer with a handle per stop. Faded stops
   are painted at their real alpha over the checker, so the bar reads the way
   the export will. */
function StopBar({ stops, activeId, onSelect, onMove }) {
  const ref = useRef(null);
  const ordered = sortedStops(stops);

  const move = (event, id) => {
    const rect = ref.current.getBoundingClientRect();
    const pos = Math.round(clamp01((event.clientX - rect.left) / rect.width) * 100);
    onMove(id, pos);
  };

  return (
    <div>
      <div
        ref={ref}
        className="relative h-12 overflow-hidden rounded-2xl ring-1 ring-slate-900/10"
        style={{
          backgroundImage: `linear-gradient(90deg, ${ordered
            .map((stop) => stopCss(stop, 100))
            .join(", ")}), ${CHECKER}`,
          backgroundSize: "auto, 14px 14px",
        }}
      >
        {ordered.map((stop) => (
          <button
            key={stop.id}
            type="button"
            aria-label={`Stop ${stop.color} at ${stop.pos} percent`}
            aria-pressed={stop.id === activeId}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              onSelect(stop.id);
              move(event, stop.id);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event, stop.id);
            }}
            style={{ left: `${stop.pos}%`, background: stop.color }}
            className={`absolute top-1/2 h-11 w-6 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 shadow-md ${
              stop.id === activeId ? "border-slate-950" : "border-white"
            }`}
          />
        ))}
      </div>
      <div className="relative mt-1 h-4">
        {ordered.map((stop) => (
          <span
            key={stop.id}
            style={{ left: `${stop.pos}%` }}
            className="absolute -translate-x-1/2 font-highlight text-[10px] font-bold text-slate-500"
          >
            {stop.pos}%
          </span>
        ))}
      </div>
    </div>
  );
}

/* The angle of a linear or conic gradient, set by dragging the dot. */
function AngleDial({ angle, onChange }) {
  const ref = useRef(null);

  const pick = (event) => {
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let deg = Math.round((Math.atan2(event.clientX - cx, cy - event.clientY) * 180) / Math.PI);
    if (deg < 0) deg += 360;
    onChange(deg);
  };

  const rad = ((angle - 90) * Math.PI) / 180;

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Angle"
      aria-valuenow={angle}
      aria-valuemin={0}
      aria-valuemax={360}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") onChange((angle + 355) % 360);
        if (event.key === "ArrowRight") onChange((angle + 5) % 360);
      }}
      className="relative h-16 w-16 shrink-0 cursor-pointer touch-none rounded-full bg-slate-50 ring-1 ring-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <span
        className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-950 ring-2 ring-white"
        style={{
          left: `calc(50% + ${Math.cos(rad) * 20}px)`,
          top: `calc(50% + ${Math.sin(rad) * 20}px)`,
        }}
      />
    </div>
  );
}

/* ── the library dialog ─────────────────────────────────────────────── */

function PresetLibrary({
  open,
  onOpenChange,
  onPick,
  category,
  setCategory,
  query,
  setQuery,
  kind,
  setKind,
}) {
  /* Typing a search widens the net to the whole library. Narrowing a query by
     a filter set two clicks earlier is how a search box ends up returning
     nothing for a name that plainly exists. */
  const searching = query.trim().length > 0;
  /* The families on offer are the ones this kind actually has: Normal and
     Transparent are single families, Creative is the other nine. */
  const families = GRADIENT_CATEGORIES.filter((family) =>
    PRESET_CARDS.some((preset) => presetKind(preset) === kind && preset.category === family),
  );
  const shown = PRESET_CARDS.filter((preset) => {
    const matchesName =
      preset.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      preset.category.toLowerCase().includes(query.trim().toLowerCase());
    if (searching) return matchesName;
    const kindOk = presetKind(preset) === kind;
    const familyOk = category === "All" || preset.category === category;
    return kindOk && familyOk;
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[86vh] max-h-[44rem] w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] flex-col gap-0 overflow-hidden rounded-[1.75rem] bg-white p-0 sm:max-w-[min(1060px,calc(100vw-3rem))]">
        <DialogHeader className="shrink-0 border-b border-slate-100 px-5 pb-4 pt-5 text-left">
          <DialogTitle className="font-heading text-xl">Gradient library</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-slate-500">
            Search by name, or browse by kind and family. Picking one applies it straight away.
          </DialogDescription>
          <label className="mt-3 flex h-11 items-center gap-2 rounded-xl bg-[#f6f3ee] px-3 ring-1 ring-slate-200 focus-within:ring-primary">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search gradients"
              aria-label="Search gradients"
              className="w-full min-w-0 bg-transparent text-sm font-medium text-slate-950 outline-none placeholder:text-slate-400"
            />
          </label>
          <KindTabs
            className="mt-3 max-w-[26rem]"
            value={kind}
            onChange={(next) => {
              setKind(next);
              setCategory("All");
            }}
          />
          {families.length > 1 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {["All", ...families].map((name) => (
                <Chip
                  key={name}
                  active={category === name}
                  onClick={() => setCategory(name)}
                  className="h-10"
                >
                  {name}
                </Chip>
              ))}
            </div>
          ) : null}
        </DialogHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="px-5 py-4">
          {shown.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {shown.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onPick(preset)}
                  className="group rounded-2xl p-1.5 text-left ring-1 ring-slate-100 transition hover:ring-primary/40"
                >
                  <span
                    className="block h-24 rounded-xl ring-1 ring-slate-900/5"
                    style={swatchStyle(preset.css)}
                  />
                  <span className="mt-2 block truncate text-xs font-black text-slate-950">
                    {preset.name}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-slate-400">
                    {preset.category}
                    {preset.layerCount > 1 ? ` · ${preset.layerCount} layers` : ""}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm font-semibold text-slate-500">
              No gradient matches that search.
            </p>
          )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

/* ── share links ────────────────────────────────────────────────────── */

/*
 * A shared link is untrusted input wearing a friendly hat, so every field is
 * checked against the values the editor itself can produce before it is let
 * near the state. Anything unexpected falls back to the starter gradient.
 */
const clampShared = (value, min, max, fallback) => {
  const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.min(max, Math.max(min, n));
};

const parseSharedLayers = (raw) => {
  if (!Array.isArray(raw) || !raw.length) return null;

  const layers = raw.slice(0, MAX_LAYERS).map((layer, layerIndex) => {
    if (!layer || typeof layer !== "object" || !Array.isArray(layer.p)) return null;
    const stops = layer.p.slice(0, 8).map((stop, stopIndex) => {
      if (!Array.isArray(stop) || !HEX_PATTERN.test(String(stop[0] || "").toUpperCase())) return null;
      /* stop[2] is the stop's alpha. Links from the first version stored a
         1/0 "faded" flag instead; 1 meant faded there but means opaque here,
         so an exact 1 is read as opaque either way and only old 0s lose. */
      const alpha = typeof stop[2] === "number" ? clampShared(stop[2], 0, 1, 1) : 1;
      return {
        id: `shared-${layerIndex}-${stopIndex}`,
        color: String(stop[0]).toUpperCase(),
        fade: alpha >= 1 ? false : alpha,
        pos: Math.round(clampShared(stop[1], 0, 100, stopIndex * 100)),
      };
    });
    if (stops.length < 2 || stops.some((stop) => !stop)) return null;

    return {
      id: `shared-${layerIndex}`,
      type: TYPES.some((type) => type.id === layer.t) ? layer.t : "linear",
      angle: Math.round(clampShared(layer.a, 0, 360, 135)),
      x: Math.round(clampShared(layer.x, 0, 100, 50)),
      y: Math.round(clampShared(layer.y, 0, 100, 50)),
      shape: layer.s === "ellipse" ? "ellipse" : "circle",
      opacity: Math.round(clampShared(layer.o, 0, 100, 100)),
      blend: BLENDS.includes(layer.b) ? layer.b : "normal",
      stops,
    };
  });

  return layers.some((layer) => !layer) ? null : layers;
};

const parseSharedAnimation = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  return {
    type: ANIMATIONS.some((option) => option.id === raw.type) ? raw.type : "none",
    duration: clampShared(raw.duration, 1, 30, 8),
    easing:
      typeof raw.easing === "string" && EASINGS.some((option) => option.id === raw.easing)
        ? raw.easing
        : "linear",
    alternate: Boolean(raw.alternate),
    loop: raw.loop !== false,
  };
};

/* ── the tool ───────────────────────────────────────────────────────── */

export default function CssGradientGenerator() {
  const [layers, setLayers] = useState(() => presetToLayers(STARTER_PRESET));
  const [activeLayer, setActiveLayer] = useState(0);
  const [presetName, setPresetName] = useState(STARTER_PRESET.name);
  const [animation, setAnimation] = useState({
    type: STARTER_PRESET.motion?.type || "pan",
    duration: STARTER_PRESET.motion?.duration || 8,
    easing: "linear",
    alternate: false,
  });
  const [playing, setPlaying] = useState(true);
  const [grain, setGrain] = useState(STARTER_PRESET.grain || 0);
  const [surface, setSurface] = useState("card");
  const [format, setFormat] = useState("CSS");
  const [copied, setCopied] = useState("");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [stopRow, setStopRow] = useState(0);
  const [kind, setKind] = useState(() => presetKind(STARTER_PRESET));
  const [moreShapes, setMoreShapes] = useState(false);
  const [moreAnim, setMoreAnim] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [canPick, setCanPick] = useState(false);

  const current = layers[Math.min(activeLayer, layers.length - 1)] || layers[0];

  /* The picker always edits one stop: the top layer's selected row. */
  const stops = sortedStops(current.stops);
  const activeStop = stops[Math.min(stopRow, stops.length - 1)];
  const activeHex =
    activeStop && HEX_PATTERN.test(activeStop.color) ? activeStop.color : "#FFFFFF";
  const activeAlpha = activeStop ? stopAlphaOf(activeStop, 100) : 1;
  const activeHsv = hexToHsv(activeHex);
  const activeRgb = hexToRgb(activeHex);
  const activeRgba = rgbaOf(activeHex, Number(activeAlpha.toFixed(2)));
  const textMode = surface === "text";
  const animateAngle = animation.type === "angle";
  const animated = animation.type !== "none";

  /* Someone who has asked their system to stop moving things gets a still
     gradient until they press play themselves. */
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  /* A shared link is read after mount rather than during render, so the server
     and the first client render are always the same document. */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = new URLSearchParams(window.location.search).get("g");
    if (!raw) return;
    try {
      const data = JSON.parse(atob(raw));
      const sharedLayers = parseSharedLayers(data?.l);
      if (sharedLayers) {
        setLayers(sharedLayers);
        setPresetName("Shared gradient");
      }
      const sharedAnimation = parseSharedAnimation(data?.n);
      if (sharedAnimation) setAnimation(sharedAnimation);
      if (typeof data?.g === "number") setGrain(Math.min(60, Math.max(0, data.g)));
    } catch {
      /* A malformed share link falls back to the starter gradient. */
    }
  }, []);

  const image = useMemo(
    () => backgroundImageCss(layers, animateAngle, ", "),
    [layers, animateAngle],
  );

  /* Does the page show through this composition? Only the bottom layer can
     answer that: if it fades out or is translucent, everything above it is
     already sitting on glass, so the overlay needs dark ink to stay readable. */
  const seeThrough = useMemo(() => {
    const bottom = layers[layers.length - 1];
    if (!bottom) return false;
    return bottom.stops.some((stop) => stopAlphaOf(stop, bottom.opacity) < 1);
  }, [layers]);

  /* The pills and the label sit on the gradient, so they need to know whether
     the thing behind them is dark or light. */
  const onLight = textMode || seeThrough;

  const previewCss = useMemo(() => {
    const blends = blendList(layers);
    const lines = [];

    if (animateAngle) {
      lines.push(
        `@property ${ANGLE_PROP} { syntax: "<angle>"; inherits: false; initial-value: 0deg; }`,
      );
    }

    lines.push(`.${LIVE_CLASS} {`);
    lines.push(`  background-image: ${image};`);
    if (needsSize(animation.type)) lines.push(`  background-size: ${sizeFor(animation.type)};`);
    lines.push("  background-position: 0% 50%;");
    if (blends) lines.push(`  background-blend-mode: ${blends};`);
    lines.push("  position: relative;");
    lines.push("  isolation: isolate;");
    lines.push("}");

    if (animated) {
      lines.push(keyframesFor(animation.type, `${PREVIEW_PREFIX}-${animation.type}`));
      lines.push(
        `.${LIVE_CLASS} { animation: ${animationValue(
          animation,
          PREVIEW_PREFIX,
        )}; animation-play-state: ${playing ? "running" : "paused"}; }`,
      );
    }

    if (grain > 0) {
      lines.push(
        `.${LIVE_CLASS}.${GRAIN_CLASS}::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background-image: ${GRAIN_URL}; opacity: ${(
          grain / 100
        ).toFixed(2)}; mix-blend-mode: overlay; pointer-events: none; }`,
      );
    }

    lines.push(
      `.${LIVE_CLASS}--text { -webkit-background-clip: text; background-clip: text; color: transparent; }`,
    );

    return lines.join("\n");
  }, [image, layers, animation, animated, animateAngle, grain, playing]);

  const exportCtx = useMemo(
    () => ({ layers, animation, grain, surface }),
    [layers, animation, grain, surface],
  );

  const svgMarkup = useMemo(() => buildSvg(layers), [layers]);

  const exportValue = useMemo(
    () => buildExportValue(format, exportCtx, svgMarkup),
    [format, exportCtx, svgMarkup],
  );

  const svgUnavailable = format === "SVG" && !svgMarkup;

  const patchLayer = (patch, index = activeLayer) =>
    setLayers((prev) =>
      prev.map((layer, layerIndex) =>
        layerIndex === index
          ? { ...layer, ...(typeof patch === "function" ? patch(layer) : patch) }
          : layer,
      ),
    );

  const patchStop = (stopId, patch) =>
    patchLayer((layer) => ({
      stops: layer.stops.map((stop) =>
        stop.id === stopId ? { ...stop, ...(typeof patch === "function" ? patch(stop) : patch) } : stop,
      ),
    }));

  const addStop = (fade) =>
    patchLayer((layer) => {
      const ordered = sortedStops(layer.stops);
      const last = ordered[ordered.length - 1] || { pos: 100, color: "#FFFFFF" };
      const before = ordered[ordered.length - 2] || { pos: 0, color: "#000000" };
      return {
        stops: [
          ...layer.stops,
          {
            id: `stop-${Date.now()}`,
            color: last.color,
            fade,
            pos: Math.round((before.pos + last.pos) / 2),
          },
        ],
      };
    });

  const removeStop = (stopId) =>
    patchLayer((layer) => ({
      stops:
        layer.stops.length <= 2 ? layer.stops : layer.stops.filter((stop) => stop.id !== stopId),
    }));

  const applyPreset = (preset) => {
    const nextLayers = presetToLayers(preset);
    setLayers(nextLayers);
    setActiveLayer(0);
    setStopRow(0);
    setPresetName(preset.name);
    setKind(presetKind(preset));
    /* A preset built on a repeating shape or a secondary motion opens the
       shelf its controls live on, so what you picked is what you can see. */
    if (nextLayers[0] && !TOP_TYPES.includes(nextLayers[0].type)) setMoreShapes(true);
    if (preset.motion) {
      setAnimation((prev) => ({
        ...prev,
        type: preset.motion.type,
        duration: preset.motion.duration || prev.duration,
      }));
      if (!PRIMARY_ANIMATIONS.includes(preset.motion.type)) setMoreAnim(true);
      setPlaying(true);
    }
    setGrain(preset.grain || 0);
    trackEvent("gradient_apply_preset", { preset: preset.name, category: preset.category });
  };

  useEffect(() => {
    setCanPick(typeof window !== "undefined" && "EyeDropper" in window);
  }, []);

  /* The EyeDropper API is Chromium-only; the button hides itself elsewhere. */
  const pickFromScreen = async () => {
    if (typeof window === "undefined" || !("EyeDropper" in window)) return;
    try {
      const result = await new window.EyeDropper().open();
      if (result?.sRGBHex && activeStop) {
        patchStop(activeStop.id, { color: result.sRGBHex.toUpperCase() });
      }
    } catch {
      /* The user closed the eyedropper without picking. */
    }
  };

  const surprise = () => {
    const pool = GRADIENT_PRESETS.filter((preset) => preset.name !== presetName);
    applyPreset(pool[Math.floor(Math.random() * pool.length)]);
    setShuffleSeed((seed) => seed + 1);
  };

  const reset = () => {
    applyPreset(STARTER_PRESET);
    setSurface("card");
  };

  const addLayer = () => {
    setLayers((prev) => [
      ...prev,
      {
        id: `layer-${Date.now()}`,
        type: "radial",
        angle: 0,
        x: 50,
        y: 50,
        shape: "circle",
        opacity: 60,
        blend: "screen",
        stops: [
          { id: `layer-stop-${Date.now()}`, color: "#FFFFFF", fade: false, pos: 0 },
          { id: `layer-stop-${Date.now() + 1}`, color: "#FFFFFF", fade: true, pos: 60 },
        ],
      },
    ]);
    setActiveLayer(layers.length);
    setStopRow(0);
    setPresetName("Custom");
  };

  const removeLayer = (index) => {
    if (layers.length <= 1) return;
    setLayers((prev) => prev.filter((_, layerIndex) => layerIndex !== index));
    setStopRow(0);
    setActiveLayer((prev) => Math.max(0, prev > index ? prev - 1 : Math.min(prev, layers.length - 2)));
  };

  const { items: historyItems, remember, clear: clearHistory } = useHistory();

  /* A copy is a save: whatever was on the canvas when you copied it, kept on
     this device so you can get back to it. */
  const rememberCopy = (label) =>
    remember({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: presetName,
      label,
      image,
      at: Date.now(),
      category: findPreset(presetName)?.category || "Normal",
      animation,
      grain,
      layers: layers.map((layer) => ({
        type: layer.type,
        angle: layer.angle,
        x: layer.x,
        y: layer.y,
        shape: layer.shape,
        opacity: layer.opacity,
        blend: layer.blend,
        stops: layer.stops.map((stop) => ({
          color: stop.color,
          pos: stop.pos,
          fade: stop.fade,
        })),
      })),
    });

  const openHistoryItem = (item) => {
    const restored = (item.layers || []).map((layer, layerIndex) => ({
      ...layer,
      id: `history-${item.id}-${layerIndex}`,
      stops: (layer.stops || []).map((stop, stopIndex) => ({
        ...stop,
        id: `history-${item.id}-${layerIndex}-${stopIndex}`,
      })),
    }));
    if (!restored.length) return;
    setLayers(restored);
    setActiveLayer(0);
    setStopRow(0);
    setPresetName(item.name || "Copied gradient");
    setKind(presetKind({ category: item.category }));
    if (item.animation) setAnimation((prev) => ({ ...prev, ...item.animation }));
    if (typeof item.grain === "number") setGrain(item.grain);
    setPlaying(Boolean(item.animation && item.animation.type !== "none"));
  };

  const copy = async (value, label, type) => {
    await copyText(value, label, { tool_slug: "gradient-generator", copy_type: type });
    rememberCopy(label || "Copied");
    setCopied(type);
    setTimeout(() => setCopied(""), 1400);
  };

  const share = async () => {
    const payload = {
      l: layers.map((layer) => ({
        t: layer.type,
        a: layer.angle,
        x: layer.x,
        y: layer.y,
        s: layer.shape,
        o: layer.opacity,
        b: layer.blend,
        /* The third slot carries the stop's alpha, so a half-faded stop
           survives the trip instead of arriving fully opaque. */
        p: layer.stops.map((stop) => [stop.color, stop.pos, Number(stopAlphaOf(stop, 100).toFixed(2))]),
      })),
      n: animation,
      g: grain,
    };
    /* encodeURIComponent because base64's "+" reads as a space in a query
       string, which would quietly corrupt the payload on the other end. */
    const url = `${window.location.origin}/tools/gradient-generator?g=${encodeURIComponent(
      btoa(JSON.stringify(payload)),
    )}`;
    await copyText(url, "Share link copied", {
      tool_slug: "gradient-generator",
      copy_type: "share_url",
    });
    rememberCopy("Share link");
    setCopied("share");
    setTimeout(() => setCopied(""), 1400);
  };

  /* The format is a parameter, not the state: the Export menu picks a format
     and downloads in the same click, before any state change could land. */
  const download = (formatName = format) => {
    const files = {
      CSS: ["pixholm-gradient.css", "text/css"],
      Tailwind: ["pixholm-gradient.tailwind.js", "text/javascript"],
      SCSS: ["pixholm-gradient.scss", "text/x-scss"],
      SVG: ["pixholm-gradient.svg", "image/svg+xml"],
      HTML: ["pixholm-gradient.html", "text/html"],
    };
    const [filename, mime] = files[formatName] || files.CSS;
    const value = buildExportValue(formatName, exportCtx, svgMarkup);
    const blob = new Blob([value], { type: mime });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
    rememberToolHistory("gradient-generator", { label: "Exported gradient", format: formatName });
    trackEvent("gradient_download", { format: formatName });
  };

  const grainOn = grain > 0;

  /* The sweep animates a custom property that only linear and conic layers
     read, so on a stack of pure radials it would run and change nothing. */
  const hasAngleLayer = layers.some((layer) => ANGLE_TYPES.includes(layer.type));

  /* The strip carries the preset you are on plus three more from the same
     kind, so browsing stays contextual without the whole library on the page. */
  const stripPresets = useMemo(() => {
    const pool = PRESET_CARDS.filter((preset) => presetKind(preset) === kind);
    const family = pool.length > 1 ? pool : PRESET_CARDS;
    const active = family.find((preset) => preset.name === presetName) || family[0];
    const rest = family.filter((preset) => preset.name !== active.name);
    const picked = [];
    let cursor = rest.length ? (shuffleSeed * 17) % rest.length : 0;
    /* 17 shares no factor with the library size, so each tap lands on a
       different set — and the arithmetic keeps server and client identical. */
    while (picked.length < 3 && picked.length < rest.length) {
      const candidate = rest[cursor % rest.length];
      if (!picked.some((entry) => entry.name === candidate.name)) picked.push(candidate);
      cursor += 17;
    }
    return [active, ...picked];
  }, [presetName, shuffleSeed, kind]);

  return (
    <main className="bg-[#f6f3ee] text-slate-950">
      <style dangerouslySetInnerHTML={{ __html: previewCss }} />

      <section className="mx-auto flex w-full max-w-[1720px] flex-col px-4 pb-24 md:px-8 lg:px-10 lg:pb-16">
        {/* ── one row of actions across the top ─────────────────────── */}
        <header className="flex flex-wrap items-center justify-between gap-3 py-3 lg:sticky lg:top-0 lg:z-40 lg:-mx-10 lg:border-b lg:border-slate-900/5 lg:bg-[#f6f3ee] lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="h-11 w-11 shrink-0 rounded-2xl ring-1 ring-slate-900/10"
              style={swatchStyle(image)}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h1 className="truncate font-heading text-xl leading-tight">CSS Gradient Generator</h1>
              <p className="truncate text-xs font-semibold text-slate-500">
                Create beautiful gradients, effortlessly.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <HistoryMenu
              items={historyItems}
              onPick={openHistoryItem}
              onClear={clearHistory}
            />
            <Button
              variant="outline"
              onClick={surprise}
              className="border-0 bg-white px-5 text-xs font-black text-slate-600 ring-1 ring-slate-200 hover:translate-y-0 hover:border-0 hover:bg-white hover:text-slate-950"
            >
              <Sparkles className="h-4 w-4" />
              Surprise me
            </Button>
            <Button
              variant="outline"
              onClick={reset}
              className="border-0 bg-white px-5 text-xs font-black text-slate-600 ring-1 ring-slate-200 hover:translate-y-0 hover:border-0 hover:bg-white hover:text-slate-950"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button
              variant="outline"
              onClick={share}
              className="border-0 bg-white px-5 text-xs font-black text-slate-600 ring-1 ring-slate-200 hover:translate-y-0 hover:border-0 hover:bg-white hover:text-slate-950"
            >
              <Link2 className="h-4 w-4" />
              {copied === "share" ? "Copied" : "Share"}
            </Button>
            <Dropdown
              label="Save"
              icon={Save}
              align="right"
              options={[
                { id: "link", label: "Copy share link", icon: Link2 },
                { id: "css", label: "Copy CSS", icon: FileCode },
                { id: "tailwind", label: "Copy Tailwind", icon: FileCode },
              ]}
              onSelect={(id) => {
                if (id === "link") share();
                else if (id === "css") copy(buildCssExport(exportCtx), "CSS copied", "css");
                else copy(buildTailwindExport(exportCtx), "Tailwind copied", "tailwind");
              }}
            />
            <Dropdown
              label="Export"
              icon={Download}
              align="right"
              variant="primary"
              options={EXPORT_FORMATS.map((name) => ({ id: name, label: `Download ${name}` }))}
              onSelect={(id) => {
                setFormat(id);
                download(id);
              }}
            />
          </div>
        </header>

        {/* ── the gradient, the full width of the page ─────────────── */}
        <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-30 -mx-4 bg-[#f6f3ee] px-4 pb-1 md:top-0 lg:static lg:z-auto lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0">
          <div
            className={`relative w-full overflow-hidden ${
              textMode ? "bg-white/60" : LIVE_CLASS
            } ${grainOn && !textMode ? GRAIN_CLASS : ""} ${
              surface === "band" ? "rounded-none" : "rounded-[1.6rem]"
            } h-[190px] sm:h-[250px] lg:h-[320px]`}
            style={
              textMode
                ? undefined
                : swatchStyle(image, needsSize(animation.type) ? sizeFor(animation.type) : "auto")
            }
          >
            {textMode ? (
              <div className="absolute inset-x-0 top-0 grid h-full place-items-center px-6">
                <input
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  aria-label="Preview caption"
                  placeholder="A more colourful world."
                  spellCheck={false}
                  className={`${LIVE_CLASS} w-full min-w-0 bg-clip-text text-center font-heading text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.08] !text-transparent outline-none placeholder:text-slate-400`}
                  style={{ backgroundImage: image }}
                />
              </div>
            ) : (
              <>
                <div className="absolute inset-y-0 left-0 flex max-w-[70%] flex-col justify-center gap-1.5 pl-5 pr-4 sm:max-w-[62%] sm:pl-7">
                  <input
                    value={caption}
                    onChange={(event) => setCaption(event.target.value)}
                    aria-label="Preview caption"
                    placeholder="A more colourful world."
                    spellCheck={false}
                    className={`w-full min-w-0 bg-transparent font-heading text-[clamp(1.15rem,2.4vw,2.3rem)] leading-[1.06] outline-none ${
                      seeThrough
                        ? "!text-slate-900 placeholder:text-slate-400"
                        : "!text-white placeholder:text-white/70 drop-shadow-[0_2px_16px_rgba(15,23,42,0.35)]"
                    }`}
                  />
                  <span
                    className={`hidden text-[10px] font-black uppercase tracking-[0.24em] sm:block ${
                      seeThrough ? "text-slate-500" : "text-white/85"
                    }`}
                  >
                    Gradients for creators
                  </span>
                </div>
                <button
                  type="button"
                  onClick={addLayer}
                  disabled={layers.length >= MAX_LAYERS}
                  title="Add a layer"
                  aria-label="Add a layer"
                  className={`absolute right-4 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full ring-1 backdrop-blur transition disabled:opacity-40 sm:right-6 sm:grid ${
                    seeThrough
                      ? "bg-white/70 text-slate-700 ring-slate-900/10 hover:bg-white"
                      : "bg-white/15 text-white ring-white/30 hover:bg-white/25"
                  }`}
                >
                  <Plus className="h-6 w-6" />
                </button>
              </>
            )}

            <span
              className={`pointer-events-none absolute left-5 top-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] sm:left-7 ${
                textMode || seeThrough ? "text-slate-500" : "text-white/85"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              Live preview
            </span>

            <div className="thin-scroll absolute inset-x-3 bottom-3 flex items-center gap-2 overflow-x-auto sm:inset-x-4 sm:bottom-4">
              {SURFACES.map(({ id, label, icon: Icon }) => (
                <Chip
                  key={id}
                  glass
                  onLight={onLight}
                  active={surface === id}
                  onClick={() => setSurface(id)}
                  className="h-10 shrink-0"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Chip>
              ))}
              <Chip
                glass
                onLight={onLight}
                active={playing}
                onClick={() => setPlaying((prev) => !prev)}
                className="h-10 shrink-0"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "Pause" : "Play"}
              </Chip>
            </div>
          </div>
        </div>

        {/* ── the editors ──────────────────────────────────────────── */}
        <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_470px] xl:grid-cols-[minmax(0,1fr)_510px]">
          <div className="min-w-0 space-y-3">
            <Card
              title="Colour picker"
              hint={
                activeStop
                  ? `Editing ${activeHex} at ${activeStop.pos}% — ${layers.length > 1 ? `layer ${activeLayer + 1}` : "the only layer"}.`
                  : "Pick a gradient to start editing."
              }
              action={
                canPick ? (
                  <button
                    type="button"
                    onClick={pickFromScreen}
                    title="Pick a colour from the screen"
                    aria-label="Pick a colour from the screen"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f6f3ee] text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-950"
                  >
                    <Pipette className="h-4 w-4" />
                  </button>
                ) : null
              }
            >
              <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
                <div className="space-y-2">
                  <SvSquare
                    h={activeHsv.h}
                    s={activeHsv.s}
                    v={activeHsv.v}
                    color={activeHex}
                    onChange={(s, v) => {
                      if (activeStop) patchStop(activeStop.id, { color: hsvToHex(activeHsv.h, s, v) });
                    }}
                  />
                  <DragBar
                    value={Math.round(activeHsv.h)}
                    min={0}
                    max={360}
                    ariaLabel="Hue"
                    background={HUE_TRACK}
                    handleColor={activeHex}
                    onChange={(h) => {
                      if (activeStop) {
                        patchStop(activeStop.id, {
                          color: hsvToHex(h, activeHsv.s || 1, activeHsv.v || 1),
                        });
                      }
                    }}
                  />
                  <div className="flex items-center gap-2">
                    <DragBar
                      value={Math.round(activeAlpha * 100)}
                      min={0}
                      max={100}
                      ariaLabel="Alpha"
                      background={`linear-gradient(90deg, ${rgbaOf(activeHex, 0)} 0%, ${activeHex} 100%), ${CHECKER}`}
                      backgroundSize="auto, 12px 12px"
                      handleColor="#ffffff"
                      onChange={(next) => {
                        if (activeStop) {
                          patchStop(activeStop.id, { fade: next >= 100 ? false : next / 100 });
                        }
                      }}
                      className="flex-1"
                    />
                    <span className="w-10 shrink-0 text-right font-highlight text-[11px] font-bold text-slate-500">
                      {Math.round(activeAlpha * 100)}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-[#f6f3ee] px-3 ring-1 ring-slate-200 focus-within:ring-primary">
                      <span className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
                        HEX
                      </span>
                      <input
                        value={activeHex}
                        aria-label="Hex value"
                        spellCheck={false}
                        onChange={(event) => {
                          const next = event.target.value.toUpperCase();
                          if (activeStop && HEX_PATTERN.test(next)) {
                            patchStop(activeStop.id, { color: next });
                          }
                        }}
                        className="w-full min-w-0 bg-transparent font-highlight text-xs font-bold text-slate-950 outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => copy(activeHex, "Hex copied", "hex")}
                      title="Copy the hex"
                      aria-label="Copy the hex"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f6f3ee] text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-950"
                    >
                      {copied === "hex" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="flex h-11 min-w-0 flex-1 items-center truncate rounded-xl bg-[#f6f3ee] px-3 font-highlight text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                      {activeRgba}
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(activeRgba, "RGBA copied", "rgba")}
                      title="Copy the rgba value"
                      aria-label="Copy the rgba value"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f6f3ee] text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-950"
                    >
                      {copied === "rgba" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {CHANNELS.map((channel) => (
                      <label key={channel} className="block">
                        <span className="mb-1 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
                          {channel}
                        </span>
                        <Stepper
                          value={
                            channel === "A"
                              ? Math.round(activeAlpha * 100)
                              : Math.round(activeRgb[channel.toLowerCase()])
                          }
                          min={0}
                          max={channel === "A" ? 100 : 255}
                          ariaLabel={channel}
                          onChange={(next) => {
                            if (!activeStop) return;
                            if (channel === "A") {
                              patchStop(activeStop.id, { fade: next >= 100 ? false : next / 100 });
                            } else {
                              patchStop(activeStop.id, {
                                color: rgbToHex({ ...activeRgb, [channel.toLowerCase()]: next }),
                              });
                            }
                          }}
                          className="bg-[#f6f3ee] ring-slate-200"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card
              title="Gradient stops"
              hint="Drag a handle to move a colour. The picker above edits whichever stop is selected."
              action={
                <Chip
                  onClick={() => addStop(false)}
                  disabled={current.stops.length >= 8}
                  className="h-10"
                  title={current.stops.length >= 8 ? "Eight stops is the maximum" : "Add a stop"}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add stop
                </Chip>
              }
            >
              <div className="mt-3">
                <StopBar
                  stops={current.stops}
                  activeId={activeStop ? activeStop.id : ""}
                  onSelect={(id) => setStopRow(Math.max(0, stops.findIndex((stop) => stop.id === id)))}
                  onMove={(id, pos) => patchStop(id, { pos })}
                />
              </div>

              <div className="mt-2 space-y-2">
                {stops.map((stop, index) => (
                  <div
                    key={stop.id}
                    className={`flex flex-wrap items-center gap-2 rounded-xl p-2 transition ${
                      index === stopRow ? "bg-white ring-1 ring-primary/30" : "bg-white/60"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setStopRow(index)}
                      aria-label={`Edit stop ${stop.color}`}
                      title="Edit this stop's colour above"
                      className={`h-10 w-10 shrink-0 rounded-lg ring-1 transition ${
                        index === stopRow ? "ring-2 ring-primary" : "ring-black/10"
                      }`}
                      style={{
                        backgroundImage: `linear-gradient(${rgbaOf(stop.color, Number(stopAlphaOf(stop, 100).toFixed(2)))}, ${rgbaOf(stop.color, Number(stopAlphaOf(stop, 100).toFixed(2)))}), ${CHECKER}`,
                        backgroundSize: "auto, 12px 12px",
                      }}
                    />
                    <span className="flex min-w-[8rem] flex-1 items-center gap-2">
                      <DragBar
                        value={stop.pos}
                        min={0}
                        max={100}
                        ariaLabel={`Position ${stop.pos} percent`}
                        background={`linear-gradient(90deg, ${stops
                          .map((entry) => stopCss(entry, 100))
                          .join(", ")})`}
                        handleColor={stop.color}
                        onChange={(pos) => {
                          setStopRow(index);
                          patchStop(stop.id, { pos });
                        }}
                        className="flex-1"
                        trackClass="h-2.5"
                      />
                      <Stepper
                        value={stop.pos}
                        min={0}
                        max={100}
                        suffix="%"
                        ariaLabel="Position"
                        onChange={(pos) => {
                          setStopRow(index);
                          patchStop(stop.id, { pos });
                        }}
                        className="w-[5.5rem] shrink-0"
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => removeStop(stop.id)}
                      disabled={current.stops.length <= 2}
                      aria-label="Remove stop"
                      title="Remove this stop"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-400 transition hover:bg-white hover:text-rose-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                {layers.length > 1 ? (
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Label className="shrink-0">Blend</Label>
                    <Select
                      value={current.blend}
                      onValueChange={(next) => patchLayer({ blend: next })}
                    >
                      <SelectTrigger aria-label="Blend mode" className="min-w-0 flex-1">
                        <SelectValue placeholder="Blend mode" />
                      </SelectTrigger>
                      <SelectContent>
                        {BLENDS.map((blend) => (
                          <SelectItem key={blend} value={blend}>
                            {blend}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-500">
                    Add another layer to blend this one with what is underneath.
                  </span>
                )}
                <Switch checked={grain > 0} onChange={(on) => setGrain(on ? 18 : 0)} label="Grain" />
              </div>

              {grain > 0 ? (
                <div className="mt-3">
                  <SliderRow
                    label="Grain amount"
                    value={grain}
                    min={2}
                    max={60}
                    suffix="%"
                    onChange={setGrain}
                  />
                </div>
              ) : null}
            </Card>

            <Card className="mt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-lg leading-tight">Preview and code</h2>
                  {EXPORT_FORMATS.map((name) => (
                    <Chip
                      key={name}
                      active={format === name}
                      onClick={() => setFormat(name)}
                      className="h-10"
                    >
                      {name}
                    </Chip>
                  ))}
                </div>
                <Button
                  type="button"
                  onClick={() => copy(exportValue, `${format} copied`, format.toLowerCase())}
                  disabled={svgUnavailable}
                  className="bg-primary px-5 text-xs font-black text-white hover:bg-primary/90"
                >
                  {copied === format.toLowerCase() ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  Copy code
                </Button>
              </div>

              {svgUnavailable ? (
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-semibold leading-5 text-amber-900">
                  SVG has no conic primitive. Switch the layer type to linear or radial to export
                  SVG.
                </p>
              ) : null}

              <pre className="thin-scroll mt-3 max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-950 p-4 font-highlight text-[11px] leading-6 text-slate-100">
                {exportValue}
              </pre>
            </Card>
          </div>

          {/* ── everything that shapes the gradient ──────────────────── */}
          <div className="min-w-0 space-y-3">
            <Card
              title="Presets"
              hint="Beautiful gradients to get you started."
              action={
                <div className="flex items-center gap-2">
                  <Switch
                    checked={playing}
                    onChange={(next) => {
                      setPlaying(next);
                      if (next && animation.type === "none") {
                        setAnimation((prev) => ({ ...prev, type: "pan" }));
                      }
                    }}
                    label="Animate"
                  />
                  <button
                    type="button"
                    onClick={surprise}
                    title="Shuffle the presets"
                    aria-label="Shuffle the presets"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f6f3ee] text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-950"
                  >
                    <Shuffle className="h-4 w-4" />
                  </button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLibraryOpen(true)}
                    className="border-0 bg-[#f6f3ee] px-4 text-xs font-black text-slate-600 ring-1 ring-slate-200 hover:translate-y-0 hover:border-0 hover:bg-white hover:text-slate-950"
                  >
                    View all <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              }
            >
              <KindTabs
                className="mt-3"
                value={kind}
                onChange={(next) => {
                  setKind(next);
                  setShuffleSeed((seed) => seed + 1);
                }}
              />

              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {stripPresets.map((preset) => {
                  const inUse = preset.name === presetName;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      aria-pressed={inUse}
                      className={`overflow-hidden rounded-2xl p-1.5 text-left transition ${
                        inUse ? "bg-white ring-2 ring-primary" : "bg-white/60 hover:bg-white"
                      }`}
                    >
                      <span
                        className="block h-16 rounded-xl ring-1 ring-black/5"
                        style={swatchStyle(preset.css)}
                      />
                      <span className="mt-1.5 flex items-center gap-1 px-0.5">
                        <span className="min-w-0 flex-1 truncate text-[11px] font-black text-slate-950">
                          {preset.name}
                        </span>
                        {inUse ? <Check className="h-3 w-3 shrink-0 text-primary" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* A gradient of one layer has nothing to stack, so the layer
                panel stays out of the way until there is a second one. */}
            {layers.length > 1 ? (
              <Card
                title="Layers"
                hint="Each layer paints over the one below. Tap to edit."
                action={
                  <button
                    type="button"
                    onClick={addLayer}
                    disabled={layers.length >= MAX_LAYERS}
                    aria-label="Add a layer"
                    title={layers.length >= MAX_LAYERS ? "Six layers is the maximum" : "Add a layer"}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f6f3ee] text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-950 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                }
              >
                <div className="mt-3 space-y-3">
                  {layers.map((entry, index) => (
                    <div key={entry.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLayer(index);
                          setStopRow(0);
                        }}
                        aria-label={`Edit layer ${index + 1}`}
                        aria-pressed={index === activeLayer}
                        title={`Layer ${index + 1} · ${entry.type}`}
                        className={`h-11 w-11 shrink-0 rounded-xl ring-1 transition ${
                          index === activeLayer ? "ring-2 ring-primary" : "ring-slate-900/10"
                        }`}
                        style={swatchStyle(layerCss(entry, false))}
                      />
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <DragBar
                          value={entry.opacity}
                          min={0}
                          max={100}
                          ariaLabel={`Layer ${index + 1} opacity`}
                          background={`${layerCss(entry, false)}, ${CHECKER}`}
                          backgroundSize="auto, 12px 12px"
                          handleColor={entry.stops[0] ? entry.stops[0].color : "#5d6a4a"}
                          onChange={(opacity) => {
                            setActiveLayer(index);
                            patchLayer({ opacity }, index);
                          }}
                          className="flex-1"
                          trackClass="h-3"
                        />
                        <span className="w-10 shrink-0 text-right font-highlight text-[11px] font-bold text-slate-500">
                          {entry.opacity}%
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeLayer(index)}
                        disabled={layers.length <= 1}
                        aria-label={`Remove layer ${index + 1}`}
                        title="Remove this layer"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-400 transition hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}

            <Card title="Gradient type">
              <div className="mt-3 flex flex-wrap gap-2">
                {TOP_TYPES.map((type) => (
                  <Chip
                    key={type}
                    active={current.type === type}
                    onClick={() => patchLayer({ type })}
                    className="h-10 flex-1"
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Chip>
                ))}
                <Chip
                  active={moreShapes}
                  onClick={() => setMoreShapes((prev) => !prev)}
                  className="h-10"
                  title="Repeating shapes"
                >
                  {moreShapes ? "Fewer" : "More"}
                </Chip>
              </div>

              {moreShapes ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {TYPES.filter((type) => !TOP_TYPES.includes(type.id)).map((type) => (
                    <Chip
                      key={type.id}
                      active={current.type === type.id}
                      onClick={() => patchLayer({ type: type.id })}
                      className="h-10 flex-1"
                    >
                      {type.label}
                    </Chip>
                  ))}
                </div>
              ) : null}

              {ANGLE_TYPES.includes(current.type) ? (
                <div className="mt-4 flex items-center gap-3">
                  <AngleDial angle={current.angle} onChange={(angle) => patchLayer({ angle })} />
                  <Stepper
                    value={current.angle}
                    min={0}
                    max={360}
                    suffix="°"
                    ariaLabel="Angle"
                    onChange={(angle) => patchLayer({ angle })}
                    className="w-[5.5rem] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <SliderRow
                      label="Direction"
                      value={current.angle}
                      min={0}
                      max={360}
                      suffix="°"
                      onChange={(angle) => patchLayer({ angle })}
                    />
                  </div>
                </div>
              ) : null}

              {POSITION_TYPES.includes(current.type) ? (
                <div className="mt-4 space-y-3">
                  <SliderRow
                    label="Centre X"
                    value={current.x}
                    min={0}
                    max={100}
                    suffix="%"
                    onChange={(x) => patchLayer({ x })}
                  />
                  <SliderRow
                    label="Centre Y"
                    value={current.y}
                    min={0}
                    max={100}
                    suffix="%"
                    onChange={(y) => patchLayer({ y })}
                  />
                </div>
              ) : null}

              {RADIAL_TYPES.includes(current.type) ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {[
                    ["circle", "Round"],
                    ["ellipse", "Oval"],
                  ].map(([value, label]) => (
                    <Chip
                      key={value}
                      active={current.shape === value}
                      onClick={() => patchLayer({ shape: value })}
                      className="h-10 flex-1"
                    >
                      {label}
                    </Chip>
                  ))}
                </div>
              ) : null}
            </Card>

            {playing ? (
            <Card
              title="Animation"
              hint={ANIMATIONS.find((a) => a.id === animation.type)?.hint}
            >
              <div className="mt-3 flex flex-wrap gap-2">
                {ANIMATIONS.filter((option) => PRIMARY_ANIMATIONS.includes(option.id)).map(
                  (option) => (
                    <Chip
                      key={option.id}
                      active={animation.type === option.id}
                      onClick={() => setAnimation((prev) => ({ ...prev, type: option.id }))}
                      className="h-10 flex-1"
                    >
                      {option.label}
                    </Chip>
                  ),
                )}
                <Chip
                  active={moreAnim}
                  onClick={() => setMoreAnim((prev) => !prev)}
                  className="h-10"
                  title="More motion"
                >
                  {moreAnim ? "Fewer" : "More"}
                </Chip>
              </div>

              {moreAnim ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {ANIMATIONS.filter((option) => !PRIMARY_ANIMATIONS.includes(option.id)).map(
                    (option) => (
                      <Chip
                        key={option.id}
                        active={animation.type === option.id}
                        disabled={option.id === "angle" && !hasAngleLayer}
                        onClick={() => setAnimation((prev) => ({ ...prev, type: option.id }))}
                        className="h-10 flex-1"
                      >
                        {option.label}
                      </Chip>
                    ),
                  )}
                </div>
              ) : null}

              {!hasAngleLayer ? (
                <p className="mt-3 rounded-xl bg-slate-100 p-3 text-xs font-semibold leading-5 text-slate-600">
                  Angle sweep needs a linear or conic layer to turn.
                </p>
              ) : null}

              {animated ? (
                <div className="mt-4 space-y-3">
                  <div className="flex items-end gap-3">
                    <SliderRow
                      label="Speed"
                      value={animation.duration}
                      min={1}
                      max={30}
                      step={0.5}
                      suffix="s"
                      onChange={(duration) => setAnimation((prev) => ({ ...prev, duration }))}
                      className="min-w-0 flex-1"
                    />
                    <Switch
                      checked={animation.loop !== false}
                      onChange={(loop) => setAnimation((prev) => ({ ...prev, loop }))}
                      label="Loop"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Label className="shrink-0">Easing</Label>
                      <Select
                        value={animation.easing}
                        onValueChange={(easing) => setAnimation((prev) => ({ ...prev, easing }))}
                      >
                        <SelectTrigger aria-label="Easing" className="min-w-0 flex-1">
                          <SelectValue placeholder="Easing" />
                        </SelectTrigger>
                        <SelectContent>
                          {EASINGS.map((option) => (
                            <SelectItem key={option.id} value={option.id}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Switch
                      checked={Boolean(animation.alternate)}
                      onChange={(alternate) => setAnimation((prev) => ({ ...prev, alternate }))}
                      label="Yoyo"
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-400">
                    Turn Animate off in Presets to hide this card.
                  </p>
                </div>
              ) : null}
            </Card>
            ) : null}
          </div>
        </div>
      </section>

      <PresetLibrary
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        onPick={(preset) => {
          applyPreset(preset);
          setLibraryOpen(false);
        }}
        category={category}
        setCategory={setCategory}
        query={query}
        setQuery={setQuery}
        kind={kind}
        setKind={setKind}
      />
    </main>
  );
}
