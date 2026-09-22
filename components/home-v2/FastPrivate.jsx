"use client";

import { useEffect, useState } from "react";
import { Code, Lock, ShieldCheck, Zap } from "lucide-react";
import { Kicker, SHELL } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * "Fast in your browser. Private by default."
 *
 * The architecture section from the front page, retypeset for the second
 * edition. The instrument panel keeps that section's grammar — a drafting
 * crosshair, counter-rotating dashed rings, a self-drawing accent arc, the
 * pillar's icon dead centre and coordinate captions — drawn in the page's
 * ink so it re-inks with the rest of the cover.
 *
 * Tailwind only: the rotation comes from Tailwind's spin keyframes, the arc
 * animates through a stroke-dashoffset transition, and the copy lands with
 * the `type-in` keyframes defined in tailwind.config.js.
 * ------------------------------------------------------------------ */

/* The two decisions the pillars above do not already make, kept from the old
   "Why ColorMind.space" section so the argument lives in one place. */
const ADDENDA = [
  {
    label: "One job per page",
    body: "Each tool does a single thing well, so there is nothing to configure before the work starts and nothing to clean up after.",
  },
  {
    label: "Numbers on the label",
    body: "Contrast ratios, download limits and expiry windows are measured and printed, rather than implied in the small print.",
  },
];

const PILLARS = [
  {
    numeral: "01",
    icon: Zap,
    label: "Local performance",
    tag: "0 ms upload lag",
    title: "100% client-side processing",
    body: "Image optimization, palette building, and diff comparisons compute directly in your browser using WebAssembly and Canvas APIs. No server latency, no bandwidth limits.",
  },
  {
    numeral: "02",
    icon: ShieldCheck,
    label: "Zero friction",
    tag: "Instant one-click access",
    title: "No sign-up and no paywalls",
    body: "Every live tool is usable immediately. We don't gate basic web utilities behind mandatory account creation, email verification, or credit card requirements.",
  },
  {
    numeral: "03",
    icon: Lock,
    label: "Absolute privacy",
    tag: "Zero AI training",
    title: "Your files stay on your device",
    body: "We never store, inspect, or train AI models on your images, source code, or passwords. FileDrops sharing links automatically self-destruct upon expiration.",
  },
  {
    numeral: "04",
    icon: Code,
    label: "Developer ready",
    tag: "WebP · CSS · Tailwind",
    title: "Production-grade exports",
    body: "Export web-ready assets instantly: lossless WebP and AVIF formats, CSS custom variables, Tailwind CSS palettes, SCSS tokens, and unified code diffs.",
  },
];

/* Circumference of r=118 is 741.4 — each pillar starts its arc elsewhere. */
const ARC_LENGTH = 741;
const ARC_SPAN = 300;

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
  const Icon = current.icon;

  return (
    <section id="engine" className="relative z-[1] scroll-mt-28 py-[clamp(3.5rem,8vw,7rem)]">
      <div className={SHELL}>
        <div className="grid gap-6 pb-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
          <div>
            <Kicker>Engineered for creators and developers</Kicker>
            <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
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
          className="grid gap-14 lg:grid-cols-12 lg:items-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* ---------------- the index */}
          <nav aria-label="Feature index" className="order-2 lg:order-1 lg:col-span-5">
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
                  className="block w-full border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] py-6 text-left transition-[padding] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--v2-accent)] last:border-b"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-highlight text-[11px] tracking-[0.22em] text-[color-mix(in_srgb,var(--v2-ink)_45%,transparent)]">
                      {pillar.numeral}
                    </span>
                    <span
                      className={`font-highlight text-[10px] uppercase tracking-[0.3em] transition-colors duration-300 ${
                        isOn ? "text-[var(--v2-accent)]" : "text-[color-mix(in_srgb,var(--v2-ink)_50%,transparent)]"
                      }`}
                    >
                      {pillar.label}
                    </span>
                  </span>
                  <span
                    className={`mt-3 block font-heading text-[clamp(1.3rem,2.6vw,1.95rem)] leading-[1.14] tracking-[-0.02em] transition-colors duration-300 ${
                      isOn
                        ? "italic text-[var(--v2-ink)]"
                        : "text-[color-mix(in_srgb,var(--v2-ink)_50%,transparent)]"
                    }`}
                  >
                    {pillar.title}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* ---------------- the instrument */}
          <div className="order-1 lg:order-2 lg:col-span-7" aria-live="polite">
            <div className="relative mx-auto h-[320px] w-full max-w-[460px] sm:h-[380px]">
              {/* crosshair */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-px bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--v2-ink)_14%,transparent)_18%,color-mix(in_srgb,var(--v2-ink)_14%,transparent)_82%,transparent)]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-1/2 w-px bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--v2-ink)_14%,transparent)_18%,color-mix(in_srgb,var(--v2-ink)_14%,transparent)_82%,transparent)]"
              />

              {/* accent field under the crosshair */}
              <span
                aria-hidden="true"
                key={`field-${active}`}
                className="absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full motion-safe:animate-[type-in_700ms_ease_both] sm:h-[320px] sm:w-[320px]"
                style={{
                  background:
                    "radial-gradient(closest-side, color-mix(in srgb, var(--v2-accent) 15%, transparent), transparent 74%)",
                }}
              />

              <svg
                viewBox="0 0 300 300"
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 sm:h-[380px] sm:w-[380px]"
              >
                <circle cx="150" cy="150" r="138" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
                <circle cx="150" cy="150" r="96" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />

                <g className="motion-safe:animate-[spin_150s_linear_infinite]" style={{ transformOrigin: "150px 150px" }}>
                  <circle
                    cx="150"
                    cy="150"
                    r="150"
                    fill="none"
                    strokeWidth="1.4"
                    strokeDasharray="1 8"
                    strokeLinecap="round"
                    style={{ stroke: "var(--v2-accent)", strokeOpacity: 0.5 }}
                  />
                </g>
                <g
                  className="motion-safe:animate-[spin_90s_linear_infinite_reverse]"
                  style={{ transformOrigin: "150px 150px" }}
                >
                  <circle
                    cx="150"
                    cy="150"
                    r="78"
                    fill="none"
                    strokeWidth="1.4"
                    strokeDasharray="2 10"
                    strokeLinecap="round"
                    style={{ stroke: "var(--v2-accent)", strokeOpacity: 0.3 }}
                  />
                </g>

                {/* the arc redraws itself for each pillar */}
                <g transform="rotate(-90 150 150)">
                  <circle
                    cx="150"
                    cy="150"
                    r="118"
                    fill="none"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeDasharray={ARC_LENGTH}
                    strokeDashoffset={ARC_LENGTH - ARC_SPAN}
                    className="transition-[stroke] duration-500"
                    style={{
                      stroke: "var(--v2-accent)",
                      transform: `rotate(${active * 72}deg)`,
                      transformOrigin: "150px 150px",
                      transition: "transform 900ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />
                </g>

                {[0, 90, 180, 270].map((deg) => (
                  <circle
                    key={deg}
                    cx={150 + 138 * Math.cos((deg * Math.PI) / 180)}
                    cy={150 + 138 * Math.sin((deg * Math.PI) / 180)}
                    r="2.6"
                    style={{ fill: "var(--v2-accent)" }}
                  />
                ))}
              </svg>

              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <Icon
                  key={`icon-${active}`}
                  strokeWidth={1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-16 w-16 text-[var(--v2-accent)] motion-safe:animate-[type-in_500ms_ease_both] sm:h-[72px] sm:w-[72px]"
                />
              </div>

              <span className="absolute left-0 top-1/2 -translate-y-1/2 font-highlight text-[9px] uppercase tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-ink)_38%,transparent)]">
                {current.numeral}
              </span>
              <span className="absolute right-0 top-1/2 -translate-y-1/2 font-highlight text-[9px] uppercase tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-ink)_38%,transparent)]">
                /04
              </span>
            </div>

            <div key={`copy-${active}`} className="mx-auto mt-10 max-w-[520px]">
              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-2 motion-safe:animate-[type-in_520ms_ease_both]"
                style={{ animationDelay: "80ms" }}
              >
                <span className="inline-flex items-center gap-2 font-highlight text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--v2-accent)]">
                  <span className="h-[5px] w-[5px] rounded-full bg-[var(--v2-accent)] motion-safe:animate-pulse" />
                  {current.label}
                </span>
                <span aria-hidden="true" className="hidden h-3 w-px bg-[color-mix(in_srgb,var(--v2-ink)_18%,transparent)] sm:block" />
                <span className="font-highlight text-[11px] tracking-[0.06em] text-[color-mix(in_srgb,var(--v2-ink)_45%,transparent)]">
                  {current.tag}
                </span>
              </div>

              <p
                className="v2-muted mt-5 text-[16px] leading-[1.85] motion-safe:animate-[type-in_520ms_ease_both] sm:text-[16.5px]"
                style={{ animationDelay: "180ms" }}
              >
                {current.body}
              </p>
            </div>
          </div>
        </div>

        {/* ---------------- the two decisions the pillars do not cover */}
        <div className="mt-16 grid gap-10 border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] pt-10 sm:grid-cols-2 lg:gap-20">
          {ADDENDA.map((item) => (
            <div key={item.label}>
              <h3 className="font-heading text-[clamp(1.25rem,2.2vw,1.7rem)] font-normal leading-[1.12] tracking-[-0.02em] text-[color:var(--v2-ink)]">
                {item.label}
              </h3>
              <p className="v2-muted mt-3 max-w-[52ch] text-[14.5px] leading-[1.9]">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
