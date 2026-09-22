"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { Kicker, Numeral, SHELL, SwatchStrip } from "./EditorialPrimitives";
import FaqColumn from "./FaqColumn";
import InkSpecimens from "./InkSpecimens";
import Reveal from "./Reveal";
import ToolIndex from "./ToolIndex";
import { homeFaqs } from "@/data/homeFaqs";
import { TOOL_TESTIMONIALS } from "@/data/toolTestimonials";

/* ------------------------------------------------------------------ *
 * The Second Edition cover (/home-v2).
 *
 * Print grammar, minimal copy: paper stock, mono kickers, hairlines replaced
 * by whitespace, and one runtime control — the reader sets the ink and the
 * whole page re-typesets through CSS variables.
 * ------------------------------------------------------------------ */

const THEMES = [
  {
    id: "sage",
    name: "Sage Press",
    paper: "#F6F3EE",
    ink: "#151310",
    accent: "#5D6A4A",
    bands: ["#E9E4D6", "#C3C9AE", "#8FA07A", "#5D6A4A", "#2C3326"],
  },
  {
    id: "saffron",
    name: "Saffron Dispatch",
    paper: "#F7F0E4",
    ink: "#1A1410",
    accent: "#A04817",
    bands: ["#F3E3C9", "#E5BE86", "#D08A3E", "#B4551E", "#5C2A12"],
  },
  {
    id: "cobalt",
    name: "Cobalt Quarterly",
    paper: "#EFF2F8",
    ink: "#0F1420",
    accent: "#2438A8",
    bands: ["#DCE3F5", "#A9B8E8", "#6E85DA", "#2F4BC7", "#131C46"],
  },
  {
    id: "clay",
    name: "Clay & Rose",
    paper: "#F8EFEA",
    ink: "#1C1310",
    accent: "#9C3D24",
    bands: ["#F1DCD2", "#E0B3A2", "#C67A62", "#A8442A", "#4E1D14"],
  },
  {
    id: "absinthe",
    name: "Absinthe",
    paper: "#F2F3E6",
    ink: "#14160C",
    accent: "#546E13",
    bands: ["#E3E7C6", "#C0CC8A", "#93A63F", "#5E7A18", "#26300B"],
  },
];

const CATEGORY_ORDER = ["Image", "Color", "Security", "Developer", "Design", "Text", "Tools"];

const TOOL_INK = {
  "image-optimizer": { bg: "#1F3A5F", fg: "#EAF1F8" },
  "image-resizer": { bg: "#7A2E2E", fg: "#F7E9E4" },
  "image-converter": { bg: "#6B4A1F", fg: "#F6EBDC" },
  "image-downloader": { bg: "#24564B", fg: "#E6F1EC" },
  "palette-studio": { bg: "#4C3A7A", fg: "#EFEAF8" },
  colorlens: { bg: "#0E5C63", fg: "#E3F1F2" },
  "color-palette": { bg: "#7A3A52", fg: "#F8E9EF" },
  "password-generator": { bg: "#3B4A22", fg: "#EDF2E1" },
  filedrops: { bg: "#2C3E50", fg: "#E9EEF3" },
  "code-diff-checker": { bg: "#1A1A1A", fg: "#EDEAE3" },
};

const FALLBACK_INK = { bg: "#1A1A1A", fg: "#EDEAE3" };

/* Only figures that are true of the shipped code, nothing aspirational. */
const STATS = [
  ["10", "Live tools, all free"],
  ["4", "Disciplines: image, colour, security, code"],
  ["0", "Accounts needed to start"],
  ["3", "Downloads allowed per FileDrop"],
  ["7", "Days, the longest FileDrop expiry"],
  ["256", "Bit key behind the password vault"],
];

const REASONS = [
  {
    index: "01",
    title: "Local by default",
    body:
      "Image and colour work runs in the tab, across a worker pool. Nothing waits in an upload queue for a server to notice it.",
  },
  {
    index: "02",
    title: "No account, no tiers",
    body:
      "Every live tool opens straight away. Signing in is only ever for keeping things: palettes, passwords, comparisons.",
  },
  {
    index: "03",
    title: "One job per page",
    body:
      "Each tool does a single thing well, so there is nothing to configure before the work starts and nothing to clean up after.",
  },
  {
    index: "04",
    title: "Numbers on the label",
    body:
      "Contrast ratios, download limits and expiry windows are measured and printed, rather than implied in the small print.",
  },
];

const QUOTES = TOOL_TESTIMONIALS.tools.slice(0, 3);

const pad = (n) => String(n).padStart(2, "0");

/* WCAG 2.1 relative luminance. */
const channel = (value) => {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex) => {
  const clean = hex.replace("#", "");
  return (
    0.2126 * channel(parseInt(clean.slice(0, 2), 16)) +
    0.7152 * channel(parseInt(clean.slice(2, 4), 16)) +
    0.0722 * channel(parseInt(clean.slice(4, 6), 16))
  );
};

const contrastRatio = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

function SectionHead({ index, title, aside, lede }) {
  return (
    <div className="grid gap-6 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
      <div>
        <div className="flex items-center gap-4">
          <Numeral className="text-[color:var(--v2-accent)]">{index}</Numeral>
          <Kicker>{aside}</Kicker>
        </div>
        <h2 className="mt-6 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
          {title}
        </h2>
      </div>
      {lede ? <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">{lede}</p> : null}
    </div>
  );
}

export default function EditorialCover({ tools = [] }) {
  const [themeIndex, setThemeIndex] = useState(0);
  const [activeSlug, setActiveSlug] = useState(tools[0]?.slug || "");
  const [copied, setCopied] = useState("");
  const [clock, setClock] = useState("");

  const theme = THEMES[themeIndex];

  const ordered = useMemo(() => {
    const rank = (tool) => {
      const index = CATEGORY_ORDER.indexOf(tool.category);
      return index === -1 ? CATEGORY_ORDER.length : index;
    };
    return [...tools].filter((tool) => tool.href).sort((a, b) => rank(a) - rank(b));
  }, [tools]);

  const active = ordered.find((tool) => tool.slug === activeSlug) || ordered[0];
  const plateInk = (active && TOOL_INK[active.slug]) || FALLBACK_INK;

  const copyBand = useCallback(async (hex) => {
    const ok = await copyText(hex, `${hex} copied`);
    if (!ok) return;
    setCopied(hex);
    window.setTimeout(() => setCopied((current) => (current === hex ? "" : current)), 1600);
  }, []);

  /* Local time in the nameplate — set after mount so SSR output matches. */
  useEffect(() => {
    const tick = () => {
      try {
        setClock(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date()));
      } catch {
        setClock("");
      }
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  const rootStyle = {
    "--v2-paper": theme.paper,
    "--v2-ink": theme.ink,
    "--v2-accent": theme.accent,
    backgroundColor: theme.paper,
    color: theme.ink,
  };

  return (
    <div className="v2-root homepage-borderless relative isolate overflow-x-clip" style={rootStyle}>
      <style>{CSS}</style>
      <span className="v2-grain" aria-hidden="true" />

      {/* ------------------------------------------------ nameplate + cover */}
      <section className="relative z-[1] pt-[76px]">
        <div className={SHELL}>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-8">
            <Kicker tone="ink">ColorMind.space</Kicker>
            <span className="hidden items-center gap-3 sm:flex">
              <SwatchStrip colors={theme.bands} />
              <Kicker>The Browser Edition · No. 03</Kicker>
            </span>
            <div className="flex items-center gap-5">
              <Kicker className="tabular-nums">{clock || "--:--"}</Kicker>
              <div className="flex items-center gap-2" role="group" aria-label="Set the ink">
                {THEMES.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setThemeIndex(index)}
                    aria-pressed={themeIndex === index}
                    title={item.name}
                    className="v2-ink-dot"
                    style={{
                      backgroundColor: item.accent,
                      outlineColor: themeIndex === index ? theme.ink : "transparent",
                    }}
                  >
                    <span className="sr-only">{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-14 pt-24 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.5fr)] lg:items-end lg:gap-20 lg:pt-28">
            <div>
              <Kicker tone="sage">Free utilities · no account · nothing to install</Kicker>
              <h1 className="mt-7 font-heading text-[clamp(2.9rem,8.2vw,6.6rem)] font-normal leading-[0.92] tracking-[-0.035em] text-[color:var(--v2-ink)]">
                Ten tools.
                <br />
                No account.
                <br />
                <em className="font-normal italic text-[color:var(--v2-accent)]">No noise.</em>
              </h1>
              <p className="v2-muted mt-9 max-w-[48ch] text-[16.5px] leading-[1.9]">
                Image, colour, password and code utilities that run in the tab you already have open.
              </p>
              <div className="mt-11 flex flex-wrap items-center gap-4">
                <Link href="/tools/image-optimizer" className="v2-btn">
                  Open the Image Optimizer
                </Link>
                <Link href="#index" className="v2-btn v2-btn-ghost">
                  Read the index
                </Link>
              </div>
            </div>

            <div className="v2-bars" aria-hidden="true">
              {theme.bands.map((band, index) => (
                <span
                  key={`${theme.id}-${band}`}
                  className="v2-bar"
                  style={{ backgroundColor: band, animationDelay: `${index * 90}ms` }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ marquee */}
      <div className="v2-marquee" aria-hidden="true">
        <div className="v2-marquee-track">
          {[0, 1].map((pass) => (
            <div className="v2-marquee-group" key={pass}>
              {ordered.map((tool) => (
                <span className="v2-marquee-item" key={`${pass}-${tool.slug}`}>
                  {tool.name}
                  <i>✳</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------ by the numbers */}
      <section className="v2-section relative z-[1]">
        <div className={SHELL}>
          <SectionHead
            index="01"
            title="By the numbers"
            aside="What the tools are, counted"
            lede="No growth graph, no vanity metric — just the shape of the toolbox as it ships today."
          />
          <Reveal>
            <dl className="grid grid-cols-2 gap-x-10 gap-y-14 sm:grid-cols-3 lg:grid-cols-6">
              {STATS.map(([value, label]) => (
                <div key={label}>
                  <dt className="font-heading text-[clamp(2.5rem,4.6vw,3.5rem)] leading-none text-[color:var(--v2-ink)]">
                    {value}
                  </dt>
                  <dd className="v2-muted mt-4 font-highlight text-[10.5px] uppercase leading-5 tracking-[0.18em]">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ why colormind */}
      <section className="v2-section relative z-[1]">
        <div className={SHELL}>
          <SectionHead
            index="02"
            title="Why ColorMind.space"
            aside="Four reasons the desk looks like this"
            lede="The toolbox is shaped by four decisions — and each one shows up in how the tools behave rather than in what they promise."
          />
          <div className="grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
            {REASONS.map((reason, index) => (
              <Reveal key={reason.index} delay={index * 70}>
                <article>
                  <Numeral className="text-[color:var(--v2-accent)]">{reason.index}</Numeral>
                  <h3 className="mt-5 font-heading text-[clamp(1.4rem,2.4vw,1.85rem)] font-normal leading-[1.1] tracking-[-0.02em] text-[color:var(--v2-ink)]">
                    {reason.title}
                  </h3>
                  <p className="v2-muted mt-4 text-[14.5px] leading-[1.9]">{reason.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ the index */}
      <section id="index" className="v2-section relative z-[1] scroll-mt-28">
        <div className={SHELL}>
          <SectionHead
            index="03"
            title="The Index"
            aside="Hover a line to set the plate"
            lede="Ten tools, grouped by discipline. The plate follows whatever your pointer or keyboard lands on."
          />
          <ToolIndex tools={ordered} active={active} onActivate={setActiveSlug} plateInk={plateInk} />
        </div>
      </section>

      {/* ------------------------------------------------ set the ink */}
      <section className="v2-section relative z-[1]">
        <div className={SHELL}>
          <SectionHead
            index="04"
            title="Set the ink"
            aside="Live WCAG ratio, computed in your browser"
            lede="Every pair below is measured as you read it. Press one and this page re-typesets itself in that ink."
          />
          <InkSpecimens
            themes={THEMES}
            themeIndex={themeIndex}
            activeTheme={theme}
            contrastRatio={contrastRatio}
            onSelectTheme={setThemeIndex}
            copied={copied}
            onCopyBand={copyBand}
          />
        </div>
      </section>

      {/* ------------------------------------------------ testimonials */}
      <section className="v2-section relative z-[1]">
        <div className={SHELL}>
          <SectionHead
            index="05"
            title="Notes from the desk"
            aside="What people say after a few weeks"
            lede="Short notes from the people who use these tools on real work — reproduced as written."
          />
          <div className="grid gap-x-14 gap-y-16 lg:grid-cols-[1.35fr_1fr_1fr]">
            {QUOTES.map((quote, index) => (
              <Reveal key={quote.name} delay={index * 80}>
                <figure className="flex h-full flex-col">
                  <span aria-hidden="true" className="v2-quote-mark">
                    &ldquo;
                  </span>
                  <blockquote
                    className={`mt-6 font-heading leading-[1.25] tracking-[-0.015em] text-[color:var(--v2-ink)] ${
                      index === 0 ? "text-[clamp(1.5rem,2.9vw,2.1rem)]" : "text-[clamp(1.2rem,2vw,1.5rem)]"
                    }`}
                  >
                    {quote.quote}
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4 pt-2">
                    <span className="v2-monogram" aria-hidden="true">
                      {quote.initials}
                    </span>
                    <span>
                      <span className="block font-heading text-[1.05rem] leading-tight text-[color:var(--v2-ink)]">
                        {quote.name}
                      </span>
                      <span className="v2-muted mt-1 block font-highlight text-[10px] uppercase tracking-[0.2em]">
                        {quote.role}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ questions */}
      <section className="v2-section relative z-[1]">
        <div className={`${SHELL} grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20`}>
          <div className="lg:sticky lg:top-[110px] lg:self-start">
            <div className="flex items-center gap-4">
              <Numeral className="text-[color:var(--v2-accent)]">06</Numeral>
              <Kicker>The short answers</Kicker>
            </div>
            <h2 className="mt-6 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
              Questions
            </h2>
            <p className="v2-muted mt-6 max-w-[38ch] text-[15px] leading-[1.9]">
              Still curious after these? The contact page reaches a person, not a ticket queue.
            </p>
          </div>
          <FaqColumn faqs={homeFaqs} />
        </div>
      </section>

      {/* ------------------------------------------------ colophon */}
      <section className="v2-section relative z-[1] pb-16">
        <div className={SHELL}>
          <p className="max-w-[20ch] font-heading text-[clamp(2.2rem,6.4vw,4.6rem)] leading-[0.98] tracking-[-0.03em] text-[color:var(--v2-ink)]">
            Built in the browser, <em className="italic text-[color:var(--v2-accent)]">for</em> the browser.
          </p>
          <div className="mt-14 flex flex-wrap gap-x-8 gap-y-4">
            <Link href="/" className="v2-foot-link">
              The original front page
            </Link>
            <Link href="/tools" className="v2-foot-link">
              All {ordered.length} tools
            </Link>
            <Link href="/tools/palette-studio" className="v2-foot-link">
              Palette Studio
            </Link>
            <Link href="/blog" className="v2-foot-link">
              Blog
            </Link>
            <Link href="/pro-tips" className="v2-foot-link">
              Pro tips
            </Link>
            <Link href="/contact" className="v2-foot-link">
              Contact
            </Link>
          </div>
          <p className="v2-muted mt-10 text-[12px] tracking-[0.02em]">
            No account required · no ads · files dropped into FileDrops expire on their own.
          </p>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Only what Tailwind can't express: inkable surfaces, the marquee,
 * print grain, the plate and prose. Shared with the child sections above,
 * which live in the same client tree.
 * ------------------------------------------------------------------ */

const CSS = `
.v2-root {
  font-family: var(--font-body);
  transition: background-color 640ms ease, color 640ms ease;
}
.v2-grain {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.4;
  background-image: radial-gradient(color-mix(in srgb, var(--v2-ink) 16%, transparent) 0.5px, transparent 0.5px);
  background-size: 4px 4px;
}
.v2-section {
  padding-block: clamp(4.5rem, 9vw, 8rem);
}
.v2-muted {
  color: color-mix(in srgb, var(--v2-ink) 64%, transparent);
}

.v2-ink-dot {
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  outline: 1.5px solid transparent;
  outline-offset: 3px;
  transition: transform 200ms ease, outline-color 200ms ease;
}
.v2-ink-dot:hover {
  transform: translateY(-1px) scale(1.12);
}

.v2-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 3rem;
  padding-inline: 1.5rem;
  border-radius: 999px;
  background: var(--v2-ink);
  color: var(--v2-paper);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  transition: background-color 300ms ease, color 300ms ease, transform 250ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-btn:hover {
  background: var(--v2-accent);
  transform: translateY(-2px);
}
.v2-btn-ghost {
  height: auto;
  padding: 0.35rem 0;
  background: transparent;
  border-radius: 0;
  color: var(--v2-ink);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 8px;
  text-decoration-color: color-mix(in srgb, var(--v2-ink) 35%, transparent);
}
.v2-btn-ghost:hover {
  background: transparent;
  color: var(--v2-accent);
  transform: none;
  text-decoration-color: currentColor;
}

.v2-bars {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: clamp(4px, 0.6vw, 8px);
  height: clamp(120px, 20vw, 240px);
  align-self: end;
}
.v2-bar {
  border-radius: 2px;
  transform-origin: bottom;
  animation: v2-rise 900ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.v2-marquee {
  position: relative;
  z-index: 1;
  overflow: hidden;
  margin-block: clamp(2.5rem, 6vw, 4.5rem);
  padding-block: 0.85rem;
  transform: rotate(-1.15deg) scaleX(1.04);
}
.v2-marquee-track {
  display: flex;
  width: max-content;
  animation: v2-marquee 34s linear infinite;
}
.v2-marquee-group {
  display: flex;
  align-items: center;
}
.v2-marquee-item {
  display: inline-flex;
  align-items: center;
  gap: 1.5rem;
  padding-inline: 1.5rem;
  font-family: var(--font-heading);
  font-size: clamp(1.15rem, 2.4vw, 2rem);
  white-space: nowrap;
  color: color-mix(in srgb, var(--v2-ink) 88%, transparent);
}
.v2-marquee-item i {
  font-style: normal;
  font-size: 0.7em;
  color: var(--v2-accent);
}

.v2-row {
  display: grid;
  grid-template-columns: 2.25rem minmax(0, 1fr) auto 1.1rem;
  align-items: baseline;
  gap: 0.85rem;
  padding-block: clamp(0.95rem, 1.9vw, 1.4rem);
  color: var(--v2-ink);
  transition: color 220ms ease, padding-inline 320ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-row-name {
  font-family: var(--font-heading);
  font-size: clamp(1.2rem, 2.2vw, 1.8rem);
  line-height: 1.15;
  letter-spacing: -0.012em;
}
.v2-row-cat {
  color: color-mix(in srgb, var(--v2-ink) 55%, transparent);
}
.v2-row-arrow {
  font-size: 0.95rem;
  color: var(--v2-accent);
  opacity: 0;
  transform: translate3d(-6px, 4px, 0);
  transition: opacity 220ms ease, transform 220ms ease;
}
.v2-row:hover,
.v2-row:focus-visible,
.v2-row.is-active {
  padding-inline: 0.7rem 0;
  color: var(--v2-accent);
}
.v2-row:hover .v2-row-name,
.v2-row:focus-visible .v2-row-name,
.v2-row.is-active .v2-row-name {
  font-style: italic;
}
.v2-row:hover .v2-row-arrow,
.v2-row:focus-visible .v2-row-arrow,
.v2-row.is-active .v2-row-arrow {
  opacity: 1;
  transform: none;
}
.v2-row:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 4px;
}

.v2-plate {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 22rem;
  padding: clamp(1.75rem, 3.4vw, 2.75rem);
  border-radius: 4px;
  transition: background-color 420ms ease, color 420ms ease;
}
.v2-plate-num {
  position: absolute;
  top: -0.35em;
  right: -0.04em;
  font-family: var(--font-heading);
  font-size: clamp(8rem, 17vw, 13rem);
  line-height: 1;
  opacity: 0.14;
}
.v2-plate-kicker {
  color: inherit;
  opacity: 0.75;
}
.v2-plate-name {
  margin: auto 0 0;
  font-family: var(--font-heading);
  font-size: clamp(1.7rem, 3vw, 2.5rem);
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.02em;
}
.v2-plate-summary {
  margin: 0.9rem 0 0;
  max-width: 32ch;
  font-size: 0.9375rem;
  line-height: 1.7;
  opacity: 0.88;
}
.v2-plate-link {
  align-self: flex-start;
  margin-top: 1.5rem;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 7px;
  text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
  transition: opacity 200ms ease, text-decoration-color 200ms ease;
}
.v2-plate-link:hover {
  opacity: 0.85;
  text-decoration-color: currentColor;
}

.v2-specimen {
  display: block;
  padding: 1.4rem;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
  transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms ease;
}
.v2-specimen:hover {
  transform: translateY(-4px);
}
.v2-specimen-bar {
  width: 2.5rem;
  transition: width 320ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-specimen.is-set {
  transform: translateY(-6px);
  box-shadow: 0 26px 50px -32px rgba(0, 0, 0, 0.5);
}
.v2-specimen.is-set .v2-specimen-bar {
  width: 5rem;
}
.v2-specimen:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 4px;
}

.v2-bands {
  display: flex;
  height: clamp(200px, 38vh, 380px);
}
.v2-band {
  position: relative;
  flex: 1 1 0;
  border: 0;
  padding: 0;
  cursor: pointer;
  transition: flex-grow 600ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-band:hover {
  flex-grow: 1.7;
}
.v2-band:focus-visible {
  outline: 2px solid var(--v2-ink);
  outline-offset: -4px;
}
.v2-band-hex {
  position: absolute;
  left: 0.75rem;
  bottom: 0.75rem;
  font-family: var(--font-highlight);
  font-size: 0.625rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 70%, transparent);
  mix-blend-mode: luminosity;
}
.v2-band:hover .v2-band-hex,
.v2-band:focus-visible .v2-band-hex {
  color: var(--v2-ink);
  mix-blend-mode: normal;
}

.v2-quote-mark {
  font-family: var(--font-heading);
  font-size: clamp(3.5rem, 6vw, 5rem);
  line-height: 0.6;
  color: var(--v2-accent);
  opacity: 0.32;
}
.v2-monogram {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  background: var(--v2-accent);
  color: var(--v2-paper);
  font-family: var(--font-heading);
  font-size: 1.05rem;
  transition: background-color 640ms ease, color 640ms ease;
}

.v2-faq summary {
  cursor: pointer;
  list-style: none;
}
.v2-faq summary::-webkit-details-marker {
  display: none;
}
.v2-faq-summary {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1.5rem;
  padding-block: clamp(1.1rem, 2vw, 1.6rem);
}
.v2-faq-question {
  font-family: var(--font-heading);
  font-size: clamp(1.25rem, 2.2vw, 1.6rem);
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: var(--v2-ink);
  transition: color 200ms ease;
}
.v2-faq-marker {
  position: relative;
  flex: none;
  width: 1rem;
  height: 1rem;
  margin-top: 0.35rem;
}
.v2-faq-marker::before,
.v2-faq-marker::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  top: 50%;
  height: 1px;
  background: var(--v2-accent);
  transition: transform 260ms ease, opacity 260ms ease;
}
.v2-faq-marker::after {
  transform: rotate(90deg);
}
.v2-faq[open] .v2-faq-marker::after {
  transform: rotate(0deg);
  opacity: 0;
}
.v2-faq[open] .v2-faq-question,
.v2-faq summary:hover .v2-faq-question {
  color: var(--v2-accent);
}
.v2-faq-answer {
  margin: 0 0 0.5rem;
  padding-right: 3rem;
  max-width: 62ch;
  color: color-mix(in srgb, var(--v2-ink) 66%, transparent);
  font-size: 15px;
  line-height: 1.9;
}
.v2-faq summary:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 4px;
}

.v2-foot-link {
  font-family: var(--font-highlight);
  font-size: 0.6875rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 78%, transparent);
  transition: color 200ms ease;
}
.v2-foot-link:hover {
  color: var(--v2-accent);
}

@keyframes v2-marquee {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes v2-rise {
  from { transform: scaleY(0.08); opacity: 0; }
  to { transform: scaleY(1); opacity: 1; }
}

@media (max-width: 640px) {
  .v2-marquee {
    transform: rotate(-1.6deg) scaleX(1.06);
  }
  .v2-faq-answer {
    padding-right: 1rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .v2-marquee-track,
  .v2-bar {
    animation: none;
  }
  .v2-band,
  .v2-btn,
  .v2-row,
  .v2-ink-dot,
  .v2-specimen {
    transition: none;
  }
}
`;
