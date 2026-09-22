"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { DoubleRule, Kicker, Numeral, Rule, SHELL, SwatchStrip } from "./EditorialPrimitives";
import Reveal from "./Reveal";

/* ------------------------------------------------------------------ *
 * Third edition of the /home-v2 cover.
 *
 * Same editorial DNA as the second edition (paper stock, hairline rules,
 * mono kickers, PP Editorial New) but the copy has been cut to a minimum and
 * the page itself became the artefact: the reader sets the ink.
 *
 * One control, two surfaces: the swatch row in the nameplate and the ink
 * specimen cards both drive `theme`, which re-tints every surface, rule and
 * button on the page through CSS variables.
 * ------------------------------------------------------------------ */

const THEMES = [
  {
    id: "sage",
    name: "Sage Press",
    note: "The house pair",
    paper: "#F6F3EE",
    ink: "#151310",
    accent: "#5D6A4A",
    bands: ["#E9E4D6", "#C3C9AE", "#8FA07A", "#5D6A4A", "#2C3326"],
  },
  {
    id: "saffron",
    name: "Saffron Dispatch",
    note: "Warm newsprint",
    paper: "#F7F0E4",
    ink: "#1A1410",
    accent: "#A04817",
    bands: ["#F3E3C9", "#E5BE86", "#D08A3E", "#B4551E", "#5C2A12"],
  },
  {
    id: "cobalt",
    name: "Cobalt Quarterly",
    note: "Cool technical",
    paper: "#EFF2F8",
    ink: "#0F1420",
    accent: "#2438A8",
    bands: ["#DCE3F5", "#A9B8E8", "#6E85DA", "#2F4BC7", "#131C46"],
  },
  {
    id: "clay",
    name: "Clay & Rose",
    note: "Studio terracotta",
    paper: "#F8EFEA",
    ink: "#1C1310",
    accent: "#9C3D24",
    bands: ["#F1DCD2", "#E0B3A2", "#C67A62", "#A8442A", "#4E1D14"],
  },
  {
    id: "absinthe",
    name: "Absinthe",
    note: "Loud on purpose",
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

const pad = (n) => String(n).padStart(2, "0");

/* WCAG 2.1 relative luminance — same maths as the toolbox ships. */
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
  const activeInk = (active && TOOL_INK[active.slug]) || FALLBACK_INK;
  const activeIndex = Math.max(0, ordered.findIndex((tool) => tool.slug === active?.slug));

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
    <div className="v2-root homepage-borderless relative isolate overflow-x-clip pb-4" style={rootStyle}>
      <style>{CSS}</style>
      <span className="v2-grain" aria-hidden="true" />

      {/* ------------------------------------------------ nameplate + cover */}
      <section className="relative z-[1] pt-[76px]">
        <div className={SHELL}>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-7">
            <Kicker tone="ink">ColorMind.space</Kicker>
            <span className="hidden items-center gap-3 sm:flex">
              <SwatchStrip colors={theme.bands} />
              <Kicker>The Browser Edition · No. 03</Kicker>
            </span>
            <div className="flex items-center gap-4">
              <Kicker className="tabular-nums">{clock || "--:--"}</Kicker>
              <div className="flex items-center gap-1.5" role="group" aria-label="Set the ink">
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

          <DoubleRule className="mt-5" />

          <div className="grid gap-10 pt-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.5fr)] lg:items-end lg:gap-16 lg:pt-14">
            <div>
              <Kicker tone="sage">Free utilities · no account · nothing to install</Kicker>
              <h1 className="mt-6 font-heading text-[clamp(2.9rem,8.2vw,6.6rem)] font-normal leading-[0.92] tracking-[-0.035em] text-[color:var(--v2-ink)]">
                Ten tools.
                <br />
                No account.
                <br />
                <em className="font-normal italic text-[color:var(--v2-accent)]">No noise.</em>
              </h1>
              <p className="v2-muted mt-8 max-w-[46ch] text-[16.5px] leading-[1.8]">
                Image, colour, password and code utilities that run in the tab you already have open.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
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

          <Reveal className="mt-12">
            <Rule />
            <dl className="grid grid-cols-2 gap-y-5 py-6 lg:grid-cols-4">
              {[
                [`${ordered.length}`, "live tools, all free"],
                ["0", "accounts required"],
                ["0 KB", "uploaded for image work"],
                ["1", "browser tab, no installs"],
              ].map(([value, label], index) => (
                <div key={label} className={index > 0 ? "lg:border-l lg:border-[#151310]/12 lg:pl-7" : ""}>
                  <dt className="font-heading text-[2.4rem] leading-none text-[color:var(--v2-ink)]">{value}</dt>
                  <dd className="v2-muted mt-2 max-w-[22ch] font-highlight text-[11px] uppercase leading-5 tracking-[0.16em]">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
            <Rule />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ marquee rule */}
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

      {/* ------------------------------------------------ the index */}
      <section id="index" className="relative z-[1] scroll-mt-28">
        <div className={SHELL}>
          <Rule tone="strong" />
          <div className="flex flex-wrap items-baseline justify-between gap-3 pt-5">
            <div className="flex items-center gap-4">
              <Numeral className="text-[color:var(--v2-accent)]">01</Numeral>
              <span aria-hidden="true" className="v2-rule-strong h-px w-8" />
              <h2 className="font-heading text-[clamp(1.9rem,4.4vw,3.2rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[color:var(--v2-ink)]">
                The Index
              </h2>
            </div>
            <Kicker>Hover a line to set the plate</Kicker>
          </div>

          <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
            <ol className="m-0 list-none p-0">
              {ordered.map((tool, index) => {
                const isActive = tool.slug === active?.slug;
                return (
                  <li key={tool.slug}>
                    <Link
                      href={tool.href}
                      onMouseEnter={() => setActiveSlug(tool.slug)}
                      onFocus={() => setActiveSlug(tool.slug)}
                      className={`v2-row${isActive ? " is-active" : ""}`}
                    >
                      <Numeral className={isActive ? "text-[color:var(--v2-accent)]" : "text-[#6b6459]"}>
                        {pad(index + 1)}
                      </Numeral>
                      <span className="v2-row-name">{tool.name}</span>
                      <Numeral className="hidden text-[#6b6459] sm:block">{tool.category}</Numeral>
                      <span aria-hidden="true" className="v2-row-arrow">
                        ↗
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>

            {active ? (
              <Reveal className="lg:sticky lg:top-[108px] lg:self-start">
                <article
                  className="v2-plate"
                  style={{ backgroundColor: activeInk.bg, color: activeInk.fg }}
                  aria-live="polite"
                >
                  <span className="v2-plate-num" aria-hidden="true">
                    {pad(activeIndex + 1)}
                  </span>
                  <Numeral className="v2-plate-kicker">{active.category}</Numeral>
                  <h3 className="v2-plate-name">{active.name}</h3>
                  <p className="v2-plate-summary">{active.summary}</p>
                  <Link href={active.href} className="v2-plate-link">
                    Open tool <span aria-hidden="true">↗</span>
                  </Link>
                </article>
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ set the ink */}
      <section className="relative z-[1]">
        <div className={SHELL}>
          <Rule tone="strong" />
          <div className="flex flex-wrap items-baseline justify-between gap-3 pt-5">
            <div className="flex items-center gap-4">
              <Numeral className="text-[color:var(--v2-accent)]">02</Numeral>
              <span aria-hidden="true" className="v2-rule-strong h-px w-8" />
              <h2 className="font-heading text-[clamp(1.9rem,4.4vw,3.2rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[color:var(--v2-ink)]">
                Set the ink
              </h2>
            </div>
            <Kicker>Live WCAG ratio, computed here in your browser</Kicker>
          </div>

          <p className="v2-muted mt-6 max-w-[54ch] text-[15px] leading-[1.8]">
            Every pair below is measured as you read it. Press one and this page re-typesets itself in that ink.
          </p>

          <div className="grid gap-3 pb-12 pt-8 sm:grid-cols-2 lg:grid-cols-5">
            {THEMES.map((item, index) => {
              const bodyRatio = contrastRatio(item.ink, item.paper);
              const accentRatio = contrastRatio(item.accent, item.paper);
              const grade = accentRatio >= 7 ? "AAA" : accentRatio >= 4.5 ? "AA" : "AA Large";
              const isActive = index === themeIndex;
              return (
                <button
                  key={`specimen-${item.id}`}
                  type="button"
                  onClick={() => setThemeIndex(index)}
                  aria-pressed={isActive}
                  className="v2-specimen"
                  style={{
                    backgroundColor: item.paper,
                    color: item.ink,
                    boxShadow: isActive ? `inset 0 0 0 2px ${item.accent}` : "inset 0 0 0 1px rgba(0,0,0,0.08)",
                  }}
                >
                  <span className="flex items-baseline gap-2">
                    <span className="font-heading text-[3.4rem] leading-none">Aa</span>
                    <span className="font-heading text-[3.4rem] italic leading-none" style={{ color: item.accent }}>
                      Aa
                    </span>
                  </span>
                  <span className="mt-4 block font-highlight text-[10px] uppercase leading-4 tracking-[0.22em] opacity-70">
                    {item.name}
                  </span>
                  <span className="mt-1 block font-highlight text-[10px] uppercase tracking-[0.18em] opacity-55">
                    accent {accentRatio.toFixed(2)}:1 · {grade}
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-4 block h-[3px] w-10 rounded-full"
                    style={{ backgroundColor: item.accent }}
                  />
                  <span className="mt-3 block font-highlight text-[9.5px] uppercase leading-4 tracking-[0.16em] opacity-45">
                    paper {item.paper} · ink {item.ink}
                  </span>
                  <span className="sr-only">
                    {item.note}. Paper {item.paper}, ink {item.ink}: body text {bodyRatio.toFixed(1)} to 1, accent{" "}
                    {accentRatio.toFixed(2)} to 1.
                  </span>
                </button>
              );
            })}
          </div>

          <Rule />
          <div className="flex flex-wrap items-center justify-between gap-3 py-5">
            <Kicker>
              {theme.name} is set · ink {contrastRatio(theme.ink, theme.paper).toFixed(1)}:1 · accent{" "}
              {contrastRatio(theme.accent, theme.paper).toFixed(2)}:1 on {theme.paper}
            </Kicker>
            <Kicker>Click any band to copy its hex</Kicker>
          </div>
        </div>

        <div className="v2-bands" role="group" aria-label="Copy a colour band">
          {theme.bands.map((band) => (
            <button
              key={`band-${theme.id}-${band}`}
              type="button"
              className="v2-band"
              style={{ backgroundColor: band }}
              onClick={() => copyBand(band)}
              aria-label={`Copy ${band}`}
            >
              <span className="v2-band-hex">{copied === band ? "Copied" : band}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ colophon */}
      <section className="relative z-[1] pt-14">
        <div className={SHELL}>
          <Rule tone="strong" />
          <p className="mt-8 max-w-[20ch] font-heading text-[clamp(2.2rem,6.4vw,4.6rem)] leading-[0.98] tracking-[-0.03em] text-[color:var(--v2-ink)]">
            Built in the browser, <em className="italic text-[color:var(--v2-accent)]">for</em> the browser.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t pt-5 v2-hairline">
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
          <p className="v2-muted mt-5 pb-10 text-[12px] tracking-[0.02em]">
            No account required · no ads · files dropped into FileDrops expire on their own.
          </p>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Only the pieces Tailwind can't express: inkable surfaces, the marquee,
 * print-grain and the flex-grow band transition.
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
  opacity: 0.45;
  background-image: radial-gradient(color-mix(in srgb, var(--v2-ink) 18%, transparent) 0.5px, transparent 0.5px);
  background-size: 4px 4px;
}
.v2-muted {
  color: color-mix(in srgb, var(--v2-ink) 64%, transparent);
}
.v2-rule-strong {
  background: color-mix(in srgb, var(--v2-ink) 34%, transparent);
}
.v2-hairline {
  border-color: color-mix(in srgb, var(--v2-ink) 16%, transparent);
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
  background: transparent;
  color: var(--v2-ink);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--v2-ink) 28%, transparent);
}
.v2-btn-ghost:hover {
  background: color-mix(in srgb, var(--v2-ink) 6%, transparent);
  color: var(--v2-ink);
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
  margin-block: clamp(1.5rem, 4vw, 2.5rem);
  padding-block: 0.75rem;
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 20%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 20%, transparent);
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
  gap: 0.75rem;
  padding-block: clamp(0.65rem, 1.3vw, 0.95rem);
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent);
  color: var(--v2-ink);
  transition: color 220ms ease, padding-inline 320ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-row-name {
  font-family: var(--font-heading);
  font-size: clamp(1.2rem, 2.2vw, 1.8rem);
  line-height: 1.15;
  letter-spacing: -0.012em;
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
  padding-inline: 0.6rem 0;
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
  outline-offset: 2px;
}

.v2-plate {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 21rem;
  padding: clamp(1.5rem, 3vw, 2.4rem);
  border-radius: 3px;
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
  margin: 0.75rem 0 0;
  max-width: 32ch;
  font-size: 0.9375rem;
  line-height: 1.65;
  opacity: 0.88;
}
.v2-plate-link {
  align-self: flex-start;
  margin-top: 1.25rem;
  padding-bottom: 2px;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border-bottom: 1px solid currentColor;
}
.v2-plate-link:hover {
  opacity: 0.75;
}

.v2-specimen {
  display: block;
  padding: 1.25rem;
  border: 0;
  border-radius: 3px;
  cursor: pointer;
  text-align: left;
  transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 220ms ease;
}
.v2-specimen:hover {
  transform: translateY(-4px);
}
.v2-specimen:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 3px;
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
  left: 0.7rem;
  bottom: 0.7rem;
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
