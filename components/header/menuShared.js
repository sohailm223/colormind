const CATEGORY_LOOKS = {
  Image: { color: "#356b78", tint: "#e5f1f1" },
  Security: { color: "#8b5b26", tint: "#f7eee0" },
  Developer: { color: "#6650a4", tint: "#eeeafa" },
  Design: { color: "#a44e71", tint: "#f8eaf0" },
  Color: { color: "#5b3fb0", tint: "#ece8fa" },
};

export const lookForCategory = (category) =>
  CATEGORY_LOOKS[category] || { color: "#68704f", tint: "#eef0e2" };

export const badgeFor = (tool) => {
  const words = (tool.name || "").match(/[A-Za-z0-9]+/g) || [];
  return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "?";
};

export const STAGES = [
  { key: "Find", num: "01", color: "#5b3fb0", tint: "#ece8fa" },
  { key: "Pick", num: "02", color: "#356b78", tint: "#e5f1f1" },
  { key: "Build", num: "03", color: "#8b5b26", tint: "#f7eee0" },
  { key: "Explore", num: "04", color: "#a44e71", tint: "#f8eaf0" },
];

const STAGE_BY_SLUG = {
  "color-name-finder": "Find",
  "named-colors": "Find",
  "color-picker": "Pick",
  "image-color-picker": "Pick",
  "image-palette-extractor": "Pick",
  "color-contrast-checker": "Build",
  "color-mixer": "Build",
  "color-palette-generator": "Build",
  "color-palette-library": "Explore",
};

export const stageOf = (tool) => STAGE_BY_SLUG[tool.slug] || STAGES[0].key;
