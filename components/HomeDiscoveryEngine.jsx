"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  ArrowRight,
  CheckCircle2, 
  Lock,
  ShieldCheck,
  Zap,
   Code
} from "lucide-react";

import SectionHeading from "@/components/ui/section-heading";

const ARCHITECTURE_PILLARS = [
  {
    numeral: "01",
    icon: Zap,
    accent: "#7A69D6",
    tag: "0ms upload lag",
    label: "Local Performance",
    title: "100% Client-Side Processing",
    body: "Image optimization, palette building, and diff comparisons compute directly in your browser using WebAssembly and Canvas APIs. No server latency, no bandwidth limits.",
  },
  {
    numeral: "02",
    icon: ShieldCheck,
    accent: "#3F8FC4",
    tag: "Instant 1-click access",
    label: "Zero Friction",
    title: "No Sign-Up & No Paywalls",
    body: "Every live tool is usable immediately. We don't gate basic web utilities behind mandatory account creation, email verification, or credit card requirements.",
  },
  {
    numeral: "03",
    icon: Lock,
    accent: "#2F8F6E",
    tag: "Zero AI training",
    label: "Absolute Privacy",
    title: "Your Files Stay On Your Device",
    body: "We never store, inspect, or train AI models on your images, source code, or passwords. FileDrops sharing links automatically self-destruct upon expiration.",
  },
  {
    numeral: "04",
    icon: Code,
    accent: "#B87A2A",
    tag: "WebP  ·  CSS  ·  Tailwind",
    label: "Developer Ready",
    title: "Production-Grade Exports",
    body: "Export web-ready assets instantly: lossless WebP and AVIF formats, CSS custom variables, Tailwind CSS palettes, SCSS tokens, and unified code diffs.",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Mandatory account creation",
    colormind: "Never — instant 1-click use",
    traditional: "Required email & password",
    colormindPositive: true,
  },
  {
    feature: "File data destination",
    colormind: "Processed locally in browser memory",
    traditional: "Uploaded to remote servers",
    colormindPositive: true,
  },
  {
    feature: "AI model training on your data",
    colormind: "Strictly 0% (zero retention)",
    traditional: "Often scraped or logged",
    colormindPositive: true,
  },
  {
    feature: "Export formats & tokens",
    colormind: "WebP, AVIF, CSS variables, Tailwind",
    traditional: "Restricted or watermarked",
    colormindPositive: true,
  },
];

export default function HomeDiscoveryEngine({ liveToolCount = 10 }) {
   const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

 useEffect(() => {
  if (paused) return;

  const id = window.setInterval(() => {
    setActive(
      (prev) => (prev + 1) % ARCHITECTURE_PILLARS.length
    );
  }, 5200);

  return () => window.clearInterval(id);
}, [paused]);

const current = ARCHITECTURE_PILLARS[active];
  const Icon = current.icon;

  return (
    <section id="architecture" className="relative overflow-hidden bg-[#f6f3ee] px-4 py-16 md:px-6 md:py-24 border-t border-black/[0.04]">
      <div className="relative mx-auto max-w-7xl">
        {/* Section Header */}
        <SectionHeading
          eyebrow="Engineered for Creators & Developers"
          icon={ShieldCheck}
          title="Fast in your browser. {{Private by default.}}"
          
          align="center"
          className="mx-auto container"
        />

        {/* 4 Feature Pillars Grid */}
          <div
          className="reveal  grid grid-cols-1 gap-y-16 mt-12 lg:grid-cols-12 "
          style={{ animationDelay: "360ms" }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* Typographic index */}
          <nav
            aria-label="Feature index"
            className="order-2 lg:order-1 lg:col-span-5 lg:flex lg:flex-col lg:justify-center"
          >
            {ARCHITECTURE_PILLARS.map((feature, i) => {
              const isActive = i === active;
              return (
                <button
                  key={feature.numeral}
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  aria-current={isActive ? "true" : undefined}
                  className={`index-item group block w-full cursor-pointer py-6 text-left sm:py-7 ${
                    isActive ? "is-active" : ""
                  }`}
                  style={{ "--accent": feature.accent }}
                >
                  <span className="flex items-baseline gap-5 pl-1">
                    <span className="idx-num font-mono text-[11px] tracking-[0.22em]">
                      {feature.numeral}
                    </span>
                    <span className="idx-kicker font-mono text-[10px] uppercase tracking-[0.3em]">
                      {feature.label}
                    </span>
                  </span>
                  <span className="idx-title mt-3 block font-serif text-[25px] leading-[1.16] tracking-[-0.01em] sm:text-[29px] lg:text-[32px]">
                    {feature.title}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Instrument panel */}
          <div
            className="order-1 lg:order-2 lg:col-span-7"
            aria-live="polite"
            style={{ "--accent": current.accent }}
          >
            {/* Drafting crosshair */}
            <div className="relative mx-auto h-[300px] w-full max-w-[440px] sm:h-[340px]">
              {/* Horizontal + vertical hairlines (registration marks, not boxes) */}
              <span
                aria-hidden
                className="absolute left-0 right-0 top-1/2 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, color-mix(in srgb, #10151f 12%, transparent) 18%, color-mix(in srgb, #10151f 12%, transparent) 82%, transparent)",
                }}
              />
              <span
                aria-hidden
                className="absolute bottom-0 top-0 left-1/2 w-px"
                style={{
                  background:
                    "linear-gradient(180deg, transparent, color-mix(in srgb, #10151f 12%, transparent) 18%, color-mix(in srgb, #10151f 12%, transparent) 82%, transparent)",
                }}
              />

              {/* Faint accent field at intersection */}
              <span
                aria-hidden
                key={`field-${active}`}
                className="panel-in absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-72 sm:w-72"
                style={{
                  background:
                    "radial-gradient(closest-side, color-mix(in srgb, var(--accent) 12%, transparent), transparent 75%)",
                }}
              />

              {/* Rings */}
              <svg
                viewBox="0 0 300 300"
                className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 sm:h-[340px] sm:w-[340px]"
                aria-hidden
              >
                {/* Static reference rings */}
                <circle
                  cx="150"
                  cy="150"
                  r="138"
                  fill="none"
                  stroke="#10151f"
                  strokeOpacity="0.1"
                  strokeWidth="1"
                />
                <circle
                  cx="150"
                  cy="150"
                  r="96"
                  fill="none"
                  stroke="#10151f"
                  strokeOpacity="0.06"
                  strokeWidth="1"
                />

                {/* Counter-rotating dashed rings */}
                <g className="ring-rot">
                  <circle
                    cx="150"
                    cy="150"
                    r="152"
                    fill="none"
                    strokeWidth="1"
                    strokeDasharray="1 8"
                    strokeLinecap="round"
                    style={{
                      stroke: "var(--accent)",
                      strokeOpacity: "0.45",
                    }}
                  />
                </g>
                <g className="ring-rot-rev">
                  <circle
                    cx="150"
                    cy="150"
                    r="78"
                    fill="none"
                    strokeWidth="1"
                    strokeDasharray="2 10"
                    strokeLinecap="round"
                    style={{
                      stroke: "var(--accent)",
                      strokeOpacity: "0.25",
                    }}
                  />
                </g>

                {/* Self-drawing accent arc, re-keyed per feature */}
                <g transform="rotate(-90 150 150)">
                  <circle
                    key={`arc-${active}`}
                    className="arc-draw"
                    cx="150"
                    cy="150"
                    r="118"
                    fill="none"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeDasharray="742"
                    strokeDashoffset="268"
                    style={{ stroke: "var(--accent)" }}
                  />
                </g>

                {/* Cardinal tick dots */}
                {[0, 90, 180, 270].map((deg) => (
                  <circle
                    key={deg}
                    cx={150 + 138 * Math.cos((deg * Math.PI) / 180)}
                    cy={150 + 138 * Math.sin((deg * Math.PI) / 180)}
                    r="2.4"
                    style={{ fill: "var(--accent)" }}
                  />
                ))}
              </svg>

              {/* Center icon */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <Icon
                  key={`icon-${active}`}
                  className="icon-in h-16 w-16 sm:h-[72px] sm:w-[72px]"
                  style={{ color: current.accent }}
                  strokeWidth={1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </div>

              {/* Mono coordinate captions at crosshair ends */}
              <span className="absolute left-0 top-1/2 -translate-y-1/2 font-mono text-[9px] uppercase tracking-[0.3em] text-[color:color-mix(in_srgb,#10151f_38%,transparent)]">
                {current.numeral}
              </span>
              <span className="absolute right-0 top-1/2 -translate-y-1/2 font-mono text-[9px] uppercase tracking-[0.3em] text-[color:color-mix(in_srgb,#10151f_38%,transparent)]">
                /04
              </span>
            </div>

            {/* Panel copy */}
            <div key={`copy-${active}`} className="mx-auto mt-10 max-w-[520px]">
              <div
                className="panel-in flex flex-wrap items-center gap-x-4 gap-y-2"
                style={{ animationDelay: "80ms" }}
              >
                <span
                  className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: current.accent }}
                >
                  <span
                    className="pulse-dot h-[5px] w-[5px] rounded-full"
                    style={{ backgroundColor: current.accent }}
                  />
                  {current.label}
                </span>
                <span
                  aria-hidden
                  className="hidden h-3 w-px sm:block"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, #10151f 18%, transparent)",
                  }}
                />
                <span className="font-mono text-[11px] tracking-[0.06em] text-[color:color-mix(in_srgb,#10151f_42%,transparent)]">
                  {current.tag}
                </span>
              </div>

              <p
                className="panel-in mt-5 text-[16px] leading-[1.85] text-[color:color-mix(in_srgb,#10151f_62%,transparent)] sm:text-[16.5px]"
                style={{ animationDelay: "180ms" }}
              >
                {current.body}
              </p>
            </div>
          </div>
        </div>
<div
          className="reveal mt-10 flex items-center justify-center gap-6 "
          style={{ animationDelay: "520ms" }}
        >
          <span
            aria-hidden
            className="h-px w-20 bg-gradient-to-r from-transparent to-[color:color-mix(in_srgb,#10151f_22%,transparent)] sm:w-32"
          />
          <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.34em] text-[color:color-mix(in_srgb,#10151f_82%,transparent)]">
            No accounts&nbsp;&nbsp;·&nbsp;&nbsp;No uploads&nbsp;&nbsp;·&nbsp;&nbsp;No
            tracking
          </span>
          <span
            aria-hidden
            className="h-px w-20 bg-gradient-to-l from-transparent to-[color:color-mix(in_srgb,#10151f_22%,transparent)] sm:w-32"
          />
        </div>
        {/* Comparison Showcase */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-6 md:p-8 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">No account. No upload. No training.

</p>
              <h3 className="font-heading text-2xl font-normal text-slate-950 md:text-3xl">
                Why professionals prefer ColorMind
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-primary"
              >
                Launch all {liveToolCount} tools
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/privacy"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Privacy notes
              </Link>
            </div>
          </div>

          <div className="mt-6 divide-y divide-slate-100 overflow-x-auto">
            <div className="grid min-w-[580px] grid-cols-[1.4fr_1.3fr_1.3fr] gap-4 pb-3 font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Capability</span>
              <span className="text-primary">ColorMind.space</span>
              <span>Traditional Web Tools</span>
            </div>

            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.feature}
                className="grid min-w-[580px] grid-cols-[1.4fr_1.3fr_1.3fr] items-center gap-4 py-3.5 text-xs font-medium"
              >
                <span className="font-bold text-slate-900">{row.feature}</span>
                <span className="inline-flex items-center gap-2 font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  {row.colormind}
                </span>
                <span className="text-slate-500">{row.traditional}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
