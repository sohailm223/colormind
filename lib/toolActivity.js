import { LIVE_TOOLS } from "@/data/tools";

export const RECENT_TOOLS_KEY = "colormind_recent_tools_v1";
export const TOOL_HISTORY_KEY = "colormind_tool_history_v1";
export const TOOL_PRESETS_KEY = "colormind_tool_presets_v1";
export const TOOL_DRAFTS_KEY = "colormind_tool_drafts_v1";
export const TOOL_ACTIVITY_EVENT = "pixholm:tool-activity";

function readObject(key) {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
 
function writeObject(key, value) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(TOOL_ACTIVITY_EVENT, { detail: { key } }));
}

export function findToolByPath(pathname = "") {
  return (
    LIVE_TOOLS.find((tool) => {
      if (!tool.href) return false;
      if (tool.slug === "image-converter") return pathname.startsWith("/tools/image-converter");
      if (tool.slug === "colorlens") return pathname === tool.href || pathname.startsWith(`${tool.href}/`);
      return pathname === tool.href || pathname.startsWith(`${tool.href}/`);
    }) || null
  );
}

export function getRecentToolSlugs() {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(RECENT_TOOLS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function rememberRecentTool(slug) {
  if (typeof window === "undefined" || !slug) return [];
  const next = [slug, ...getRecentToolSlugs().filter((item) => item !== slug)].slice(0, 8);
  window.localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
  return next;
}

export function rememberToolHistory(slug, entry) {
  if (typeof window === "undefined" || !slug || !entry) return;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(TOOL_HISTORY_KEY) || "{}");
    const current = Array.isArray(parsed[slug]) ? parsed[slug] : [];
    const next = {
      ...parsed,
      [slug]: [{ ...entry, createdAt: Date.now() }, ...current].slice(0, 12),
    };
    window.localStorage.setItem(TOOL_HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(TOOL_ACTIVITY_EVENT, { detail: { key: TOOL_HISTORY_KEY, slug } }));
  } catch {
    // Browser storage is best-effort only.
  }
}

export function getToolHistory(slug) {
  const all = readObject(TOOL_HISTORY_KEY);
  return slug ? (Array.isArray(all[slug]) ? all[slug] : []) : all;
}

export function clearToolHistory(slug) {
  const all = readObject(TOOL_HISTORY_KEY);
  if (slug) delete all[slug];
  else Object.keys(all).forEach((key) => delete all[key]);
  writeObject(TOOL_HISTORY_KEY, all);
}

export function getToolPresets(slug) {
  const all = readObject(TOOL_PRESETS_KEY);
  return Array.isArray(all[slug]) ? all[slug] : [];
}

export function saveToolPreset(slug, preset) {
  if (!slug || !preset) return [];
  const all = readObject(TOOL_PRESETS_KEY);
  const current = Array.isArray(all[slug]) ? all[slug] : [];
  const normalized = { id: preset.id || `${slug}-${Date.now()}`, createdAt: preset.createdAt || Date.now(), ...preset };
  all[slug] = [normalized, ...current.filter((item) => item.id !== normalized.id)].slice(0, 20);
  writeObject(TOOL_PRESETS_KEY, all);
  return all[slug];
}

export function deleteToolPreset(slug, id) {
  const all = readObject(TOOL_PRESETS_KEY);
  all[slug] = (Array.isArray(all[slug]) ? all[slug] : []).filter((item) => item.id !== id);
  writeObject(TOOL_PRESETS_KEY, all);
  return all[slug];
}

export function getToolDraft(slug) {
  return readObject(TOOL_DRAFTS_KEY)[slug] || null;
}

export function saveToolDraft(slug, draft) {
  if (!slug) return;
  const all = readObject(TOOL_DRAFTS_KEY);
  all[slug] = { ...draft, updatedAt: Date.now() };
  writeObject(TOOL_DRAFTS_KEY, all);
}

export function clearToolDraft(slug) {
  const all = readObject(TOOL_DRAFTS_KEY);
  delete all[slug];
  writeObject(TOOL_DRAFTS_KEY, all);
}
