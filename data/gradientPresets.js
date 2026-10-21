/*
 * The gradient library behind Gradient Studio.
 *
 * A preset is either the simple form — a list of `colors` on one layer — or
 * the layered form, where mesh and aurora compositions stack radial washes
 * over a base. Both forms normalise through `presetToLayers`, which returns
 * the layer objects the editor works with:
 *
 *   { id, type, angle, x, y, shape, opacity, blend,
 *     stops: [{ id, color, pos, fade }] }
 *
 * `fade` is a stop's alpha: `true` holds the colour at zero, a number is any
 * alpha between 0 and 1, and omitting it means fully opaque. Layers are
 * written top-first, the order CSS paints a background-image list.
 * Stops accept a shorthand: [color, pos] or [color, pos, fade].
 */

export const PRESET_KINDS = ["Normal", "Creative", "Transparent"];

/* Families in library order. "Normal" and "Transparent" are kinds of their
   own; the other nine families together make up Creative. */
export const GRADIENT_CATEGORIES = [
  "Normal",
  "Aurora",
  "Mesh",
  "Sunset",
  "Ocean",
  "Neon",
  "Pastel",
  "Earth",
  "Cosmic",
  "Metal",
  "Transparent",
];

const slugify = (name) =>
  String(name || "gradient")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const HEX6 = /^#[0-9A-Fa-f]{6}$/;
const cleanColor = (color, fallback = "#000000") =>
  typeof color === "string" && HEX6.test(color) ? color.toUpperCase() : fallback;

const num = (value, fallback) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const normalizeStops = (stops, layerId) =>
  (Array.isArray(stops) ? stops : []).map((stop, index) => {
    const entry = Array.isArray(stop)
      ? { color: stop[0], pos: stop[1], fade: stop[2] }
      : stop || {};
    return {
      id: `${layerId}-s${index}`,
      color: cleanColor(entry.color),
      pos: Math.min(100, Math.max(0, Math.round(num(entry.pos, index * 100)))),
      fade: entry.fade ?? false,
    };
  });

/* The simple form: one layer, stops spread evenly unless a colour carries
   its own position as [hex, pos]. */
const layerFromColors = (preset, layerId) => {
  const colors = Array.isArray(preset.colors) && preset.colors.length ? preset.colors : ["#5D6A4A", "#0F172A"];
  const spread = colors.map((entry, index) => {
    if (Array.isArray(entry)) return entry;
    const pos = colors.length === 1 ? 100 : Math.round((index / (colors.length - 1)) * 100);
    return [entry, pos];
  });
  if (spread.length === 1) spread.unshift([spread[0][0], 0]);

  return {
    id: layerId,
    type: preset.type || "linear",
    angle: num(preset.angle, 135),
    x: num(preset.x, 50),
    y: num(preset.y, 50),
    shape: preset.shape || "circle",
    opacity: num(preset.opacity, 100),
    blend: preset.blend || "normal",
    stops: normalizeStops(spread, layerId),
  };
};

/**
 * Expand a preset into editor layers. Ids are derived from the preset name
 * and indexes, so the server and the first client render agree.
 */
export function presetToLayers(preset) {
  if (!preset) return [];
  const slug = slugify(preset.name);

  if (Array.isArray(preset.layers) && preset.layers.length) {
    return preset.layers.map((layer, index) => {
      const id = `${slug}-l${index}`;
      const type = layer.type || "linear";
      return {
        id,
        type,
        angle: num(layer.angle, type.includes("linear") ? 135 : 0),
        x: num(layer.x, 50),
        y: num(layer.y, 50),
        shape: layer.shape || "circle",
        opacity: num(layer.opacity, 100),
        blend: layer.blend || "normal",
        stops: normalizeStops(layer.stops, id),
      };
    });
  }

  return [layerFromColors(preset, `${slug}-l0`)];
}

/* Which of the three kinds a preset belongs to. An explicit `kind` wins;
   otherwise the family decides, so history entries that only kept a
   category still land in the right tab. */
export function presetKind(preset) {
  if (preset?.kind && PRESET_KINDS.includes(preset.kind)) return preset.kind;
  if (preset?.category === "Normal") return "Normal";
  if (preset?.category === "Transparent") return "Transparent";
  return "Creative";
}

export function findPreset(name) {
  return GRADIENT_PRESETS.find((preset) => preset.name === name) || null;
}

export const GRADIENT_PRESETS = [
  /* ── Normal: clean two- and three-colour ramps ──────────────────── */
  { name: "Clear Sky", category: "Normal", angle: 135, colors: ["#38BDF8", "#2563EB"] },
  { name: "Peach Sorbet", category: "Normal", angle: 120, colors: ["#FFD29D", "#FF8FA3"] },
  { name: "Mint Meadow", category: "Normal", angle: 140, colors: ["#6EE7B7", "#059669"] },
  { name: "Lavender Haze", category: "Normal", angle: 135, colors: ["#C4B5FD", "#7C3AED"] },
  { name: "Charcoal Silk", category: "Normal", angle: 160, colors: ["#4B5563", "#111827"] },
  { name: "Coral Reef", category: "Normal", angle: 120, colors: ["#FF9A8B", "#FF6A88", "#FF99AC"] },
  { name: "Golden Hour", category: "Normal", angle: 135, colors: ["#FDE68A", "#F59E0B"] },
  { name: "Rose Quartz", category: "Normal", angle: 130, colors: ["#FCE7F3", "#F472B6"] },
  { name: "Deep Teal", category: "Normal", angle: 150, colors: ["#2DD4BF", "#0F766E"] },
  { name: "Indigo Night", category: "Normal", angle: 155, colors: ["#818CF8", "#312E81"] },
  { name: "Citrus Punch", category: "Normal", angle: 125, colors: ["#FDE047", "#F97316"] },
  { name: "Slate Mist", category: "Normal", angle: 145, colors: ["#E2E8F0", "#94A3B8"] },

  /* ── Aurora: light moving over a night sky ──────────────────────── */
  {
    name: "Northern Lights",
    category: "Aurora",
    motion: { type: "pan", duration: 14 },
    grain: 12,
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 18,
        y: 0,
        opacity: 85,
        blend: "screen",
        stops: [["#3DFFC0", 0, 0.55], ["#3DFFC0", 58, true]],
      },
      {
        type: "radial",
        shape: "ellipse",
        x: 82,
        y: 8,
        opacity: 80,
        blend: "screen",
        stops: [["#7C3AED", 0, 0.6], ["#7C3AED", 62, true]],
      },
      {
        type: "linear",
        angle: 160,
        stops: [["#050914", 0], ["#0B2A4A", 55], ["#06231F", 100]],
      },
    ],
  },
  {
    name: "Polar Glow",
    category: "Aurora",
    motion: { type: "pan", duration: 16 },
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 12,
        y: 0,
        opacity: 80,
        blend: "screen",
        stops: [["#2DD4BF", 0, 0.5], ["#2DD4BF", 60, true]],
      },
      {
        type: "radial",
        shape: "ellipse",
        x: 88,
        y: 12,
        opacity: 70,
        blend: "screen",
        stops: [["#F472B6", 0, 0.45], ["#F472B6", 58, true]],
      },
      {
        type: "linear",
        angle: 165,
        stops: [["#0F2027", 0], ["#203A43", 52], ["#2C5364", 100]],
      },
    ],
  },
  {
    name: "Aurora Veil",
    category: "Aurora",
    motion: { type: "shift", duration: 18 },
    grain: 8,
    layers: [
      {
        type: "linear",
        angle: 115,
        opacity: 75,
        blend: "screen",
        stops: [
          ["#22FFB2", 0, true],
          ["#22FFB2", 30, 0.5],
          ["#38BDF8", 55, 0.35],
          ["#A78BFA", 78, 0.45],
          ["#A78BFA", 100, true],
        ],
      },
      {
        type: "radial",
        shape: "ellipse",
        x: 50,
        y: 0,
        opacity: 60,
        blend: "screen",
        stops: [["#0EA5E9", 0, 0.35], ["#0EA5E9", 65, true]],
      },
      {
        type: "linear",
        angle: 180,
        stops: [["#03071E", 0], ["#071630", 100]],
      },
    ],
  },

  /* ── Mesh: soft colour fields bleeding into each other ──────────── */
  {
    name: "Candy Mesh",
    category: "Mesh",
    motion: { type: "pan", duration: 20 },
    layers: [
      { type: "radial", x: 12, y: 18, opacity: 75, stops: [["#FF8FAB", 0, 0.85], ["#FF8FAB", 55, true]] },
      { type: "radial", x: 85, y: 12, opacity: 75, stops: [["#FFC46B", 0, 0.85], ["#FFC46B", 55, true]] },
      { type: "radial", x: 78, y: 85, opacity: 75, stops: [["#A78BFA", 0, 0.85], ["#A78BFA", 58, true]] },
      { type: "radial", x: 18, y: 88, opacity: 70, stops: [["#7DD3FC", 0, 0.8], ["#7DD3FC", 55, true]] },
      { type: "linear", angle: 140, stops: [["#FDF4FF", 0], ["#FFF1F2", 100]] },
    ],
  },
  {
    name: "Tropical Mesh",
    category: "Mesh",
    motion: { type: "pan", duration: 18 },
    layers: [
      { type: "radial", x: 15, y: 15, opacity: 80, stops: [["#A3E635", 0, 0.8], ["#A3E635", 55, true]] },
      { type: "radial", x: 85, y: 20, opacity: 80, stops: [["#2DD4BF", 0, 0.85], ["#2DD4BF", 58, true]] },
      { type: "radial", x: 70, y: 85, opacity: 75, stops: [["#FDE047", 0, 0.8], ["#FDE047", 55, true]] },
      { type: "radial", x: 22, y: 85, opacity: 70, stops: [["#FB7185", 0, 0.75], ["#FB7185", 55, true]] },
      { type: "linear", angle: 150, stops: [["#ECFDF5", 0], ["#F0FDF9", 100]] },
    ],
  },
  {
    name: "Dusk Mesh",
    category: "Mesh",
    motion: { type: "pan", duration: 22 },
    grain: 10,
    layers: [
      { type: "radial", x: 15, y: 20, opacity: 80, blend: "screen", stops: [["#7C3AED", 0, 0.65], ["#7C3AED", 60, true]] },
      { type: "radial", x: 85, y: 15, opacity: 75, blend: "screen", stops: [["#DB2777", 0, 0.55], ["#DB2777", 58, true]] },
      { type: "radial", x: 60, y: 90, opacity: 70, blend: "screen", stops: [["#F59E0B", 0, 0.45], ["#F59E0B", 55, true]] },
      { type: "linear", angle: 155, stops: [["#1E1B4B", 0], ["#11102E", 100]] },
    ],
  },
  {
    name: "Sorbet Mesh",
    category: "Mesh",
    layers: [
      { type: "radial", x: 18, y: 22, opacity: 80, stops: [["#FDBA74", 0, 0.8], ["#FDBA74", 55, true]] },
      { type: "radial", x: 82, y: 18, opacity: 80, stops: [["#F9A8D4", 0, 0.85], ["#F9A8D4", 58, true]] },
      { type: "radial", x: 55, y: 88, opacity: 75, stops: [["#A5B4FC", 0, 0.8], ["#A5B4FC", 58, true]] },
      { type: "linear", angle: 135, stops: [["#FFFBEB", 0], ["#FDF2F8", 100]] },
    ],
  },

  /* ── Sunset ──────────────────────────────────────────────────────── */
  {
    name: "Ember Sunset",
    category: "Sunset",
    grain: 8,
    angle: 165,
    colors: ["#2D1B4E", "#B23A48", "#F4845F", "#F7B267"],
  },
  { name: "Desert Dusk", category: "Sunset", angle: 170, colors: ["#3B1F2E", "#8C3B54", "#E07856", "#F2C185"] },
  {
    name: "Low Sun",
    category: "Sunset",
    motion: { type: "pulse", duration: 10 },
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 50,
        y: 100,
        stops: [["#FFD166", 0], ["#EF476F", 45], ["#3A1C71", 100]],
      },
    ],
  },

  /* ── Ocean ───────────────────────────────────────────────────────── */
  {
    name: "Deep Current",
    category: "Ocean",
    motion: { type: "pan", duration: 16 },
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 70,
        y: 0,
        opacity: 65,
        blend: "screen",
        stops: [["#7DD3FC", 0, 0.45], ["#7DD3FC", 60, true]],
      },
      {
        type: "linear",
        angle: 160,
        stops: [["#062A4D", 0], ["#0B5FA5", 55], ["#19B5C9", 100]],
      },
    ],
  },
  { name: "Lagoon", category: "Ocean", angle: 140, colors: ["#22D3EE", "#0EA5E9", "#1E40AF"] },
  {
    name: "Abyss",
    category: "Ocean",
    grain: 6,
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 50,
        y: 0,
        stops: [["#155E75", 0], ["#082F49", 55], ["#020617", 100]],
      },
    ],
  },

  /* ── Neon ────────────────────────────────────────────────────────── */
  {
    name: "Cyber Neon",
    category: "Neon",
    motion: { type: "hue", duration: 12 },
    angle: 120,
    colors: ["#00F5FF", "#7C3AED", "#FF2FB3"],
  },
  {
    name: "Laser Grid",
    category: "Neon",
    motion: { type: "angle", duration: 24 },
    layers: [
      {
        type: "conic",
        angle: 210,
        x: 50,
        y: 50,
        stops: [["#FF2FB3", 0], ["#7C3AED", 33], ["#00F5FF", 66], ["#FF2FB3", 100]],
      },
    ],
  },
  {
    name: "Ultraviolet",
    category: "Neon",
    motion: { type: "pulse", duration: 9 },
    grain: 14,
    layers: [
      { type: "radial", x: 12, y: 12, opacity: 85, blend: "screen", stops: [["#8B5CF6", 0, 0.7], ["#8B5CF6", 60, true]] },
      { type: "radial", x: 88, y: 88, opacity: 80, blend: "screen", stops: [["#22D3EE", 0, 0.55], ["#22D3EE", 58, true]] },
      { type: "linear", angle: 145, stops: [["#0B0014", 0], ["#150024", 100]] },
    ],
  },

  /* ── Pastel ──────────────────────────────────────────────────────── */
  { name: "Pastel Dream", category: "Pastel", angle: 125, colors: ["#FBCFE8", "#DDD6FE", "#BFDBFE", "#BBF7D0"] },
  {
    name: "Cotton Candy",
    category: "Pastel",
    layers: [
      { type: "radial", x: 20, y: 25, opacity: 85, stops: [["#F9A8D4", 0, 0.75], ["#F9A8D4", 60, true]] },
      { type: "radial", x: 82, y: 75, opacity: 85, stops: [["#93C5FD", 0, 0.75], ["#93C5FD", 60, true]] },
      { type: "linear", angle: 135, stops: [["#FFF7FB", 0], ["#EFF6FF", 100]] },
    ],
  },
  { name: "Buttercream", category: "Pastel", angle: 140, colors: ["#FEF3C7", "#FDE68A", "#FBCFE8"] },

  /* ── Earth ───────────────────────────────────────────────────────── */
  { name: "Sage & Stone", category: "Earth", angle: 150, colors: ["#D9E2D0", "#8A9A5B", "#4A5D3A"] },
  { name: "Terracotta", category: "Earth", angle: 145, colors: ["#F2C185", "#C96F4A", "#7C3F2C"] },
  {
    name: "Forest Floor",
    category: "Earth",
    grain: 16,
    layers: [
      { type: "radial", x: 30, y: 18, opacity: 70, blend: "soft-light", stops: [["#A3E635", 0, 0.6], ["#A3E635", 62, true]] },
      { type: "linear", angle: 160, stops: [["#1A2E1D", 0], ["#0C1A10", 100]] },
    ],
  },

  /* ── Cosmic ──────────────────────────────────────────────────────── */
  {
    name: "Nebula",
    category: "Cosmic",
    motion: { type: "pan", duration: 22 },
    grain: 18,
    layers: [
      { type: "radial", x: 22, y: 28, opacity: 85, blend: "screen", stops: [["#7C3AED", 0, 0.65], ["#7C3AED", 62, true]] },
      { type: "radial", x: 78, y: 22, opacity: 80, blend: "screen", stops: [["#0EA5E9", 0, 0.5], ["#0EA5E9", 60, true]] },
      { type: "radial", x: 62, y: 85, opacity: 75, blend: "screen", stops: [["#EC4899", 0, 0.45], ["#EC4899", 55, true]] },
      { type: "linear", angle: 150, stops: [["#05010F", 0], ["#0B0620", 100]] },
    ],
  },
  {
    name: "Galaxy Swirl",
    category: "Cosmic",
    motion: { type: "angle", duration: 30 },
    grain: 10,
    layers: [
      {
        type: "conic",
        angle: 0,
        x: 50,
        y: 50,
        stops: [["#1E1B4B", 0], ["#6D28D9", 25], ["#0EA5E9", 50], ["#DB2777", 75], ["#1E1B4B", 100]],
      },
    ],
  },
  {
    name: "Starfield Drift",
    category: "Cosmic",
    motion: { type: "shift", duration: 20 },
    grain: 22,
    layers: [
      { type: "radial", x: 18, y: 15, opacity: 60, blend: "screen", stops: [["#E0E7FF", 0, 0.35], ["#E0E7FF", 50, true]] },
      { type: "radial", x: 85, y: 70, opacity: 60, blend: "screen", stops: [["#A5B4FC", 0, 0.4], ["#A5B4FC", 55, true]] },
      { type: "linear", angle: 165, stops: [["#020617", 0], ["#1E1B4B", 100]] },
    ],
  },

  /* ── Metal ───────────────────────────────────────────────────────── */
  {
    name: "Liquid Silver",
    category: "Metal",
    layers: [
      {
        type: "linear",
        angle: 115,
        stops: [["#F8FAFC", 0], ["#CBD5E1", 30], ["#94A3B8", 52], ["#E2E8F0", 74], ["#64748B", 100]],
      },
    ],
  },
  {
    name: "Rose Gold",
    category: "Metal",
    layers: [
      {
        type: "linear",
        angle: 120,
        stops: [["#F6C9B8", 0], ["#E8A798", 35], ["#F9DFD5", 65], ["#C97B63", 100]],
      },
    ],
  },
  {
    name: "Obsidian Gold",
    category: "Metal",
    grain: 8,
    layers: [
      {
        type: "linear",
        angle: 105,
        opacity: 80,
        blend: "screen",
        stops: [["#D4AF37", 0, true], ["#D4AF37", 48, 0.55], ["#D4AF37", 62, true]],
      },
      { type: "linear", angle: 160, stops: [["#111827", 0], ["#000000", 100]] },
    ],
  },

  /* ── Transparent: fades and scrims that sit over anything ───────── */
  {
    name: "Fade to Black",
    category: "Transparent",
    layers: [{ type: "linear", angle: 180, stops: [["#000000", 0, 0.85], ["#000000", 100, true]] }],
  },
  {
    name: "Soft Vignette",
    category: "Transparent",
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 50,
        y: 50,
        stops: [["#000000", 0, true], ["#000000", 55, true], ["#000000", 100, 0.55]],
      },
    ],
  },
  {
    name: "Morning Mist",
    category: "Transparent",
    layers: [{ type: "linear", angle: 180, stops: [["#FFFFFF", 0, 0.9], ["#FFFFFF", 100, true]] }],
  },
  {
    name: "Spotlight",
    category: "Transparent",
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 50,
        y: 0,
        stops: [["#FFFFFF", 0, 0.85], ["#FFFFFF", 62, true]],
      },
    ],
  },
  {
    name: "Photo Scrim",
    category: "Transparent",
    layers: [{ type: "linear", angle: 180, stops: [["#0F172A", 42, true], ["#0F172A", 100, 0.88]] }],
  },
  {
    name: "Glass Glow",
    category: "Transparent",
    layers: [
      {
        type: "radial",
        shape: "ellipse",
        x: 30,
        y: 18,
        stops: [["#FFFFFF", 0, 0.55], ["#FFFFFF", 72, true]],
      },
    ],
  },
  {
    name: "Ink Wash",
    category: "Transparent",
    layers: [
      {
        type: "linear",
        angle: 160,
        stops: [["#1E293B", 0, 0.75], ["#1E293B", 60, 0.25], ["#1E293B", 100, true]],
      },
    ],
  },
  {
    name: "Pearl Sheen",
    category: "Transparent",
    layers: [
      {
        type: "linear",
        angle: 115,
        stops: [["#FFFFFF", 0, true], ["#FFFFFF", 45, 0.5], ["#FFFFFF", 62, true], ["#FFFFFF", 100, true]],
      },
    ],
  },
];
