"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { trackEvent } from "@/lib/analytics";
import { findToolByPath, rememberRecentTool } from "@/lib/toolActivity";

export default function ToolActivityTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const tool = findToolByPath(pathname);
    if (!tool) return;

    rememberRecentTool(tool.slug);
    trackEvent("tool_open", {
      tool_slug: tool.slug,
      tool_name: tool.name,
      tool_category: tool.category,
      source: "tool_route",
    });
  }, [pathname]);

  return null;
}
