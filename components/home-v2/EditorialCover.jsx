"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { Kicker, Numeral, SHELL } from "./EditorialPrimitives";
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
 * whole page re-typesets through CSS variables. The cover itself carries the
 * motion: a masked headline reveal, a drawn swash, a cycling word, a turning
 * stamp and two ink washes that follow the pointer. The cover leads with the
 * three flagship tools rather than colour swatches — set as a full-width
 * billboard of huge type that floods with ink on hover — and the tips index
 * near the foot swaps discipline without leaving the page.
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

/* The three tools the desk leads with, in order. Copy stays close to what the
   tool records say the tools actually do. */
const FLAGSHIP_META = [
  {
    slug: "image-optimizer",
    label: "Image Optimizer",
    tag: "Start here · Image",
    role: "Compress, resize or convert an image without uploading it.",
  },
  {
    slug: "filedrops",
    label: "FileDrops",
    tag: "File sharing",
    role: "Send a file as a link that expires on its own.",
  },
  {
    slug: "password-generator",
    label: "Password Generator",
    tag: "Vault",
    role: "Generate strong passwords and keep them in the Vault.",
  },
];

/* Only figures that are true of the shipped code, nothing aspirational. */
const STATS = [
  ["10", "Live tools, all free"],
  ["4", "Disciplines: image, colour, security, code"],
  ["0", "Accounts needed to start"],
  ["256", "Bit key behind the password vault"],
];

/* Last line of the masthead cycles through these after "No". */
const ROTATING = ["noise.", "uploads.", "sign-ups.", "queues."];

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

export default function EditorialCover({ tools = [], tipCategories = [] }) {
  const [themeIndex, setThemeIndex] = useState(0);
  const [tipSlug, setTipSlug] = useState(tipCategories[0]?.slug || "");
  const [activeSlug, setActiveSlug] = useState(tools[0]?.slug || "");
  const [copied, setCopied] = useState("");
  const [clock, setClock] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [rotSlug, setRotSlug] = useState(tipCategories[0]?.slug || "");
  const [rotIndex, setRotIndex] = useState(0);
  const heroRef = useRef(null);
  const rotPaused = useRef(false);

  const theme = THEMES[themeIndex];

  const ordered = useMemo(() => {
    const rank = (tool) => {
      const index = CATEGORY_ORDER.indexOf(tool.category);
      return index === -1 ? CATEGORY_ORDER.length : index;
    };
    return [...tools].filter((tool) => tool.href).sort((a, b) => rank(a) - rank(b));
  }, [tools]);

  /* Flagships borrow name, href and preview image from the tool records. */
  const flagships = useMemo(
    () =>
      FLAGSHIP_META.map((meta) => {
        const tool = tools.find((item) => item.slug === meta.slug);
        if (!tool?.href) return null;
        return { ...meta, href: tool.href };
      }).filter(Boolean),
    [tools],
  );

  const activeTip = tipCategories.find((category) => category.slug === tipSlug) || tipCategories[0];

  /* The hero panel rotates through the tips of whichever discipline is picked,
     pausing whenever the pointer or focus is inside it. */
  const rotCategory = tipCategories.find((category) => category.slug === rotSlug) || tipCategories[0];
  const rotTips = rotCategory?.tips || [];
  const rotTip = rotTips.length ? rotTips[rotIndex % rotTips.length] : null;
  const tipCount = useMemo(
    () => tipCategories.reduce((total, category) => total + (category.count || 0), 0),
    [tipCategories],
  );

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

  /* The masthead's last line cycles. Skipped entirely under reduced motion. */
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    const id = window.setInterval(() => setWordIndex((index) => (index + 1) % ROTATING.length), 2900);
    return () => window.clearInterval(id);
  }, []);

  /* Hero tip rotation. No interval under reduced motion. */
  useEffect(() => {
    if (rotTips.length < 2) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    const id = window.setInterval(() => {
      if (rotPaused.current) return;
      setRotIndex((index) => (index + 1) % rotTips.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [rotTips.length, rotSlug]);

  /* Two ink washes drift with the pointer. One CSS variable pair per move,
     eased by a CSS transition; no listener at all on touch or reduced motion. */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const coarse = window.matchMedia?.("(pointer: coarse)")?.matches;
    if (reduce || coarse) return undefined;

    const setPull = (x, y) => {
      hero.style.setProperty("--v2-px", x.toFixed(3));
      hero.style.setProperty("--v2-py", y.toFixed(3));
    };
    const onMove = (event) => {
      const rect = hero.getBoundingClientRect();
      setPull((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5);
    };
    const onLeave = () => setPull(0, 0);

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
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
      <section ref={heroRef} className="v2-hero relative z-[1] pt-[76px]">
        <div className={SHELL}>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-8">
            <Kicker tone="ink">ColorMind.space</Kicker>
            <span className="hidden items-center gap-3 sm:flex">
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

          {/* ---------------------------------------- cover: headline + slab */}
          <div className="relative z-[1] mt-10 lg:mt-14">
            <div className={`${SHELL} relative`}>
              <span className="v2-stamp hidden sm:block" aria-hidden="true">
                <svg viewBox="0 0 120 120" focusable="false">
                  <defs>
                    <path id="v2-stamp-ring" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" fill="none" />
                  </defs>
                  <text>
                    <textPath href="#v2-stamp-ring" startOffset="0">
                      ten tools · no account · no noise
                    </textPath>
                  </text>
                </svg>
              </span>

              <div className="grid gap-14 pt-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-center lg:gap-16 lg:pt-14">
                <div>
                  <Kicker tone="sage">Free utilities · no account · nothing to install</Kicker>

                  <h1 className="mt-7 max-w-[16ch] font-heading text-[clamp(3.1rem,9.4vw,7.6rem)] font-normal leading-[0.9] tracking-[-0.04em] text-[color:var(--v2-ink)]">
                    <span className="v2-mask">
                      <span className="v2-mask-inner">Ten tools.</span>
                    </span>
                    <span className="v2-mask">
                      <span className="v2-mask-inner" style={{ animationDelay: "170ms" }}>
                        <span className="relative inline-block">
                          No account.
                          <svg className="v2-swash" viewBox="0 0 320 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                            <path d="M6 14C78 3 154 21 314 6" />
                          </svg>
                        </span>
                      </span>
                    </span>
                    <span className="v2-mask">
                      <span className="v2-mask-inner" style={{ animationDelay: "330ms" }}>
                        No{" "}
                        <span className="v2-swap" aria-hidden="true">
                          <span key={wordIndex} className="v2-swap-word">
                            {ROTATING[wordIndex]}
                          </span>
                        </span>
                        <span className="sr-only">No noise.</span>
                      </span>
                    </span>
                  </h1>

                  <p className="v2-muted mt-9 max-w-[46ch] text-[16.5px] leading-[1.9]">
                    Image, colour, password and code utilities that run in the tab you already have open.
                  </p>

                  <div className="mt-10 flex flex-wrap items-center gap-4">
                    <Link href="/tools/image-optimizer" className="v2-btn">
                      Open the Image Optimizer
                    </Link>
                    <Link href="#index" className="v2-btn v2-btn-ghost">
                      Read the index
                    </Link>
                  </div>
                </div>

                {/* ---------- tip of the discipline ---------- */}
                {rotTip ? (
                  <aside
                    className="v2-tiprot"
                    aria-label="Pro tip of the discipline"
                    onMouseEnter={() => {
                      rotPaused.current = true;
                    }}
                    onMouseLeave={() => {
                      rotPaused.current = false;
                    }}
                    onFocusCapture={() => {
                      rotPaused.current = true;
                    }}
                    onBlurCapture={() => {
                      rotPaused.current = false;
                    }}
                  >
                    <div className="v2-tiprot-top">
                      <Kicker>Tip of the discipline</Kicker>
                      <span className="v2-tiprot-count tabular-nums">
                        {pad((rotIndex % rotTips.length) + 1)} / {pad(rotTips.length)}
                      </span>
                    </div>

                    <div className="v2-tiprot-chips">
                      {tipCategories.map((category) => (
                        <button
                          key={category.slug}
                          type="button"
                          onClick={() => {
                            setRotSlug(category.slug);
                            setRotIndex(0);
                          }}
                          aria-pressed={category.slug === rotCategory.slug}
                          className={`v2-tiprot-chip ${category.slug === rotCategory.slug ? "is-on" : ""}`}
                        >
                          {category.name}
                          <i>{category.count}</i>
                        </button>
                      ))}
                    </div>

                    <div key={`${rotCategory.slug}-${rotIndex}`} className="v2-tiprot-body">
                      <Kicker>{rotTip.level}</Kicker>
                      <h2 className="v2-tiprot-title">{rotTip.title}</h2>
                      <p className="v2-tiprot-summary">{rotTip.description}</p>

                      {rotTip.code ? (
                        <pre className="v2-code v2-code-hero">
                          <code>{rotTip.code}</code>
                        </pre>
                      ) : null}

                      <div className="v2-tiprot-foot">
                        <Link href={rotCategory.href} className="v2-tiprot-open">
                          Read the {rotCategory.name} guide ↗
                        </Link>
                        <Link href="/pro-tips" className="v2-tiprot-all">
                          All disciplines
                        </Link>
                      </div>
                    </div>

                    <div className="v2-tiprot-dots" aria-hidden="true">
                      {rotTips.map((tip, index) => (
                        <button
                          key={`${tip.title}-${index}`}
                          type="button"
                          tabIndex={-1}
                          onClick={() => setRotIndex(index)}
                          className={index === rotIndex % rotTips.length ? "is-on" : ""}
                        />
                      ))}
                    </div>
                  </aside>
                ) : null}
              </div>
            </div>
          </div>

          {/* ---------------------------------------- the three we lead with */}
          <div className={`${SHELL} relative z-[1] pt-16 lg:pt-24`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <Kicker className="block">The three we lead with</Kicker>
              <span className="v2-muted font-highlight text-[10px] uppercase tracking-[0.24em]">
                {ordered.length} live tools · image, file share, vault · no account
              </span>
            </div>

            <ol className="v2-bills mt-8">
              {flagships.map((tool, index) => (
                <li key={tool.slug} className="v2-bill-item" style={{ animationDelay: `${index * 130}ms` }}>
                  <Link href={tool.href} className="v2-bill" style={{ "--v2-indent": `${index * 3}%` }}>
                    <span className="v2-bill-flood" aria-hidden="true" />
                    <span className="v2-bill-num" aria-hidden="true">
                      {pad(index + 1)}
                    </span>
                    <span className="v2-bill-main">
                      <span className="v2-bill-name">{tool.label}</span>
                      <span className="v2-bill-role">{tool.role}</span>
                    </span>
                    <span className="v2-bill-meta">
                      <span className="v2-bill-tag">{tool.tag}</span>
                      <span className="v2-bill-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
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
            <dl className="grid grid-cols-2 gap-x-10 gap-y-14 sm:grid-cols-4">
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

      {/* ------------------------------------------------ pro tips */}
      {activeTip ? (
        <section id="tips" className="v2-section relative z-[1] scroll-mt-28">
          <div className={SHELL}>
            <SectionHead
              index="06"
              title="Pro tips, by discipline"
              aside={`${tipCount} tips · ${tipCategories.length} disciplines`}
              lede="The same hand-written notes the front page keeps: four per discipline, code included where it was written."
            />

            <div className="grid gap-14 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:items-start lg:gap-20">
              <div className="lg:sticky lg:top-[110px] lg:self-start">
                <div className="flex flex-wrap gap-x-7 gap-y-3" aria-label="Pro tip disciplines">
                  {tipCategories.map((category) => {
                    const isOn = category.slug === activeTip.slug;
                    return (
                      <button
                        key={category.slug}
                        type="button"
                        onClick={() => setTipSlug(category.slug)}
                        aria-pressed={isOn}
                        className={`v2-chip ${isOn ? "is-on" : ""}`}
                      >
                        <span>{category.name}</span>
                        <span className="v2-chip-count tabular-nums">{category.count}</span>
                      </button>
                    );
                  })}
                </div>

                {/* ---------------- the discipline plate */}
                <figure key={activeTip.slug} className="v2-plate2 mt-9">
                  <span className="v2-plate2-img" aria-hidden="true">
                    <Image
                      src={activeTip.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 420px, 100vw"
                      className="object-cover"
                    />
                  </span>
                  <figcaption className="v2-plate2-cap">
                    <Numeral className="v2-plate2-index">{pad(tipCategories.findIndex((c) => c.slug === activeTip.slug) + 1)}</Numeral>
                    <span className="v2-plate2-name">{activeTip.name}</span>
                    <span className="v2-plate2-count">
                      {pad(activeTip.count)} <i>tips</i>
                    </span>
                  </figcaption>
                </figure>

                <p className="v2-muted mt-7 max-w-[40ch] text-[14px] leading-[1.9]">{activeTip.summary}</p>

                <Link href={activeTip.href} className="v2-tiprail-link">
                  {activeTip.name} knowledge base ↗
                </Link>
              </div>

              <div>
                {/* ---------------- featured note, then the rest */}
                <article key={`${activeTip.slug}-lead`} className="v2-note v2-note-lead">
                  <div className="v2-note-head">
                    <Numeral className="text-[color:var(--v2-accent)]">01</Numeral>
                    <Kicker tone="sage">{activeTip.tips[0]?.level}</Kicker>
                    <span className="v2-note-rule" aria-hidden="true" />
                    <Link href={activeTip.href} className="v2-note-open">
                      Read the guide
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>

                  <h3 className="v2-note-title">
                    <Link href={activeTip.href}>{activeTip.tips[0]?.title}</Link>
                  </h3>
                  <p className="v2-muted v2-note-summary">{activeTip.tips[0]?.description}</p>
                  {activeTip.tips[0]?.code ? (
                    <pre className="v2-code v2-code-feature">
                      <code>{activeTip.tips[0].code}</code>
                    </pre>
                  ) : null}
                </article>

                <div key={`${activeTip.slug}-rest`} className="mt-6 grid gap-6 sm:grid-cols-3">
                  {activeTip.tips.slice(1, 4).map((tip, index) => (
                    <article key={tip.title} className="v2-note v2-note-mini" style={{ animationDelay: `${index * 90}ms` }}>
                      <div className="v2-note-head">
                        <Numeral>{pad(index + 2)}</Numeral>
                        <Kicker tone="sage">{tip.level}</Kicker>
                      </div>
                      <h3 className="v2-note-title">
                        <Link href={activeTip.href}>{tip.title}</Link>
                      </h3>
                      <p className="v2-muted v2-note-summary">{tip.description}</p>
                      {tip.code ? (
                        <pre className="v2-code">
                          <code>{tip.code}</code>
                        </pre>
                      ) : null}
                    </article>
                  ))}
                </div>

                <Link href="/pro-tips" className="v2-btn v2-btn-ghost mt-10 inline-flex">
                  Browse all {tipCount} pro tips
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------ questions */}
      <section className="v2-section relative z-[1]">
        <div className={`${SHELL} grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20`}>
          <div className="lg:sticky lg:top-[110px] lg:self-start">
            <div className="flex items-center gap-4">
              <Numeral className="text-[color:var(--v2-accent)]">07</Numeral>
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

/* the three flagship tools, set as a billboard of huge type:
   an outlined numeral, a giant serif name in a stair-step, and an accent ink
   flood that wipes across the row on hover or keyboard focus */
.v2-bills {
  display: grid;
  gap: clamp(0.6rem, 1.4vw, 1rem);
}
.v2-bill-item {
  animation: v2-bill-in 800ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-bill {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(0.9rem, 2.2vw, 1.8rem);
  overflow: hidden;
  padding: clamp(0.95rem, 2.3vw, 1.6rem) clamp(1rem, 2.6vw, 2.1rem);
  color: var(--v2-ink);
  transition: color 460ms ease;
}
.v2-bill-flood {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: var(--v2-accent);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 640ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-bill-num,
.v2-bill-main,
.v2-bill-meta {
  position: relative;
  z-index: 1;
}
.v2-bill-num {
  font-family: var(--font-heading);
  font-size: clamp(2.4rem, 6vw, 5rem);
  line-height: 0.76;
  color: color-mix(in srgb, var(--v2-ink) 22%, transparent);
  transition: color 460ms ease;
}
.v2-bill-main {
  margin-left: var(--v2-indent, 0);
  transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-bill:hover .v2-bill-main,
.v2-bill:focus-visible .v2-bill-main {
  transform: translate3d(0.6rem, 0, 0);
}
.v2-bill-name {
  display: block;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 5.1vw, 4.1rem);
  font-weight: 400;
  line-height: 0.98;
  letter-spacing: -0.03em;
}
.v2-bill-role {
  display: block;
  margin-top: 0.7rem;
  font-size: 13.5px;
  line-height: 1.6;
  opacity: 0.66;
}
.v2-bill-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1.4rem;
}
.v2-bill-tag {
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  opacity: 0.72;
}
.v2-bill-arrow {
  font-size: 1.15rem;
  color: var(--v2-accent);
  transition: transform 340ms cubic-bezier(0.16, 1, 0.3, 1), color 460ms ease;
}
.v2-bill:hover .v2-bill-flood,
.v2-bill:focus-visible .v2-bill-flood {
  transform: scaleX(1);
}
.v2-bill:hover,
.v2-bill:focus-visible {
  color: var(--v2-paper);
}
.v2-bill:hover .v2-bill-name,
.v2-bill:focus-visible .v2-bill-name {
  font-style: italic;
}
.v2-bill:hover .v2-bill-num,
.v2-bill:focus-visible .v2-bill-num {
  color: color-mix(in srgb, var(--v2-paper) 45%, transparent);
}
.v2-bill:hover .v2-bill-arrow,
.v2-bill:focus-visible .v2-bill-arrow {
  color: var(--v2-paper);
  transform: translate3d(4px, -4px, 0);
}
.v2-bill:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 3px;
}
/* outlined numerals, where the browser can stroke text */
@supports (-webkit-text-stroke: 1px red) {
  .v2-bill-num {
    color: transparent;
    -webkit-text-stroke: 1.2px color-mix(in srgb, var(--v2-ink) 40%, transparent);
  }
  .v2-bill:hover .v2-bill-num,
  .v2-bill:focus-visible .v2-bill-num {
    color: transparent;
    -webkit-text-stroke-color: color-mix(in srgb, var(--v2-paper) 62%, transparent);
  }
}

/* pro tips index (06) */
.v2-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.1rem 0;
  border: 0;
  background: none;
  cursor: pointer;
  font-family: var(--font-heading);
  font-size: clamp(1.05rem, 1.6vw, 1.3rem);
  line-height: 1.15;
  color: color-mix(in srgb, var(--v2-ink) 55%, transparent);
  transition: color 200ms ease;
}
.v2-chip:hover {
  color: var(--v2-ink);
}
.v2-chip.is-on {
  color: var(--v2-accent);
  font-style: italic;
}
.v2-chip-count {
  font-family: var(--font-highlight);
  font-size: 0.62rem;
  letter-spacing: 0.16em;
  color: color-mix(in srgb, var(--v2-ink) 40%, transparent);
}
.v2-chip.is-on .v2-chip-count {
  color: var(--v2-accent);
}
.v2-chip:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 4px;
}


/* ---------------------------------------------- tip of the discipline
   the one dark slab on an otherwise paper cover */
/* ---------------------------------------------- tip of the discipline */
.v2-tiprot {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding: clamp(1.35rem, 2.6vw, 2rem);
  border-radius: 6px;
  background: var(--v2-ink);
  color: var(--v2-paper);
  box-shadow: 0 50px 90px -60px rgba(0, 0, 0, 0.6);
}
.v2-tiprot .font-highlight {
  color: color-mix(in srgb, var(--v2-paper) 62%, transparent);
}
.v2-tiprot .v2-tiprot-count {
  color: color-mix(in srgb, var(--v2-paper) 55%, transparent);
}
.v2-tiprot-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}
.v2-tiprot-count {
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.2em;
  color: color-mix(in srgb, var(--v2-ink) 55%, transparent);
}
.v2-tiprot-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.v2-tiprot-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.6rem;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  background: color-mix(in srgb, var(--v2-paper) 10%, transparent);
  font-family: var(--font-highlight);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-paper) 70%, transparent);
  transition: background-color 200ms ease, color 200ms ease;
}
.v2-tiprot-chip i {
  font-style: normal;
  opacity: 0.6;
}
.v2-tiprot-chip:hover {
  background: color-mix(in srgb, var(--v2-paper) 18%, transparent);
  color: var(--v2-paper);
}
.v2-tiprot-chip.is-on {
  background: var(--v2-accent);
  color: var(--v2-paper);
}
.v2-tiprot-chip.is-on i {
  opacity: 0.75;
}
.v2-tiprot-chip:focus-visible {
  outline: 2px solid var(--v2-paper);
  outline-offset: 2px;
}
.v2-tiprot-body {
  animation: v2-card-in 520ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-tiprot-title {
  margin: 0.85rem 0 0;
  font-family: var(--font-heading);
  font-size: clamp(1.4rem, 2.4vw, 1.95rem);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: -0.02em;
}
.v2-tiprot-summary {
  margin: 0.8rem 0 0;
  font-size: 14px;
  line-height: 1.8;
  color: color-mix(in srgb, var(--v2-paper) 72%, transparent);
}
.v2-tiprot-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem 1.25rem;
  margin-top: 1.3rem;
}
.v2-tiprot-open {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-paper) 88%, transparent);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}
.v2-tiprot-all {
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-paper) 45%, transparent);
  transition: color 200ms ease;
}
.v2-tiprot-all:hover {
  color: var(--v2-paper);
}
.v2-tiprot-dots {
  display: flex;
  gap: 0.3rem;
}
.v2-tiprot-dots button {
  width: 1.35rem;
  height: 2px;
  border: 0;
  padding: 0;
  cursor: pointer;
  background: color-mix(in srgb, var(--v2-paper) 22%, transparent);
  transition: background-color 200ms ease;
}
.v2-tiprot-dots button.is-on {
  background: var(--v2-accent);
}

/* ---------------------------------------------- code blocks */
/* code carries no fill: a rule on the left does the containing */
.v2-code {
  margin: 1.15rem 0 0;
  padding: 0.15rem 0 0.15rem 1.05rem;
  border: 0;
  border-left: 2px solid color-mix(in srgb, var(--v2-accent) 55%, transparent);
  background: none;
  color: color-mix(in srgb, var(--v2-ink) 82%, transparent);
  font-family: var(--font-highlight);
  font-size: 11.5px;
  line-height: 1.75;
  overflow-x: auto;
}
.v2-code code {
  font-family: inherit;
  white-space: pre;
}
.v2-code-hero {
  max-height: 9.5rem;
  overflow-y: auto;
  color: color-mix(in srgb, var(--v2-paper) 78%, transparent);
  border-left-color: color-mix(in srgb, var(--v2-paper) 35%, transparent);
}

/* ---------------------------------------------- pro tips section */
.v2-plate2 {
  position: relative;
  overflow: hidden;
  border-radius: 6px;
  background: var(--v2-accent);
  color: var(--v2-paper);
  animation: v2-card-in 520ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-plate2-img {
  position: absolute;
  inset: 0;
}
.v2-plate2-img img {
  filter: grayscale(1) contrast(1.05);
  mix-blend-mode: multiply;
  opacity: 0.75;
}
.v2-plate2-cap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: clamp(15rem, 26vw, 19rem);
  padding: clamp(1.15rem, 2.2vw, 1.6rem);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--v2-ink) 12%, transparent) 0%,
    color-mix(in srgb, var(--v2-ink) 62%, transparent) 100%
  );
}
.v2-plate2-index {
  color: color-mix(in srgb, var(--v2-paper) 72%, transparent);
}
.v2-plate2-name {
  margin-top: 0.5rem;
  font-family: var(--font-heading);
  font-size: clamp(2rem, 4.6vw, 3rem);
  line-height: 0.98;
  letter-spacing: -0.03em;
}
.v2-plate2-count {
  margin-top: 0.5rem;
  font-family: var(--font-highlight);
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-paper) 80%, transparent);
}
.v2-plate2-count i {
  font-style: normal;
  opacity: 0.7;
}
.v2-tiprail-link {
  display: inline-block;
  margin-top: 1.1rem;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--v2-ink);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 7px;
  text-decoration-color: color-mix(in srgb, var(--v2-ink) 30%, transparent);
  transition: color 200ms ease, text-decoration-color 200ms ease;
}
.v2-tiprail-link:hover {
  color: var(--v2-accent);
  text-decoration-color: currentColor;
}

.v2-note {
  position: relative;
  padding-top: clamp(1.1rem, 2vw, 1.5rem);
  animation: v2-card-in 520ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-note::before {
  content: "";
  position: absolute;
  inset-inline: 0;
  top: 0;
  height: 1px;
  background: color-mix(in srgb, var(--v2-ink) 16%, transparent);
}
.v2-note-head {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}
.v2-note-rule {
  flex: 1 1 auto;
  height: 1px;
  background: color-mix(in srgb, var(--v2-ink) 12%, transparent);
}
.v2-note-open {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 62%, transparent);
  transition: color 200ms ease;
}
.v2-note-open:hover {
  color: var(--v2-accent);
}
.v2-note-title {
  margin: 1.05rem 0 0;
  font-family: var(--font-heading);
  font-weight: 400;
  line-height: 1.12;
  letter-spacing: -0.018em;
  transition: color 200ms ease;
}
.v2-note-title a:hover {
  color: var(--v2-accent);
  font-style: italic;
}
.v2-note-lead .v2-note-title {
  font-size: clamp(1.6rem, 3.2vw, 2.4rem);
}
.v2-note-mini .v2-note-title {
  font-size: clamp(1.1rem, 1.9vw, 1.35rem);
}
.v2-note-summary {
  margin-top: 0.7rem;
  max-width: 66ch;
  font-size: 14.5px;
  line-height: 1.85;
}
.v2-note-mini .v2-note-summary {
  font-size: 13.5px;
  line-height: 1.75;
}

/* ---------------------------------------------- cover hero (motion) *//* ---------------------------------------------- cover hero (motion) */
.v2-hero {
  overflow: hidden;
}
.v2-wash {
  position: absolute;
  z-index: 0;
  pointer-events: none;
  top: 14%;
  left: 26%;
  width: clamp(420px, 60vw, 860px);
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--v2-accent) 26%, transparent), transparent 66%);
  mix-blend-mode: multiply;
  opacity: 0.6;
  filter: blur(26px);
  translate: calc(-50% + var(--v2-px, 0) * 38px) calc(-50% + var(--v2-py, 0) * 30px);
  transition: translate 1100ms cubic-bezier(0.16, 1, 0.3, 1), opacity 640ms ease;
}
.v2-wash-2 {
  top: 70%;
  left: 74%;
  width: clamp(320px, 44vw, 620px);
  opacity: 0.45;
  background: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--v2-ink) 24%, transparent), transparent 64%);
  translate: calc(-50% - var(--v2-px, 0) * 26px) calc(-50% - var(--v2-py, 0) * 22px);
  transition-duration: 1500ms;
}

.v2-mask {
  display: block;
  overflow: hidden;
  padding-bottom: 0.09em;
}
.v2-mask-inner {
  display: block;
  transform: translate3d(0, 118%, 0);
  animation: v2-line 950ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.v2-swash {
  position: absolute;
  left: -0.02em;
  bottom: 0.04em;
  width: calc(100% + 0.04em);
  height: 0.3em;
  fill: none;
  stroke: currentColor;
  stroke-width: 3.4;
  stroke-linecap: round;
  color: var(--v2-accent);
  stroke-dasharray: 340;
  stroke-dashoffset: 340;
  animation: v2-draw 1150ms 720ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.v2-swap {
  position: relative;
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
  padding-bottom: 0.12em;
  margin-bottom: -0.12em;
}
.v2-swap-word {
  display: inline-block;
  font-style: italic;
  color: var(--v2-accent);
  animation: v2-swap-in 560ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.v2-stamp {
  position: absolute;
  top: 0;
  right: 0;
  width: clamp(88px, 12vw, 120px);
  aspect-ratio: 1 / 1;
  color: var(--v2-accent);
  opacity: 0.85;
  animation: v2-turn 52s linear infinite;
}
.v2-stamp svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.v2-stamp text {
  font-family: var(--font-highlight);
  font-size: 9.2px;
  letter-spacing: 0.33em;
  text-transform: uppercase;
  fill: currentColor;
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
@keyframes v2-line {
  to { transform: none; }
}
@keyframes v2-draw {
  to { stroke-dashoffset: 0; }
}
@keyframes v2-swap-in {
  from { transform: translate3d(0, 0.6em, 0); opacity: 0; }
  to { transform: none; opacity: 1; }
}
@keyframes v2-turn {
  to { transform: rotate(360deg); }
}
@keyframes v2-card-in {
  from { opacity: 0; transform: translate3d(0, 12px, 0); }
  to { opacity: 1; transform: none; }
}
@keyframes v2-bill-in {
  from { opacity: 0; transform: translate3d(0, 26px, 0); }
  to { opacity: 1; transform: none; }
}
@keyframes v2-tip-in {
  from { opacity: 0; transform: translate3d(0, 10px, 0); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 720px) {
  .v2-bill {
    grid-template-columns: auto minmax(0, 1fr);
    row-gap: 0.9rem;
  }
  .v2-bill-main {
    margin-left: 0;
  }
  .v2-bill-meta {
    grid-column: 2;
  }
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
  .v2-bill-item,
  .v2-note,
  .v2-plate2,
  .v2-tiprot-body,
  .v2-stamp,
  .v2-swash,
  .v2-swap-word {
    animation: none;
  }
  .v2-mask-inner {
    transform: none;
    animation: none;
  }
  .v2-swash {
    stroke-dashoffset: 0;
  }
  .v2-band,
  .v2-btn,
  .v2-row,
  .v2-ink-dot,
  .v2-specimen,
  .v2-bill,
  .v2-bill-arrow,
  .v2-bill-main,
  .v2-bill-flood,
  .v2-bill-num,
  .v2-chip,
  .v2-tip,
  .v2-wash {
    transition: none;
  }
}
`;
