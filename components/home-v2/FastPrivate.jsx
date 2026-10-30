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

const PILLARS = [
  {
    numeral: "01",
    icon: Zap,
    label: "Local performance",
    tag: "Work starts instantly",
    title: "Local work stays local",
    body: "Colour tools, the resizer, the diff checker and password generation compute in your browser with Canvas APIs. The optimizer and converter stream uploads to a short-lived private working directory for encoding; the downloader fetches public page URLs on the server.",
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
    label: "Privacy, stated plainly",
    tag: "Zero AI training",
    title: "Temporary processing, then let go",
    body: "Image uploads are streamed to a private, short-lived working directory for encoding. The output is streamed back, then temporary files are removed when the response finishes. Nothing is kept as a long-term copy, and no model is trained on your images, code or passwords. FileDrops is the exception by design — it stores what you upload so somebody else can collect it, which is why those drops expire on their own.",
  },
  {
    numeral: "04",
    icon: Code,
    label: "Developer ready",
    tag: "WebP · CSS · Tailwind",
    title: "Production-grade exports",
    body: "Export web-ready assets instantly: WebP and AVIF output, CSS custom variables, Tailwind CSS palettes, SCSS tokens, and unified code diffs.",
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
    <section id="engine" className="relative z-[1] scroll-mt-28 py-[var(--v2-gutter,2.6rem)]">
      <div className={SHELL}>
        <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
          <div>
            <Kicker>Engineered for creators and developers</Kicker>
            <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
              Fast in your browser.{" "}
              <em className="italic text-[color:var(--v2-accent)]">Private by default.</em>
            </h2>
          </div>
          <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">
            Four decisions shape the engine: most work happens on your machine, the tools open without ceremony, nothing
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
                    {/* <span className="font-highlight text-[15px] tracking-[0.22em] text-[color-mix(in_srgb,var(--v2-ink)_45%,transparent)]">
                      {pillar.numeral}
                    </span> */}
                    <span
                      className={`font-highlight text-[15px] uppercase tracking-[0.3em] transition-colors duration-300 ${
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

              <span className="absolute left-0 top-1/2 -translate-y-1/2 font-highlight text-[15px] uppercase tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-ink)_38%,transparent)]">
                {current.numeral}
              </span>
              <span className="absolute right-0 top-1/2 -translate-y-1/2 font-highlight text-[15px] uppercase tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-ink)_38%,transparent)]">
                /04
              </span>
            </div>

            {/*
              * Every panel stays mounted. Only the selected one is visible,
              * but all four labels, tags and bodies are in the server HTML —
              * the carousel auto-rotates, so conditionally rendering the copy
              * left three quarters of this section invisible to crawlers.
              *
              * `grid` + col/row-start-1 stacks all four in one cell, so the
              * section is as tall as the longest pillar instead of four
              * panels tall (invisible elements still take up flow space).
              */}
            <div className="mx-auto mt-10 grid max-w-[520px]">
              {PILLARS.map((pillar, index) => {
                const isOn = index === active;
                return (
                  <div
                    key={`copy-${pillar.numeral}`}
                    aria-hidden={isOn ? undefined : "true"}
                    className={
                      "col-start-1 row-start-1 transition-opacity duration-500 " +
                      (isOn
                        ? "opacity-100"
                        : "pointer-events-none invisible opacity-0")
                    }
                  >
                    <div
                      className={
                        "flex flex-wrap items-center gap-x-4 gap-y-2 " +
                        (isOn
                          ? "motion-safe:animate-[type-in_520ms_ease_both]"
                          : "")
                      }
                      style={{ animationDelay: "80ms" }}
                    >
                      <span className="inline-flex items-center gap-2 font-highlight text-[15px] font-medium uppercase tracking-[0.28em] text-[var(--v2-accent)]">
                        <span className="h-[5px] w-[5px] rounded-full bg-[var(--v2-accent)] motion-safe:animate-pulse" />
                        {pillar.label}
                      </span>
                      <span aria-hidden="true" className="hidden h-3 w-px bg-[color-mix(in_srgb,var(--v2-ink)_18%,transparent)] sm:block" />
                      <span className="font-highlight text-[15px] tracking-[0.06em] text-[color-mix(in_srgb,var(--v2-ink)_45%,transparent)]">
                        {pillar.tag}
                      </span>
                    </div>

                    <p
                      className={
                        "v2-muted mt-5 text-[16px] leading-[1.85] sm:text-[16.5px] " +
                        (isOn
                          ? "motion-safe:animate-[type-in_520ms_ease_both]"
                          : "")
                      }
                      style={{ animationDelay: "180ms" }}
                    >
                      {pillar.body}
                    </p>
                  </div>
                );
              })}

            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
