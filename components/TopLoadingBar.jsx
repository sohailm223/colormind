"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

function isModifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

function isSameOriginNavigation(anchor) {
  if (!anchor?.href) return false;

  try {
    const target = new URL(anchor.href);
    return target.origin === window.location.origin;
  } catch {
    return false;
  }
}

export default function TopLoadingBar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const hideRef = useRef(null);

  const clearTimers = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (hideRef.current) window.clearTimeout(hideRef.current);
  };

  const start = () => {
    clearTimers();
    setVisible(true);
    setProgress(12);

    timerRef.current = window.setInterval(() => {
      setProgress((value) => {
        if (value >= 86) return value;
        const drift = value < 40 ? 9 : value < 70 ? 4 : 1.5;
        return Math.min(86, value + drift);
      });
    }, 180);
  };

  const finish = () => {
    if (!visible) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    setProgress(100);
    hideRef.current = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 360);
  };

  useEffect(() => {
    const onClick = (event) => {
      if (isModifiedClick(event)) return;

      const anchor = event.target?.closest?.("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (!isSameOriginNavigation(anchor)) return;

      const target = new URL(anchor.href);
      const current = new URL(window.location.href);
      if (target.pathname === current.pathname && target.search === current.search) return;

      start();
    };

    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-x-0 top-0 z-[200] h-[3px] overflow-hidden transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="h-full origin-left rounded-r-full bg-gradient-to-r from-[#7a8667] via-[#d7f46a] to-[#031027] shadow-[0_0_18px_rgba(122,134,103,0.45)] transition-[width] duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
      <div className="absolute inset-0 -translate-x-full animate-[loadingShine_1.15s_linear_infinite] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      <style jsx>{`
        @keyframes loadingShine {
          to {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
