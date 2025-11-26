// app/lib/presets.js
const DEFAULT_PRESETS = {
  web: { key: "web", label: "Web", quality: 0.8, maxDim: null },
  social: { key: "social", label: "Social", quality: 0.9, maxDim: null },
  ecommerce: { key: "ecommerce", label: "E-commerce", quality: 0.92, maxDim: null },
};

const STORAGE_KEY = "colormind_presets_v1";

export function getDefaultPresets() {
  return DEFAULT_PRESETS;
}

export function loadUserPresets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveUserPresets(presets) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch {}
}
