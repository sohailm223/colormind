import { LIVE_TOOLS } from "@/data/tools";

export const RECENT_TOOLS_KEY = "colormind_recent_tools_v1";
export const TOOL_HISTORY_KEY = "colormind_tool_history_v1";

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
  } catch {
    // Browser storage is best-effort only.
  }
}
