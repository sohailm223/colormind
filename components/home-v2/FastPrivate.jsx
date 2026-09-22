"use client";

import { useEffect, useState } from "react";
import { Kicker, Numeral, SHELL } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * "Fast in your browser. Private by default."
 *
 * The architecture section from the front page, retypeset for the second
 * edition: a numbered index on paper with four pillars, and a panel that
 * shows whichever one is active. The panel keeps the drafting marks from the
 * original — a crosshair and an accent field — drawn in the page's ink.
 *
 * Copy is the same as the front page's; the rotation stops for hover, focus
 * and reduced motion.
 * ------------------------------------------------------------------ */

const PILLARS = [
  {
    numeral: "01",
    label: "Local performance",
    tag: "0 ms upload lag",
    title: "100% client-side processing",
    body: "Image optimization, palette building, and diff comparisons compute directly in your browser using WebAssembly and Canvas APIs. No server latency, no bandwidth limits.",
  },
  {
    numeral: "02",
    label: "Zero friction",
    tag: "Instant one-click access",
    title: "No sign-up and no paywalls",
    body: "Every live tool is usable immediately. We don't gate basic web utilities behind mandatory account creation, email verification, or credit card requirements.",
  },
  {
    numeral: "03",
    label: "Absolute privacy",
    tag: "Zero AI training",
    title: "Your files stay on your device",
    body: "We never store, inspect, or train AI models on your images, source code, or passwords. FileDrops sharing links automatically self-destruct upon expiration.",
  },
  {
    numeral: "04",
    label: "Developer ready",
    tag: "WebP · CSS · Tailwind",
    title: "Production-grade exports",
    body: "Export web-ready assets instantly: lossless WebP and AVIF formats, CSS custom variables, Tailwind CSS palettes, SCSS tokens, and unified code diffs.",
  },
];

export default function FastPrivate() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    const id = window.setInterval(() => setActive((current) => (current + 1) % PILLARS.length), 5200);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = PILLARS[active];

  return (
    <section id="engine" className="v2-section relative z-[1] scroll-mt-28">
      <div className={SHELL}>
        <div className="grid gap-6 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
          <div>
            <div className="flex items-center gap-4">
              <Numeral className="text-[color:var(--v2-accent)]">02</Numeral>
              <Kicker>Engineered for creators and developers</Kicker>
            </div>
            <h2 className="mt-6 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
              Fast in your browser.{" "}
              <em className="italic text-[color:var(--v2-accent)]">Private by default.</em>
            </h2>
          </div>
          <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">
            Four decisions shape the engine: the work happens on your machine, the tools open without ceremony, nothing
            is kept, and everything exports in a format you can ship.
          </p>
        </div>

        <div
          className="grid gap-12 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:items-center lg:gap-20"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <nav aria-label="Feature index">
            {PILLARS.map((pillar, index) => {
              const isOn = index === active;
              return (
                <button
                  key={pillar.numeral}
                  type="button"
                  onClick={() => setActive(index)}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  aria-current={isOn ? "true" : undefined}
                  className="v2-pillar"
                >
                  <span className="v2-pillar-top">
                    <Numeral className={isOn ? "text-[color:var(--v2-accent)]" : ""}>{pillar.numeral}</Numeral>
                    <Kicker tone={isOn ? "sage" : "quiet"}>{pillar.label}</Kicker>
                  </span>
                  <span className="v2-pillar-title">{pillar.title}</span>
                </button>
              );
            })}
          </nav>

          <div className="v2-panel" aria-live="polite">
            <span className="v2-panel-rule v2-panel-rule-x" aria-hidden="true" />
            <span className="v2-panel-rule v2-panel-rule-y" aria-hidden="true" />
            <span key={`field-${active}`} className="v2-panel-field" aria-hidden="true" />

            <div className="v2-panel-body" key={`body-${active}`}>
              <Kicker tone="sage">{current.tag}</Kicker>
              <h3 className="v2-panel-title">{current.title}</h3>
              <p className="v2-muted v2-panel-copy">{current.body}</p>
              <div className="v2-panel-dots" aria-hidden="true">
                {PILLARS.map((pillar, index) => (
                  <span key={pillar.numeral} className={index === active ? "is-on" : ""} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
