export const FALLBACK_PALETTE_CATEGORIES = [
  { title: "New", slug: "new", kind: "system" },
  { title: "Popular", slug: "popular", kind: "system" },
  { title: "Random", slug: "random", kind: "system" },
  { title: "Collection", slug: "collection", kind: "system" },
  { title: "Pastel", slug: "pastel", kind: "style" },
  { title: "Neon", slug: "neon", kind: "style" },
  { title: "Gold", slug: "gold", kind: "style" },
  { title: "Light", slug: "light", kind: "style" },
  { title: "Dark", slug: "dark", kind: "style" },
  { title: "Warm", slug: "warm", kind: "style" },
  { title: "Cold", slug: "cold", kind: "style" },
  { title: "Luxury", slug: "luxury", kind: "style" },
  { title: "Minimal", slug: "minimal", kind: "style" },
  { title: "AI", slug: "ai", kind: "trend" },
  { title: "Cyber", slug: "cyber", kind: "trend" },
  { title: "Wellness", slug: "wellness", kind: "trend" },
  { title: "Finance", slug: "finance", kind: "useCase" },
  { title: "Beauty", slug: "beauty", kind: "useCase" },
  { title: "Gaming", slug: "gaming", kind: "useCase" },
  { title: "Fashion", slug: "fashion", kind: "useCase" },
  { title: "Website", slug: "website", kind: "useCase" },
  { title: "Brand", slug: "brand", kind: "useCase" },
  { title: "Branding", slug: "branding", kind: "useCase" },
  { title: "Social Media", slug: "social", kind: "useCase" },
  { title: "Wedding", slug: "wedding", kind: "useCase" },
  { title: "Nature", slug: "nature", kind: "useCase" },
  { title: "Interior", slug: "interior", kind: "useCase" },
  { title: "Developer", slug: "developer", kind: "useCase" },
  { title: "Summer", slug: "summer", kind: "season" },
  { title: "Fall", slug: "fall", kind: "season" },
  { title: "Winter", slug: "winter", kind: "season" },
  { title: "Spring", slug: "spring", kind: "season" },
  { title: "Happy", slug: "happy", kind: "mood" },
];

const MODERN_PALETTE_SEEDS = [
  ["Sage Neural", ["#0a1f1a", "#385343", "#87ae73", "#d8e7c8", "#fff7e8"], ["new", "ai", "website", "wellness", "nature"], 1428],
  ["Glassmoss SaaS", ["#071513", "#12372f", "#7aa382", "#d6e6d0", "#f7f3ea"], ["popular", "website", "brand", "minimal", "dark"], 2384],
  ["Prompt Violet", ["#09051f", "#3b0f70", "#8b5cf6", "#d6bcfa", "#fbf7ff"], ["ai", "developer", "cyber", "dark", "brand"], 1940],
  ["Agent Aurora", ["#06111f", "#123f63", "#26c6da", "#9ff6e2", "#f2fff8"], ["ai", "cyber", "cold", "developer", "website"], 2122],
  ["Solar Interface", ["#17130b", "#594118", "#d99522", "#ffe29a", "#fffaf0"], ["popular", "gold", "developer", "warm", "website"], 1640],
  ["Quiet Ledger", ["#0a1114", "#26393b", "#718982", "#d7ddd3", "#fbf8f0"], ["finance", "minimal", "cold", "brand", "website"], 1821],
  ["Fintech Sprout", ["#041714", "#064e3b", "#2dd4bf", "#a7f3d0", "#f5fff9"], ["finance", "brand", "website", "cold", "new"], 1715],
  ["Cloud Ceramic", ["#ece7de", "#c8d2c1", "#8ea68c", "#596957", "#1f2a24"], ["interior", "minimal", "light", "wellness", "website"], 1362],
  ["Oat Milk Lab", ["#fff8ea", "#eadfc8", "#beb393", "#81785f", "#29261e"], ["minimal", "interior", "light", "warm", "brand"], 1544],
  ["Post Luxury", ["#070607", "#251d1b", "#83694f", "#d9c59e", "#fff4da"], ["luxury", "dark", "gold", "interior", "brand"], 2260],
  ["Cocoa Chrome", ["#17100e", "#4a2b24", "#a46d57", "#d7b5a6", "#f7eee8"], ["beauty", "luxury", "warm", "interior", "fashion"], 1689],
  ["Soft Brutalist", ["#f6f0e7", "#c9c0b2", "#5e6468", "#151b22", "#b7d46a"], ["website", "minimal", "developer", "light", "brand"], 1994],
  ["Kinetic Coral", ["#210b18", "#8b1e54", "#ff5f7e", "#ffb199", "#fff0d8"], ["social", "beauty", "happy", "warm", "popular"], 2510],
  ["Viral Sorbet", ["#ff6f91", "#ff9671", "#ffc75f", "#f9f871", "#f6fff2"], ["social", "happy", "summer", "light", "beauty"], 1888],
  ["Gen Z Cobalt", ["#070b2d", "#1438a6", "#4865ff", "#9db4ff", "#f4f7ff"], ["social", "cyber", "cold", "brand", "website"], 2204],
  ["Pixel Matcha", ["#101707", "#315116", "#75a819", "#c8ff2d", "#f5ffe8"], ["gaming", "neon", "cyber", "dark", "developer"], 1776],
  ["Arcade Bloom", ["#100724", "#4b168c", "#ff2fb3", "#67e8f9", "#fff28b"], ["gaming", "neon", "cyber", "happy", "popular"], 2448],
  ["Cyber Peach", ["#0c1020", "#31415e", "#ff8a65", "#ffd1bd", "#f7fbff"], ["cyber", "social", "warm", "developer", "brand"], 1320],
  ["Indigo Wellness", ["#111827", "#273c75", "#7b8794", "#c7d2fe", "#f5f3ff"], ["wellness", "cold", "minimal", "website", "brand"], 1452],
  ["Mint Therapy", ["#f2fff8", "#b8e6ce", "#70b89f", "#2d6f63", "#09241f"], ["wellness", "nature", "light", "website", "new"], 2163],
  ["Skin Studio", ["#fff1eb", "#f3c7b7", "#c98974", "#7c4a3a", "#211411"], ["beauty", "warm", "light", "fashion", "brand"], 1977],
  ["Editorial Ink", ["#050712", "#1d2433", "#536070", "#d9d2c4", "#fff8ec"], ["fashion", "luxury", "dark", "website", "minimal"], 2310],
  ["Runway Pistachio", ["#f8f5e8", "#cad7a6", "#78925d", "#34462f", "#11180f"], ["fashion", "nature", "minimal", "brand", "light"], 1690],
  ["Berry OS", ["#12040c", "#4c0f2f", "#b5175c", "#ff8fb7", "#fff0f6"], ["beauty", "dark", "social", "brand", "wedding"], 2042],
  ["Wedding Ether", ["#fff8f0", "#ecd6c8", "#c9a7a4", "#8b6f78", "#2b2230"], ["wedding", "pastel", "luxury", "warm", "beauty"], 1871],
  ["Champagne Index", ["#171410", "#5b4a35", "#b69657", "#f0d89a", "#fff8dc"], ["finance", "luxury", "gold", "warm", "brand"], 2188],
  ["Ocean API", ["#031820", "#074457", "#0e8aa0", "#8adbd5", "#ecfffb"], ["developer", "cold", "website", "brand", "cyber"], 1754],
  ["Terminal Aloe", ["#050b08", "#10231a", "#2f6b46", "#95d5a6", "#ebffe9"], ["developer", "dark", "nature", "website", "ai"], 2361],
  ["Data Mirage", ["#0f1020", "#283255", "#7c8cff", "#c4f1ff", "#fff7e6"], ["ai", "developer", "cold", "website", "popular"], 2215],
  ["Creator Sunset", ["#2a120f", "#8f2d1f", "#ff7043", "#ffc069", "#fff2d6"], ["social", "warm", "summer", "happy", "brand"], 1608],
  ["Podcast Noir", ["#09090b", "#27272a", "#71717a", "#e4d5c7", "#fbfaf8"], ["social", "dark", "minimal", "brand", "website"], 1416],
  ["Studio Matcha", ["#f4f0e4", "#ccd5ae", "#8f9f6a", "#46523b", "#171c13"], ["interior", "wellness", "nature", "minimal", "light"], 1999],
  ["Japandi Tech", ["#f7f1e8", "#d8d0c2", "#8e9b8c", "#33413a", "#101716"], ["interior", "website", "minimal", "wellness", "nature"], 2296],
  ["Brass Console", ["#11100d", "#3f3828", "#8d784c", "#ceb06b", "#fff1c9"], ["interior", "gold", "luxury", "dark", "brand"], 1839],
  ["Monochrome Lime", ["#050505", "#262626", "#737373", "#d4d4d4", "#c6ff00"], ["developer", "neon", "minimal", "website", "popular"], 2678],
  ["Utility Blue", ["#08111f", "#1e3a5f", "#5b8def", "#cfe1ff", "#f7fbff"], ["website", "developer", "cold", "finance", "brand"], 1567],
  ["Calm Commerce", ["#f7f3ea", "#d5ccb8", "#9a9f74", "#55735d", "#17221b"], ["website", "brand", "wellness", "nature", "light"], 1722],
  ["Neo Grocer", ["#102a1d", "#2f6b3f", "#b7d433", "#ffdc5e", "#fff7c7"], ["brand", "nature", "happy", "warm", "social"], 1484],
  ["Olive Brutal", ["#12170d", "#3b4a27", "#778c43", "#d3e15f", "#fbffe2"], ["brand", "website", "nature", "new", "minimal"], 2541],
  ["Lavender System", ["#130b2b", "#3d2c73", "#a78bfa", "#ddd6fe", "#fff7ff"], ["ai", "beauty", "pastel", "website", "cold"], 2018],
  ["Peach Protocol", ["#1c1110", "#743226", "#e76f51", "#f4a261", "#fff0dd"], ["social", "warm", "brand", "developer", "fall"], 1709],
  ["Frosted Finance", ["#f5f8fb", "#dbe7ee", "#8aa7b2", "#33606c", "#082f3a"], ["finance", "cold", "minimal", "light", "website"], 1956],
  ["Metallic Plum", ["#100815", "#392147", "#7f4a88", "#c7a2cf", "#f4e8f7"], ["luxury", "beauty", "dark", "wedding", "fashion"], 2141],
  ["Electric Verdant", ["#001e14", "#005c3a", "#00d084", "#baff29", "#f5ffe8"], ["neon", "gaming", "cyber", "brand", "popular"], 2433],
  ["Ceramic Blue", ["#f7f2ea", "#d8e2dc", "#9db4c0", "#3d5a73", "#101926"], ["interior", "cold", "light", "website", "minimal"], 1551],
  ["Desert Screen", ["#fff2df", "#e7b980", "#bd6f3a", "#5c3528", "#1b1110"], ["social", "warm", "summer", "interior", "brand"], 1498],
  ["Signal Orchid", ["#0c0715", "#2a1245", "#a855f7", "#f472b6", "#fde68a"], ["neon", "social", "ai", "beauty", "happy"], 2602],
  ["Clinic Calm", ["#f8fff9", "#d7f2e3", "#93c5ad", "#467d67", "#123229"], ["wellness", "light", "website", "minimal", "nature"], 1673],
  ["Founder Slate", ["#080d12", "#182433", "#4f6374", "#a7b2bd", "#f2f0e9"], ["developer", "finance", "dark", "website", "brand"], 2347],
  ["Studio Apricot", ["#fff7ed", "#fed7aa", "#fb923c", "#9a3412", "#23120a"], ["beauty", "social", "warm", "light", "fall"], 1854],
];

const VARIANT_STYLES = [
  { name: "Prime", shift: [0, 0, 0], categories: ["new"] },
  { name: "Glow", shift: [14, 10, 4], categories: ["light", "social"] },
  { name: "Deep", shift: [-18, -14, -10], categories: ["dark", "popular"] },
  { name: "Muse", shift: [8, -6, 12], categories: ["branding", "website"] },
  { name: "Future", shift: [-6, 12, 18], categories: ["ai", "cyber"] },
];

const clamp = (value) => Math.max(0, Math.min(255, Math.round(value)));

const hexToRgb = (hex) => {
  const value = hex.replace("#", "");
  const int = parseInt(value, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
};

const rgbToHex = ({ r, g, b }) =>
  `#${[r, g, b].map((value) => clamp(value).toString(16).padStart(2, "0")).join("")}`;

const shiftColor = (hex, style, colorIndex, seedIndex) => {
  const rgb = hexToRgb(hex);
  const direction = colorIndex % 2 === 0 ? 1 : -1;
  const pulse = ((seedIndex + colorIndex) % 5) - 2;

  return rgbToHex({
    r: rgb.r + style.shift[0] + direction * pulse * 3,
    g: rgb.g + style.shift[1] - direction * pulse * 2,
    b: rgb.b + style.shift[2] + pulse * 4,
  });
};

const slugify = (value) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const FALLBACK_COLOR_PALETTES = MODERN_PALETTE_SEEDS.flatMap(([title, colors, categories, likes], seedIndex) =>
  VARIANT_STYLES.map((style, styleIndex) => {
    const paletteColors = colors.map((color, colorIndex) => shiftColor(color, style, colorIndex, seedIndex));
    const orderedColors = styleIndex === 2 ? [...paletteColors].reverse() : paletteColors;
    const publishedAt = new Date(Date.UTC(2026, 6, 21, 9, 0, 0) - (seedIndex * 5 + styleIndex) * 36e5).toISOString();

    return {
      title: `${title} ${style.name}`,
      slug: `${slugify(title)}-${slugify(style.name)}`,
      colors: orderedColors,
      categories: [...new Set([...categories, ...style.categories])],
      likes: likes + seedIndex * 29 + styleIndex * 41,
      publishedAt,
    };
  }),
);
