"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Restrained scroll reveal for the editorial homepage.
 *
 * Deliberately progressive: the server ships fully visible content, so the page
 * is readable with JS disabled or still loading. Only elements that start below
 * the fold are hydrated into an animated state, which means nothing ever flashes
 * on screen. Motion is skipped entirely for `prefers-reduced-motion`.
 */
export default function Reveal({ children, as: Tag = "div", delay = 0, distance = 14, className = "", ...rest }) {
  const ref = useRef(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === "undefined") return undefined;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduceMotion || typeof IntersectionObserver === "undefined") return undefined;

    // Elements already on screen stay exactly as they were rendered.
    const { top } = node.getBoundingClientRect();
    if (top < window.innerHeight * 0.85) return undefined;

    setArmed(true);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setShown(true);
          observer.disconnect();
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const style = armed
    ? {
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : `translateY(${distance}px)`,
        transition: `opacity 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }
    : undefined;

  return (
    <Tag ref={ref} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}
