"use client";

import { useEffect, useRef } from "react";

import { trackEvent } from "@/lib/analytics";

const DEPTHS = [25, 50, 75, 100];

export default function ProTipsScrollTracker({ selector = "#pro-tips", page = "homepage" }) {
  const firedRef = useRef(new Set());

  useEffect(() => {
    const target = document.querySelector(selector);
    if (!target) return undefined;

    const measure = () => {
      const rect = target.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const totalScrollable = Math.max(1, rect.height - viewportHeight);
      const viewed = Math.min(rect.height, Math.max(0, viewportHeight - rect.top));
      const depth = rect.height <= viewportHeight
        ? (rect.top < viewportHeight && rect.bottom > 0 ? 100 : 0)
        : Math.max(0, Math.min(100, Math.round((viewed / totalScrollable) * 100)));

      DEPTHS.forEach((threshold) => {
        if (depth >= threshold && !firedRef.current.has(threshold)) {
          firedRef.current.add(threshold);
          trackEvent("pro_tips_scroll_depth", {
            depth: threshold,
            page,
          });
        }
      });
    };

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);

    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [page, selector]);

  return null;
}
