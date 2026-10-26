/*
 * Preset library for the CSS gradient generator.
 *
 * These are compositions, not colour pairs. A preset is a stack of two to five
 * layers with their own blend modes, because a mesh or an aurora cannot be
 * drawn with one linear-gradient and the flat two-stop presets every gradient
 * tool ships are exactly what this library is trying to beat.
 *
 * A stop is written "#RRGGBB", "#RRGGBB position", or "#RRGGBB position fade"
 * where fade holds that colour at zero alpha. A stop with no position lands
 * halfway between its positioned neighbours, so the data stays readable.
 *
 * Layer options: angle (linear/conic), x and y (radial/conic centre), shape,
 * blend, opacity. Anything omitted falls back to the editor's default.
 */

export const GRADIENT_CATEGORIES = [
  "Normal",
  "Mesh",
  "Aurora",
  "Holographic",
  "Neon",
  "Chrome",
  "Grain",
  "Retro",
  "Glass",
  "Transparent",
  "Dark",
];

/*
 * Three kinds, because that is the only question someone asks before picking a
 * gradient: a plain one, one that fades out so the page shows through, or one
 * of the layered compositions. Normal and Transparent are families as well as
 * kinds; every other family — mesh, aurora, chrome, the dark surfaces and the
 * rest — counts as Creative.
 */
export const PRESET_KINDS = ["Normal", "Transparent", "Creative"];

export const presetKind = (preset) => {
  if (!preset) return "Normal";
  if (preset.category === "Normal" || preset.category === "Transparent") {
    return preset.category;
  }
  return "Creative";
};

/* Fixed anchors so a mesh paints identically on every render. */
const ANCHORS = [
  [14, 18],
  [86, 14],
  [20, 84],
  [82, 78],
  [50, 48],
  [93, 58],
];

/* ── layer + preset helpers ─────────────────────────────────────────── */

const L = (type, stops, options = {}) => ({ type, stops, ...options });

/* One radial bloom per colour over a base sweep: the shape that reads as a
   mesh rather than as a list of gradients. */
const mesh = (colors, { angle = 150, spread = 62, base, blend = "normal" } = {}) => [
  ...colors.map((color, index) =>
    L("radial", [`${color} 0`, `${color} ${spread} fade`], {
      x: ANCHORS[index % ANCHORS.length][0],
      y: ANCHORS[index % ANCHORS.length][1],
      blend,
    }),
  ),
  L("linear", [`${base || colors[0]} 0`, `${colors[colors.length - 1]} 100`], { angle }),
];

/* Light bleeding over a dark base. Screen blending is what makes the bands
   glow instead of sitting on top of each other as flat discs. */
const aurora = ([dark, deep], glows, { angle = 200 } = {}) => [
  ...glows.map(([color, x, y, spread]) =>
    L("radial", [`${color} 0`, `${color} ${spread} fade`], { x, y, blend: "screen" }),
  ),
  L("linear", [`${dark} 0`, `${deep} 100`], { angle }),
];

/* A conic sweep carrying the whole spectrum, with a soft light bloom on top. */
const holo = (stops, { angle = 210, bloom = 55, bloomBlend = "overlay" } = {}) => [
  L("radial", [`#FFFFFF 0`, `#FFFFFF 60 fade`], {
    x: 30,
    y: 22,
    opacity: bloom,
    blend: bloomBlend,
  }),
  L("conic", stops, { angle }),
];

/* Bright pools of light on a near-black base. */
const neon = ([dark, deep], glows) => [
  ...glows.map(([color, x, y, spread]) =>
    L("radial", [`${color} 0`, `${color} ${spread} fade`], { x, y, blend: "screen" }),
  ),
  L("linear", [`${dark} 0`, `${deep} 100`], { angle: 160 }),
];

/* Tightly spaced stops read as brushed metal; wide spacing reads as a colour
   ramp, which is why these positions are not evenly spread. The bloom on top
   is the specular highlight that stops it looking like a flat ramp. */
const chrome = (stops, { angle = 120, sheen = "#FFFFFF" } = {}) => [
  L("radial", [`${sheen} 0`, `${sheen} 55 fade`], {
    x: 32,
    y: 18,
    opacity: 22,
    blend: "overlay",
  }),
  L("linear", stops, { angle }),
];

const P = (name, category, layers, extra = {}) => ({ name, category, layers, ...extra });

export const GRADIENT_PRESETS = [
  /* ── Mesh ──────────────────────────────────────────────────────────── */
  P("Sunrise Mesh", "Mesh", mesh(["#FFB199", "#FF0844", "#FFD26F", "#FF7C7C"])),
  P("Deep Ocean Mesh", "Mesh", mesh(["#00C9FF", "#0072FF", "#003D82", "#00E5C0"], { angle: 170 })),
  P("Forest Mesh", "Mesh", mesh(["#A8E063", "#2E7D32", "#134E5E", "#B2F7A0"], { angle: 140 })),
  P("Orchid Mesh", "Mesh", mesh(["#C471ED", "#7F00FF", "#F64F59", "#FF9A8B"])),
  P("Sandstone Mesh", "Mesh", mesh(["#F6D365", "#FDA085", "#E2D1C3", "#B48C6E"], { angle: 200 })),
  P("Arctic Mesh", "Mesh", mesh(["#CFE8FF", "#6FA8FF", "#A8F0FF", "#3B6BD6"], { angle: 120 })),

  /* ── Aurora ─────────────────────────────────────────────────────────── */
  P("Northern Lights", "Aurora", aurora(["#04070F", "#08183A"], [["#26FFB4", 18, 28, 52], ["#4D7CFF", 72, 18, 58], ["#B44DFF", 46, 82, 55]]), { motion: { type: "pan", duration: 14 } }),
  P("Ionosphere", "Aurora", aurora(["#05030F", "#13063A"], [["#FF3ED4", 24, 24, 50], ["#3EE8FF", 78, 62, 55], ["#7A5CFF", 44, 90, 48]]), { motion: { type: "hue", duration: 18 } }),
  P("Solar Wind", "Aurora", aurora(["#0B0616", "#2A0A22"], [["#FF8A3D", 26, 30, 54], ["#FFD166", 74, 70, 50], ["#FF3D7F", 50, 14, 46]])),
  P("Boreal Dawn", "Aurora", aurora(["#03110F", "#062A2A"], [["#5BFFC8", 22, 36, 56], ["#FF9BD2", 76, 30, 50], ["#2FA8FF", 48, 88, 52]])),
  P("Magnetosphere", "Aurora", aurora(["#03040E", "#0B1B4D"], [["#00E0FF", 30, 22, 48], ["#5D3EFF", 72, 74, 56], ["#00FFA3", 14, 76, 46]]), { motion: { type: "angle", duration: 16 } }),
  P("Polar Night", "Aurora", aurora(["#020508", "#071A2B"], [["#12FFA0", 40, 20, 44], ["#0A6CFF", 20, 68, 54], ["#7FE9FF", 84, 52, 46]])),

  /* ── Holographic ───────────────────────────────────────────────────── */
  P("Holo Foil", "Holographic", holo(["#FF5EDF 0", "#04C8DE 22", "#7CFFCB 45", "#FFE066 68", "#FF5EDF 100"]), { motion: { type: "angle", duration: 12 } }),
  P("Iridescent Bubble", "Holographic", holo(["#DFF9FF 0", "#C2B6FF 25", "#FFC9F0 50", "#B9FFE8 75", "#DFF9FF 100"], { angle: 250, bloom: 40, bloomBlend: "soft-light" })),
  P("Prism", "Holographic", holo(["#FF004D 0", "#FF8A00 18", "#FFE600 36", "#00E676 54", "#00B0FF 72", "#7C4DFF 88", "#FF004D 100"], { angle: 160 })),
  P("Oil Slick", "Holographic", holo(["#0B0A12 0", "#4B1E8C 20", "#00A38A 42", "#7A2AD6 62", "#101725 84", "#0B0A12 100"], { angle: 300, bloom: 30 })),
  P("Pearlescent", "Holographic", holo(["#FFF4F8 0", "#E8D9FF 24", "#D6F4FF 48", "#FFE9D6 72", "#FFF4F8 100"], { angle: 195, bloom: 35, bloomBlend: "soft-light" })),
  P("Chromatic", "Holographic", holo(["#00F0FF 0", "#FF00C8 25", "#FFE600 50", "#00F0FF 75", "#FF00C8 100"], { angle: 140, bloom: 45 })),

  /* ── Neon ──────────────────────────────────────────────────────────── */
  P("Cyber Glow", "Neon", neon(["#04010F", "#140033"], [["#FF00E5", 26, 28, 46], ["#00F0FF", 76, 66, 48]]), { motion: { type: "pan", duration: 10 } }),
  P("Toxic Bloom", "Neon", neon(["#02060A", "#04170F"], [["#C6FF00", 30, 34, 44], ["#00FFC2", 74, 62, 50]])),
  P("Nightclub", "Neon", neon(["#07020E", "#1B0430"], [["#B721FF", 22, 22, 48], ["#FF1493", 78, 70, 46], ["#21D4FD", 52, 92, 40]])),
  P("Laser Dome", "Neon", neon(["#0A0203", "#2B0508"], [["#FF1E1E", 46, 78, 56], ["#FF9A00", 22, 32, 44], ["#FF3D7F", 80, 28, 42]])),
  P("Electric Ice", "Neon", neon(["#020914", "#052A45"], [["#00E5FF", 32, 26, 50], ["#B8F4FF", 70, 72, 44]]), { motion: { type: "shift", duration: 12 } }),
  P("Vaporwave Glow", "Neon", neon(["#0A0320", "#240B4A"], [["#FF71CE", 26, 30, 48], ["#01CDFE", 74, 66, 48], ["#B967FF", 50, 12, 44]]), { motion: { type: "hue", duration: 20 } }),

  /* ── Chrome ────────────────────────────────────────────────────────── */
  P("Liquid Chrome", "Chrome", chrome(["#1A1A1A 0", "#EDEDED 16", "#7A7A7A 30", "#FFFFFF 45", "#8F8F8F 58", "#F5F5F5 72", "#2B2B2B 100"])),
  P("Gunmetal", "Chrome", chrome(["#0B0D10 0", "#6E7783 20", "#262B33 38", "#9AA3AF 56", "#14181D 74", "#3A424C 88", "#0B0D10 100"], { angle: 135 })),
  P("Gold Bar", "Chrome", chrome(["#3A2A08 0", "#F7E7A6 18", "#A6791F 34", "#FFF6D0 50", "#8A5F14 66", "#E8C86A 82", "#3A2A08 100"], { angle: 105 })),
  P("Platinum", "Chrome", chrome(["#1C1F24 0", "#F2F4F7 20", "#9BA3AD 36", "#FFFFFF 52", "#A8B0BA 68", "#E9ECF1 84", "#23272D 100"], { angle: 150 })),
  P("Copper Pipe", "Chrome", chrome(["#2A0F08 0", "#F0A87A 18", "#8C3F1D 34", "#FFD7BB 50", "#7A3416 66", "#D98C5F 82", "#2A0F08 100"], { angle: 128 })),
  P("Titanium", "Chrome", chrome(["#0F1620 0", "#AFC3D9 22", "#3B4A5E 38", "#E4EEF8 54", "#54657C 70", "#C3D3E4 86", "#101822 100"], { angle: 142 })),

  /* ── Grain ─────────────────────────────────────────────────────────── */
  P("Film Sunset", "Grain", mesh(["#FFA17F", "#FF3D6E", "#FFD98E", "#C2413F"]), { grain: 38 }),
  P("Analog Fog", "Grain", mesh(["#9AA5B1", "#5C6B7A", "#C9D2DB", "#3E4A57"], { angle: 190 }), { grain: 44 }),
  P("Paper Mesh", "Grain", mesh(["#F3E7D3", "#E0CFB4", "#CBB89A", "#F7EFE2"], { angle: 130 }), { grain: 40 }),
  P("Noise Bloom", "Grain", [...mesh(["#FF6FD8", "#3813C2", "#00D2FF", "#FFB86C"]), L("radial", ["#FFFFFF 0", "#FFFFFF 55 fade"], { x: 50, y: 45, opacity: 26, blend: "overlay" })], { grain: 45 }),
  P("Bruised Film", "Grain", mesh(["#4A148C", "#880E4F", "#1A237E", "#311B92"], { angle: 165 }), { grain: 50 }),
  P("Dusty Rose", "Grain", mesh(["#E8B4B8", "#C97B84", "#F3D9DC", "#A15C65"], { angle: 145 }), { grain: 36 }),

  /* ── Retro ─────────────────────────────────────────────────────────── */
  P("Synthwave Sunset", "Retro", [
    L("radial", ["#FFD93D 0", "#FFD93D 34 fade"], { x: 50, y: 92, blend: "screen" }),
    L("radial", ["#FF2D95 0", "#FF2D95 62 fade"], { x: 50, y: 104, blend: "screen" }),
    L("linear", ["#1A0B2E 0", "#5C1E6B 55", "#FF6B6B 100"], { angle: 180 }),
  ], { motion: { type: "pan", duration: 16 } }),
  P("VHS Dusk", "Retro", mesh(["#FF9E9E", "#7C4DFF", "#FFC46B", "#35226B"], { angle: 175 }), { grain: 32 }),
  P("Arcade Night", "Retro", neon(["#05021A", "#12043A"], [["#FF2D95", 30, 30, 48], ["#00E5FF", 74, 70, 48]])),
  P("Miami Heat", "Retro", [
    L("radial", ["#FFE066 0", "#FFE066 40 fade"], { x: 74, y: 26, blend: "screen" }),
    L("linear", ["#FF2D95 0", "#FF7B54 45", "#2B1055 100"], { angle: 210 }),
  ]),
  P("Cassette Warmth", "Retro", mesh(["#F0B27A", "#D35400", "#F5CBA7", "#7E3A12"], { angle: 155 }), { grain: 30 }),
  P("Neon Diner", "Retro", [
    L("conic", ["#FF3D7F 0", "#FFD166 25", "#00E5C0 50", "#FF3D7F 75", "#FFD166 100"], { angle: 190, blend: "screen", opacity: 78 }),
    L("linear", ["#0B0A1F 0", "#1D1B3F 100"], { angle: 160 }),
  ]),

  /* ── Glass ─────────────────────────────────────────────────────────── */
  P("Frosted Glass", "Glass", mesh(["#EAF2FF", "#FFE9F1", "#E8FFF6", "#DCE7FF"], { angle: 160, spread: 66, blend: "soft-light" })),
  P("Glass Bloom", "Glass", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 62 fade"], { x: 28, y: 24, opacity: 60, blend: "overlay" }),
    ...mesh(["#CBD8FF", "#FFD6EC", "#CFF7EE", "#E3E0FF"], { angle: 150, spread: 68 }),
  ]),
  P("Studio Light", "Glass", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 48 fade"], { x: 78, y: 18, opacity: 54, blend: "overlay" }),
    L("linear", ["#F2F4F8 0", "#C9D3E0 50", "#EEF1F5 100"], { angle: 165 }),
    L("radial", ["#8FA6C4 0", "#8FA6C4 70 fade"], { x: 16, y: 88, opacity: 55, blend: "soft-light" }),
  ]),
  P("Soft Prism", "Glass", holo(["#FFEFF7 0", "#E6F0FF 30", "#EAFFF9 60", "#FFF6E6 100"], { angle: 225, bloom: 44, bloomBlend: "soft-light" })),
  P("Morning Glass", "Glass", mesh(["#FFF3E0", "#FFD9E8", "#E4F1FF", "#FFF8DC"], { angle: 140, spread: 70 })),
  P("Cool Refraction", "Glass", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 55 fade"], { x: 62, y: 30, opacity: 48, blend: "overlay" }),
    ...mesh(["#B9E6FF", "#CDD7FF", "#A8F0E0", "#D9E8FF"], { angle: 200, spread: 64 }),
  ]),

  /* ── Mesh (more) ───────────────────────────────────────────────────── */
  P("Lagoon Mesh", "Mesh", mesh(["#00D2B4", "#0E7C9E", "#7BF1D0", "#0B3C5D"], { angle: 160 })),
  P("Papaya Mesh", "Mesh", mesh(["#FF9A62", "#FF4E88", "#FFC978", "#B4265B"], { angle: 150 })),
  P("Violet Haze Mesh", "Mesh", mesh(["#B39DFF", "#6A3DE8", "#E0C3FC", "#3B1E7A"], { angle: 135 })),
  P("Mojito Mesh", "Mesh", mesh(["#D4F58A", "#4CB944", "#0E5C33", "#A8E6CF"], { angle: 120 })),
  P("Coral Reef Mesh", "Mesh", mesh(["#FF8A80", "#FF6F61", "#2EC4B6", "#0B7A75"], { angle: 170 })),
  P("Blueberry Mesh", "Mesh", mesh(["#8AB6FF", "#3A5BFF", "#5CE1E6", "#1B2A6B"], { angle: 145 })),

  /* ── Aurora (more) ─────────────────────────────────────────────────── */
  P("Emerald Sky", "Aurora", aurora(["#020A0A", "#04302A"], [["#45FFB0", 22, 30, 52], ["#00D2FF", 76, 64, 50], ["#B6FF8A", 48, 88, 44]])),
  P("Ion Storm", "Aurora", aurora(["#050312", "#1A0838"], [["#FF5CE1", 30, 26, 48], ["#5CC8FF", 72, 70, 52]]), { motion: { type: "hue", duration: 20 } }),
  P("Solar Flare", "Aurora", aurora(["#0D0503", "#33110A"], [["#FFB55C", 28, 32, 54], ["#FF4D6D", 74, 68, 50], ["#FFE29A", 50, 90, 42]])),
  P("Midnight Aurora", "Aurora", aurora(["#01030A", "#071433"], [["#7FFFD4", 26, 34, 50], ["#8A9BFF", 74, 60, 54], ["#C78CFF", 48, 16, 46]])),
  P("Glacier Glow", "Aurora", aurora(["#020A14", "#06304F"], [["#9BF6FF", 30, 28, 52], ["#59C7FF", 70, 72, 48]]), { motion: { type: "pan", duration: 18 } }),
  P("Nebula Drift", "Aurora", aurora(["#04020C", "#1B0B3B"], [["#FF8AD8", 24, 36, 50], ["#8A6BFF", 76, 58, 52], ["#4DE8FF", 50, 88, 46]]), { motion: { type: "pan", duration: 16 } }),

  /* ── Holographic (more) ────────────────────────────────────────────── */
  P("Spectrum Foil", "Holographic", holo(["#FF3D81 0", "#FFB03D 20", "#B4FF3D 40", "#3DFFC8 60", "#3D9BFF 80", "#FF3D81 100"], { angle: 200 })),
  P("Mother of Pearl", "Holographic", holo(["#FDF6FF 0", "#E3D7FF 22", "#CFE9FF 44", "#FFE7F2 66", "#E9FFF6 88", "#FDF6FF 100"], { angle: 235, bloom: 38, bloomBlend: "soft-light" })),
  P("Chrome Rainbow", "Holographic", holo(["#C9D6E4 0", "#FF9EC4 18", "#C8B4FF 36", "#9BE8FF 54", "#FFD9A6 72", "#C9D6E4 100"], { angle: 155, bloom: 30 })),
  P("Opal Shimmer", "Holographic", holo(["#EFFFF9 0", "#CDE7FF 26", "#FFD6F0 52", "#D6FFE9 78", "#EFFFF9 100"], { angle: 275, bloom: 50 })),
  P("Aurora Film", "Holographic", holo(["#0E1B2A 0", "#2E6FA8 24", "#66E3D0 46", "#8E6BE8 68", "#12203A 88", "#0E1B2A 100"], { angle: 185, bloom: 34 })),
  P("Prism Glass", "Holographic", holo(["#FFFFFF 0", "#BFE3FF 18", "#E9D4FF 38", "#CFF7EA 58", "#FFE9D1 78", "#FFFFFF 100"], { angle: 215, bloom: 46, bloomBlend: "soft-light" })),

  /* ── Neon (more) ───────────────────────────────────────────────────── */
  P("Tokyo Alley", "Neon", neon(["#05020C", "#1B0330"], [["#FF2E63", 28, 30, 48], ["#08D9D6", 74, 68, 48], ["#FFD166", 50, 94, 38]])),
  P("Ultraviolet", "Neon", neon(["#04010A", "#170033"], [["#8A2BE2", 26, 34, 52], ["#E23BFF", 74, 62, 46]]), { motion: { type: "hue", duration: 22 } }),
  P("Hot Circuit", "Neon", neon(["#0A0301", "#2B0803"], [["#FF4D00", 30, 28, 46], ["#FFC400", 72, 70, 50]])),
  P("Plasma Arc", "Neon", neon(["#02040A", "#0A1040"], [["#00B3FF", 24, 36, 50], ["#B14DFF", 76, 58, 52]]), { motion: { type: "shift", duration: 14 } }),
  P("Rave Tunnel", "Neon", neon(["#03000A", "#12002E"], [["#00FF85", 22, 24, 46], ["#FF00A8", 78, 74, 46], ["#00D4FF", 48, 50, 42]])),
  P("Synth Bloom", "Neon", neon(["#06010F", "#1E0440"], [["#FF6EC7", 30, 30, 50], ["#7366FF", 72, 68, 50]])),

  /* ── Chrome (more) ─────────────────────────────────────────────────── */
  P("Rose Gold", "Chrome", chrome(["#2A1015 0", "#F7C6B4 18", "#B76E79 34", "#FFE4D6 50", "#9C5560 66", "#E8A79A 82", "#2A1015 100"], { angle: 118, sheen: "#FFE9E0" })),
  P("Black Titanium", "Chrome", chrome(["#07080B 0", "#3C4149 20", "#12151A 38", "#5A616B 56", "#0C0F14 74", "#2A2F36 88", "#07080B 100"], { angle: 132 })),
  P("Mercury", "Chrome", chrome(["#101418 0", "#E8EEF5 16", "#8C97A3 32", "#FFFFFF 48", "#79838F 64", "#D6DEE7 80", "#101418 100"], { angle: 144 })),
  P("Molten Bronze", "Chrome", chrome(["#241106 0", "#E0A264 18", "#8A4A17 34", "#FFD9A0 50", "#6E3A10 66", "#C98A47 82", "#241106 100"], { angle: 126 })),
  P("Steel Blue", "Chrome", chrome(["#0A1520 0", "#A9C6E8 20", "#2F4A66 36", "#E3F0FF 52", "#3C5878 68", "#8FB2D6 84", "#0A1520 100"], { angle: 138 })),
  P("Chrome Teal", "Chrome", chrome(["#04171A 0", "#9FE8E0 18", "#1F6B70 34", "#DCFFFA 50", "#175156 66", "#6FC7C0 82", "#04171A 100"], { angle: 120 })),

  /* ── Grain (more) ──────────────────────────────────────────────────── */
  P("Sepia Film", "Grain", mesh(["#E8D5B7", "#B08968", "#7F5539", "#EDE0D4"], { angle: 150 }), { grain: 42 }),
  P("Concrete Dust", "Grain", mesh(["#D6D3D1", "#8E8B88", "#57534E", "#E7E5E4"], { angle: 175 }), { grain: 48 }),
  P("Cardboard", "Grain", mesh(["#E4C9A8", "#B98C5E", "#8A6437", "#F1E3CE"], { angle: 140 }), { grain: 40 }),
  P("Faded Polaroid", "Grain", mesh(["#FFE8D6", "#F2C6A0", "#9BB0C1", "#D9CFC1"], { angle: 165 }), { grain: 36 }),
  P("Ash Bloom", "Grain", mesh(["#B0B7BD", "#4B5563", "#1F2937", "#D1D5DB"], { angle: 185 }), { grain: 46 }),
  P("Vintage Denim", "Grain", mesh(["#9DB4D0", "#3B5C86", "#1E3A5F", "#C7D3E3"], { angle: 130 }), { grain: 44 }),

  /* ── Retro (more) ──────────────────────────────────────────────────── */
  P("Commodore", "Retro", [
    L("radial", ["#FFE066 0", "#FFE066 38 fade"], { x: 34, y: 26, blend: "screen" }),
    L("linear", ["#3B2E7E 0", "#6C4BB6 45", "#F2A1C4 100"], { angle: 200 }),
  ]),
  P("Polaroid Fade", "Retro", mesh(["#FFD9A0", "#F08A5D", "#9DB4C0", "#4F5D75"], { angle: 160 }), { grain: 30 }),
  P("Disco Floor", "Retro", [
    L("conic", ["#FFD166 0", "#EF476F 25", "#06D6A0 50", "#118AB2 75", "#FFD166 100"], { angle: 205, opacity: 82, blend: "screen" }),
    L("linear", ["#180B2E 0", "#3A1D5C 100"], { angle: 150 }),
  ]),
  P("Kodachrome", "Retro", [
    L("radial", ["#FFF3B0 0", "#FFF3B0 44 fade"], { x: 26, y: 22, opacity: 70, blend: "overlay" }),
    L("linear", ["#D62828 0", "#F77F00 40", "#FCBF49 70", "#003049 100"], { angle: 195 }),
  ]),
  P("Arcade Carpet", "Retro", [
    L("repeating-linear", ["#F72585 0", "#F72585 8", "#3A0CA3 8", "#3A0CA3 16"], { angle: 135, opacity: 72 }),
    L("linear", ["#10002B 0", "#240046 100"], { angle: 160 }),
  ]),
  P("Sunset Strip", "Retro", [
    L("radial", ["#FFB703 0", "#FFB703 36 fade"], { x: 50, y: 88, blend: "screen" }),
    L("linear", ["#023047 0", "#8ECAE6 45", "#FB8500 100"], { angle: 175 }),
  ], { motion: { type: "pan", duration: 15 } }),

  /* ── Glass (more) ──────────────────────────────────────────────────── */
  P("Sea Glass", "Glass", mesh(["#CFEDE4", "#9ED8CC", "#E8F6F1", "#6FB3A8"], { angle: 150, spread: 66, blend: "soft-light" })),
  P("Frosted Mint", "Glass", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 58 fade"], { x: 32, y: 26, opacity: 55, blend: "overlay" }),
    ...mesh(["#D6F5EA", "#B4E3D7", "#EFFBF6", "#C7E6DE"], { angle: 165, spread: 66 }),
  ]),
  P("Crystal Blue", "Glass", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 50 fade"], { x: 70, y: 22, opacity: 58, blend: "overlay" }),
    L("radial", ["#7FA8D9 0", "#7FA8D9 68 fade"], { x: 18, y: 86, opacity: 46, blend: "soft-light" }),
    L("linear", ["#EAF4FF 0", "#B6D4F2 50", "#E4EFFA 100"], { angle: 160 }),
  ]),
  P("Morning Mist", "Glass", mesh(["#F7FAFF", "#DFEBF7", "#C9DCEC", "#F2F6FB"], { angle: 140, spread: 70 })),
  P("Pearl Water", "Glass", holo(["#F2FBFF 0", "#D9ECFF 28", "#EAF7FF 52", "#D6F0FF 76", "#F2FBFF 100"], { angle: 205, bloom: 42, bloomBlend: "soft-light" })),
  P("Ice Cube", "Glass", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 46 fade"], { x: 40, y: 34, opacity: 62, blend: "overlay" }),
    ...mesh(["#E3F4FF", "#BFDFF5", "#F0FAFF", "#A9CDE8"], { angle: 175, spread: 62 }),
  ]),

  /* ── Transparent ───────────────────────────────────────────────────────
     These end in a fade, so whatever sits behind the element — a photo, a
     card, the page itself — shows through the empty end. */
  P("Violet Fade", "Transparent", [
    L("linear", ["#7C3AED 0", "#A78BFA 52", "#A78BFA 100 fade"], { angle: 150 }),
  ]),
  P("Coral Fade", "Transparent", [
    L("linear", ["#FF6F61 0", "#FFA07A 55", "#FFA07A 100 fade"], { angle: 160 }),
  ]),
  P("Aqua Fade", "Transparent", [
    L("linear", ["#06B6D4 0", "#67E8F9 58", "#67E8F9 100 fade"], { angle: 145 }),
  ]),
  P("Dawn Wash", "Transparent", [
    L("radial", ["#FFF1C9 0", "#FFF1C9 55 fade"], { x: 26, y: 22, opacity: 60, blend: "soft-light" }),
    L("linear", ["#FF9A9E 0", "#FAD0C4 60", "#FAD0C4 100 fade"], { angle: 165 }),
  ]),
  P("Dusk Wash", "Transparent", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 48 fade"], { x: 70, y: 26, opacity: 48, blend: "overlay" }),
    L("linear", ["#5B5F97 0", "#B8B8FF 55", "#B8B8FF 100 fade"], { angle: 155 }),
  ]),
  P("Mint Veil", "Transparent", [
    L("linear", ["#34D399 0", "#A7F3D0 60", "#A7F3D0 100 fade"], { angle: 140 }),
  ]),
  P("Rose Mist", "Transparent", [
    L("radial", ["#FFFFFF 0", "#FFFFFF 46 fade"], { x: 34, y: 30, opacity: 44, blend: "overlay" }),
    L("linear", ["#FB7185 0", "#FECDD3 62", "#FECDD3 100 fade"], { angle: 170 }),
  ]),
  P("Sky Tint", "Transparent", [
    L("linear", ["#38BDF8 0", "#BAE6FD 60", "#BAE6FD 100 fade"], { angle: 150 }),
  ]),
  P("Peach Bloom", "Transparent", [
    L("radial", ["#FDBA74 0", "#FDBA74 62 fade"], { x: 30, y: 28 }),
    L("linear", ["#FB923C 0", "#FB923C 100 fade"], { angle: 160, opacity: 55 }),
  ]),
  P("Lilac Haze", "Transparent", [
    L("linear", ["#C084FC 0", "#E9D5FF 58", "#E9D5FF 100 fade"], { angle: 145 }),
  ]),
  P("Amber Fade", "Transparent", [
    L("linear", ["#F59E0B 0", "#FCD34D 56", "#FCD34D 100 fade"], { angle: 155 }),
  ]),
  P("Emerald Fade", "Transparent", [
    L("linear", ["#059669 0", "#6EE7B7 58", "#6EE7B7 100 fade"], { angle: 148 }),
  ]),
  P("Ocean Veil", "Transparent", [
    L("radial", ["#22D3EE 0", "#22D3EE 50 fade"], { x: 74, y: 30, opacity: 55, blend: "screen" }),
    L("linear", ["#0EA5E9 0", "#7DD3FC 55", "#7DD3FC 100 fade"], { angle: 160 }),
  ]),
  P("Bubble Gum Fade", "Transparent", [
    L("linear", ["#F472B6 0", "#FBCFE8 58", "#FBCFE8 100 fade"], { angle: 152 }),
  ]),
  P("Citrus Veil", "Transparent", [
    L("linear", ["#84CC16 0", "#D9F99D 56", "#D9F99D 100 fade"], { angle: 142 }),
  ]),
  P("Grape Fade", "Transparent", [
    L("linear", ["#6D28D9 0", "#8B5CF6 54", "#8B5CF6 100 fade"], { angle: 158 }),
  ]),
  P("Steel Veil", "Transparent", [
    L("linear", ["#64748B 0", "#CBD5E1 58", "#CBD5E1 100 fade"], { angle: 150 }),
  ]),
  P("Sunbeam Fade", "Transparent", [
    L("radial", ["#FDE68A 0", "#FDE68A 64 fade"], { x: 50, y: 18 }),
    L("linear", ["#FBBF24 0", "#FBBF24 100 fade"], { angle: 170, opacity: 50 }),
  ]),
  P("Aurora Veil", "Transparent", [
    L("radial", ["#A78BFA 0", "#A78BFA 58 fade"], { x: 72, y: 66, opacity: 52, blend: "screen" }),
    L("linear", ["#34D399 0", "#22D3EE 45", "#22D3EE 100 fade"], { angle: 165 }),
  ]),
  P("Neon Fade", "Transparent", [
    L("radial", ["#FF00E5 0", "#FF00E5 48 fade"], { x: 22, y: 70, opacity: 45, blend: "screen" }),
    L("linear", ["#FF00E5 0", "#00F0FF 62", "#00F0FF 100 fade"], { angle: 150 }),
  ]),
  P("Holo Veil", "Transparent", [
    L("conic", ["#FF5EDF 0", "#04C8DE 25", "#7CFFCB 50", "#FFE066 75", "#FF5EDF 100"], { angle: 200, opacity: 58 }),
    L("linear", ["#FFFFFF 0", "#FFFFFF 60", "#FFFFFF 100 fade"], { angle: 150, opacity: 34 }),
  ]),
  P("Smoke Veil", "Transparent", [
    L("linear", ["#4B5563 0", "#9CA3AF 60", "#9CA3AF 100 fade"], { angle: 162, opacity: 82 }),
  ]),
  P("Ice Veil", "Transparent", [
    L("linear", ["#E0F2FE 0", "#BAE6FD 55", "#BAE6FD 100 fade"], { angle: 148 }),
  ]),
  P("Candy Fade", "Transparent", [
    L("radial", ["#A18CD1 0", "#A18CD1 46 fade"], { x: 76, y: 72, opacity: 46, blend: "screen" }),
    L("linear", ["#FF9A9E 0", "#FECFEF 50", "#FECFEF 100 fade"], { angle: 155 }),
  ]),
  P("Twilight Veil", "Transparent", [
    L("radial", ["#F472B6 0", "#F472B6 52 fade"], { x: 30, y: 26, opacity: 44, blend: "screen" }),
    L("linear", ["#4338CA 0", "#7C3AED 45", "#EC4899 100 fade"], { angle: 170 }),
  ]),
  P("Glass Fade", "Transparent", [
    L("linear", ["#C7D2FE 0", "#E0E7FF 55", "#E0E7FF 100 fade"], { angle: 150, opacity: 92 }),
  ]),

  /* ── Dark ──────────────────────────────────────────────────────────────
     Deep bases with the light kept low, for dark headers and night modes. */
  P("Midnight Ink", "Dark", mesh(["#0B1220", "#1E3A8A", "#0F172A", "#334155"], { angle: 160 })),
  P("Obsidian", "Dark", mesh(["#0A0A0C", "#2A2A33", "#111114", "#3F3F49"], { angle: 150 })),
  P("Charcoal Ember", "Dark", mesh(["#1A1414", "#7F1D1D", "#0F0F10", "#B45309"], { angle: 165 })),
  P("Deep Space", "Dark", aurora(["#01020A", "#0B1033"], [["#4C6FFF", 26, 30, 52], ["#8A5CFF", 74, 66, 50]])),
  P("Black Cherry", "Dark", mesh(["#120A14", "#7F1D3F", "#1A0B1E", "#C2185B"], { angle: 158 })),
  P("Forest Night", "Dark", mesh(["#04140E", "#14532D", "#061C14", "#166534"], { angle: 148 })),
  P("Midnight Blue", "Dark", mesh(["#050B1A", "#1E3A8A", "#081326", "#2563EB"], { angle: 162 })),
  P("Ink and Copper", "Dark", mesh(["#0B0F14", "#B45309", "#111827", "#F59E0B"], { angle: 152 })),
  P("Nightfall", "Dark", aurora(["#03050F", "#131A3A"], [["#6D8BFF", 30, 26, 50], ["#B07CFF", 70, 70, 48]])),
  P("Dark Matter", "Dark", mesh(["#07070A", "#312E81", "#0B0B12", "#4C1D95"], { angle: 155 })),
  P("Coffee Bean", "Dark", mesh(["#1A120B", "#4B2E1E", "#0F0A07", "#7C4A2D"], { angle: 160 })),
  P("Shadow Plum", "Dark", mesh(["#120A1C", "#4C1D95", "#1A0F2E", "#7E22CE"], { angle: 150 })),
  P("Graphite", "Dark", chrome(["#0B0D10 0", "#2B3238 22", "#12161A 40", "#454E57 58", "#0E1216 76", "#232A31 90", "#0B0D10 100"], { angle: 135 })),
  P("Midnight Teal", "Dark", mesh(["#03131A", "#0F766E", "#052027", "#14B8A6"], { angle: 156 })),
  P("Velvet Night", "Dark", mesh(["#0C0413", "#6B21A8", "#150826", "#A21CAF"], { angle: 163 })),
  P("Dark Rum", "Dark", mesh(["#160B06", "#7C2D12", "#1F0F08", "#B45309"], { angle: 150 })),
  P("Onyx Gold", "Dark", chrome(["#0A0A0A 0", "#D4AF37 20", "#1A1A1A 38", "#FFE9A8 54", "#111111 72", "#A9812B 88", "#0A0A0A 100"], { angle: 128 })),
  P("Storm Front", "Dark", mesh(["#0B1220", "#334155", "#0F172A", "#64748B"], { angle: 168 })),
  P("Deep Emerald", "Dark", mesh(["#02120C", "#065F46", "#041A12", "#10B981"], { angle: 154 })),
  P("Nightshade", "Dark", mesh(["#0A0510", "#3B0A45", "#140A20", "#7C3AED"], { angle: 161 })),
  P("Basalt", "Dark", mesh(["#0C0C0E", "#3F3F46", "#141417", "#52525B"], { angle: 157 })),
  P("Cinder", "Dark", mesh(["#100A08", "#7F1D1D", "#1A0F0C", "#EA580C"], { angle: 166 })),
  P("After Hours", "Dark", aurora(["#04060F", "#1B1340"], [["#FF6B9A", 28, 32, 50], ["#4DD4FF", 72, 64, 52]])),
  P("Deep Lagoon", "Dark", mesh(["#02121A", "#0E7490", "#041E29", "#0891B2"], { angle: 150 })),
  P("Night Watch", "Dark", mesh(["#050914", "#1E40AF", "#0A1122", "#3B82F6"], { angle: 159 })),
  P("Eclipse", "Dark", aurora(["#020204", "#1A1033"], [["#FFB86C", 24, 26, 46], ["#C084FC", 76, 72, 44]]), { motion: { type: "pan", duration: 18 } }),

  /* ── Normal ──────────────────────────────────────────────────────────
     One layer, two or three colours. These are the gradients people reach
     for when they just want a nice background, so nothing here blends. */
  P("Peach Sunrise", "Normal", [L("linear", ["#FFD3A5 0", "#FD6585 100"], { angle: 120 })], { motion: { type: "pan", duration: 16 } }),
  P("Cotton Candy", "Normal", [L("linear", ["#FBD3E9 0", "#BB377D 100"], { angle: 135 })]),
  P("Mint Fizz", "Normal", [L("linear", ["#43E97B 0", "#38F9D7 100"], { angle: 160 })], { motion: { type: "shift", duration: 14 } }),
  P("Ocean Deep", "Normal", [L("linear", ["#2E3192 0", "#1BFFFF 100"], { angle: 200 })], { motion: { type: "hue", duration: 20 } }),
  P("Sunset Boulevard", "Normal", [L("linear", ["#FF512F 0", "#F09819 55", "#DD2476 100"], { angle: 150 })]),
  P("Lavender Sky", "Normal", [L("linear", ["#E0C3FC 0", "#8EC5FC 100"], { angle: 130 })]),
  P("Coral Reef", "Normal", [L("linear", ["#FF9A8B 0", "#FF6A88 55", "#FF99AC 100"], { angle: 145 })]),
  P("Deep Indigo", "Normal", [L("linear", ["#020024 0", "#090979 55", "#00D4FF 100"], { angle: 165 })]),
  P("Golden Hour", "Normal", [L("linear", ["#F6D365 0", "#FDA085 100"], { angle: 140 })]),
  P("Blush", "Normal", [L("linear", ["#FDCBF1 0", "#E6DEE9 100"], { angle: 125 })]),
  P("Emerald Wave", "Normal", [L("linear", ["#096E52 0", "#49B293 100"], { angle: 155 })]),
  P("Purple Haze", "Normal", [L("linear", ["#7B2FF7 0", "#F107A3 100"], { angle: 135 })], { motion: { type: "hue", duration: 18 } }),
  P("Ice Cold", "Normal", [L("linear", ["#E0EAFC 0", "#CFDEF3 100"], { angle: 120 })]),
  P("Firewatch", "Normal", [L("linear", ["#F12711 0", "#F5AF19 100"], { angle: 150 })], { motion: { type: "pan", duration: 15 } }),
  P("Aqua Marine", "Normal", [L("linear", ["#1A2980 0", "#26D0CE 100"], { angle: 175 })], { motion: { type: "pan", duration: 18 } }),
  P("Sakura", "Normal", [L("linear", ["#FFE1E6 0", "#FFB7C5 50", "#FF8FA3 100"], { angle: 135 })]),
  P("Amethyst", "Normal", [L("linear", ["#6A11CB 0", "#2575FC 100"], { angle: 145 })]),
  P("Lime Light", "Normal", [L("linear", ["#A8E063 0", "#56AB2F 100"], { angle: 140 })]),
  P("Cocoa", "Normal", [L("linear", ["#3E2723 0", "#6D4C41 50", "#A1887F 100"], { angle: 160 })]),
  P("Sky Line", "Normal", [L("linear", ["#00C6FF 0", "#0072FF 100"], { angle: 165 })]),
  P("Pink Rose", "Normal", [L("linear", ["#FFAFBD 0", "#FFC3A0 100"], { angle: 130 })]),
  P("Matcha", "Normal", [L("linear", ["#DCE35B 0", "#45B649 100"], { angle: 150 })]),
  P("Cool Grey", "Normal", [L("linear", ["#232526 0", "#414345 100"], { angle: 135 })]),
  P("Papaya", "Normal", [L("linear", ["#FF8008 0", "#FFC837 100"], { angle: 140 })], { motion: { type: "shift", duration: 13 } }),
  P("Blue Raspberry", "Normal", [L("linear", ["#00B4DB 0", "#0083B0 100"], { angle: 155 })]),
  P("Plum Wine", "Normal", [L("linear", ["#41295A 0", "#2F0743 100"], { angle: 150 })]),
  P("Honeydew", "Normal", [L("linear", ["#F7FF00 0", "#DB36A4 100"], { angle: 145 })]),
  P("Slate Sky", "Normal", [L("linear", ["#43C6AC 0", "#F8FFAE 100"], { angle: 140 })]),
  P("Tangerine", "Normal", [L("linear", ["#F7971E 0", "#FFD200 100"], { angle: 135 })]),
  P("Rosé All Day", "Normal", [L("linear", ["#ED4264 0", "#FFEDBC 100"], { angle: 130 })]),
];

/* ── expansion ──────────────────────────────────────────────────────── */

/*
 * Positions a stop that the author left unpositioned exactly halfway between
 * the positioned stops on either side of it, which is what keeps three- and
 * five-colour presets readable in the data.
 */
export const parsePresetStops = (raw = []) => {
  const parsed = raw.map((entry, index) => {
    const [color, position, marker] = String(entry).trim().split(/\s+/);
    return {
      id: index + 1,
      color: color.toUpperCase(),
      fade: marker === "fade",
      pos: position === undefined ? null : Number(position),
    };
  });

  const last = parsed.length - 1;
  parsed.forEach((stop, index) => {
    if (stop.pos !== null) return;
    if (index === 0) {
      stop.pos = 0;
      return;
    }
    if (index === last) {
      stop.pos = 100;
      return;
    }
    let before = index - 1;
    while (before > 0 && parsed[before].pos === null) before -= 1;
    let after = index + 1;
    while (after < last && parsed[after].pos === null) after += 1;
    const start = parsed[before].pos ?? 0;
    const end = parsed[after].pos ?? 100;
    stop.pos = Math.round(start + ((end - start) * (index - before)) / (after - before));
  });

  return parsed;
};

const LAYER_DEFAULTS = {
  angle: 135,
  x: 50,
  y: 50,
  shape: "circle",
  opacity: 100,
  blend: "normal",
};

/*
 * Expands a preset into the layer stack the editor works with. Ids are numbered
 * per call rather than from a global counter, so a preset always expands to the
 * same stack and the server and the client agree on every render.
 */
export const presetToLayers = (preset, makeId) => {
  let sequence = 0;
  const id =
    makeId ||
    (() => {
      sequence += 1;
      return `p${sequence}`;
    });

  return (preset.layers || []).map((layer) => ({
    ...LAYER_DEFAULTS,
    type: layer.type,
    angle: layer.angle ?? LAYER_DEFAULTS.angle,
    x: layer.x ?? LAYER_DEFAULTS.x,
    y: layer.y ?? LAYER_DEFAULTS.y,
    shape: layer.shape ?? LAYER_DEFAULTS.shape,
    opacity: layer.opacity ?? LAYER_DEFAULTS.opacity,
    blend: layer.blend ?? LAYER_DEFAULTS.blend,
    id: id(),
    stops: parsePresetStops(layer.stops).map((stop) => ({ ...stop, id: id() })),
  }));
};

export const findPreset = (name) => GRADIENT_PRESETS.find((preset) => preset.name === name) || null;
