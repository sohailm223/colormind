"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { Kicker, Numeral, SHELL } from "./EditorialPrimitives";
import FaqColumn from "./FaqColumn";
import FastPrivate from "./FastPrivate";
import InkSpecimens from "./InkSpecimens";
import Reveal from "./Reveal";
import TechMark from "./TechMarks";
import Terminal from "./Terminal";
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
 * three flagship tools rather than colour swatches — running inside a mock
 * browser window whose tabs switch between them — and the tips index near the
 * foot swaps discipline without leaving the page.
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

/* The mock screens inside the hero window — pure type and hairlines, no images. */
function ToolPreview({ slug }) {
  if (slug === "filedrops") {
    return (
      <div className="v2-mock">
        <div className="v2-mock-row">
          <span className="v2-mock-file">brand-guide.pdf</span>
          <span className="v2-mock-chip">3.2 MB</span>
        </div>
        <div className="v2-mock-row v2-mock-row-quiet">
          <span className="v2-mock-file">cover-shoot.zip</span>
          <span className="v2-mock-chip">48 MB</span>
        </div>
        <div className="v2-mock-field">
          <span className="v2-mock-url">colormind.space/f/8Kq2Rt</span>
          <span className="v2-mock-btn">Copy link</span>
        </div>
        <div className="v2-mock-foot">
          <span>Expires in 3 days</span>
          <span>or after 3 downloads</span>
        </div>
      </div>
    );
  }

  if (slug === "password-generator") {
    return (
      <div className="v2-mock">
        <div className="v2-mock-field v2-mock-field-pass">
          <span className="v2-mock-pass">Tf7#kQ2p!Wm9</span>
          <span className="v2-mock-btn">Copy</span>
        </div>
        <div className="v2-mock-meter">
          <i className="is-on" />
          <i className="is-on" />
          <i className="is-on" />
          <i className="is-on" />
          <i />
        </div>
        <div className="v2-mock-foot">
          <span>Strong · 12 characters</span>
          <span>Kept in the Vault</span>
        </div>
      </div>
    );
  }

  return (
    <div className="v2-mock">
      <div className="v2-mock-drop">
        <span className="v2-mock-drop-title">Drop images here</span>
        <span className="v2-mock-drop-note">PNG · JPG · WebP — nothing leaves the tab</span>
      </div>
      <div className="v2-mock-row">
        <span className="v2-mock-file">hero-shot.png</span>
        <span className="v2-mock-bar">
          <i style={{ width: "72%" }} />
        </span>
        <span className="v2-mock-chip">−72%</span>
      </div>
      <div className="v2-mock-foot">
        <span>2.4 MB → 486 KB</span>
        <span>WebP · quality 82</span>
      </div>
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
  const [previewSlug, setPreviewSlug] = useState(FLAGSHIP_META[0].slug);
  const heroRef = useRef(null);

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
  const previewTool = flagships.find((tool) => tool.slug === previewSlug) || flagships[0];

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

          {/* ---------------------------------------- cover: headline + live window */}
          <div className="relative z-[1] mt-10 lg:mt-14">
            <div className="grid gap-16 pt-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-center lg:gap-16 lg:pt-14">
              <div>
                <Kicker tone="sage">Free utilities · no account · nothing to install</Kicker>

                <h1 className="mt-7 max-w-[16ch] font-heading text-[clamp(3rem,8.4vw,6.8rem)] font-normal leading-[0.9] tracking-[-0.04em] text-[color:var(--v2-ink)]">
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

                <p className="v2-muted mt-12 font-highlight text-[10px] uppercase tracking-[0.24em]">
                  {ordered.length} live tools · image, file share, vault · no account
                </p>
              </div>

              {/* ---------- the three we lead with, running in a window ---------- */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2 pb-4">
                  <Kicker className="block">The three we lead with</Kicker>
                  <span className="v2-muted font-highlight text-[10px] uppercase tracking-[0.22em]">
                    Live preview
                  </span>
                </div>

                <div className="v2-window">
                  <div className="v2-window-bar">
                    <span className="v2-window-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="v2-window-url">
                      <span className="v2-window-lock" aria-hidden="true" />
                      colormind.space<em>{previewTool?.href}</em>
                    </span>
                    <span className="v2-window-live" aria-hidden="true">
                      <i />
                      live
                    </span>
                  </div>

                  <div className="v2-window-screen" key={previewTool?.slug} aria-hidden="true">
                    <ToolPreview slug={previewTool?.slug} />
                  </div>

                  <div className="v2-window-tabs" role="tablist" aria-label="Preview a flagship tool">
                    {flagships.map((tool, index) => {
                      const isOn = tool.slug === previewTool?.slug;
                      return (
                        <button
                          key={tool.slug}
                          type="button"
                          role="tab"
                          aria-selected={isOn}
                          onClick={() => setPreviewSlug(tool.slug)}
                          onMouseEnter={() => setPreviewSlug(tool.slug)}
                          onFocus={() => setPreviewSlug(tool.slug)}
                          className={`v2-window-tab ${isOn ? "is-on" : ""}`}
                        >
                          <span className="v2-window-tab-num">{pad(index + 1)}</span>
                          <span className="v2-window-tab-name">{tool.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="v2-window-foot">
                  <span className="v2-muted">{previewTool?.role}</span>
                  <Link href={previewTool?.href || "/tools"} className="v2-window-open">
                    Open {previewTool?.label}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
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

      {/* ------------------------------------------------ fast + private */}
      <FastPrivate />

      {/* ------------------------------------------------ why colormind */}
      <section className="v2-section relative z-[1]">
        <div className={SHELL}>
          <SectionHead
            index="03"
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
            index="04"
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
            index="05"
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
            index="06"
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
              index="07"
              title="Pro tips, by discipline"
              aside="Notes from the knowledge base"
              lede="Hand-written notes on the disciplines behind the tools — three per shelf, with the code as a terminal where there is code."
            />

            <div className="grid gap-14 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-start lg:gap-16">
              <div className="lg:sticky lg:top-[110px] lg:self-start">
                <nav className="v2-disciplines" aria-label="Pro tip disciplines">
                  {tipCategories.map((category, index) => {
                    const isOn = category.slug === activeTip.slug;
                    return (
                      <button
                        key={category.slug}
                        type="button"
                        onClick={() => setTipSlug(category.slug)}
                        aria-pressed={isOn}
                        className={`v2-disc ${isOn ? "is-on" : ""}`}
                      >
                        <span className="v2-disc-mark">
                          <TechMark name={category.slug} className="h-6 w-6" />
                        </span>
                        <span className="v2-disc-main">
                          <span className="v2-disc-name">{category.name}</span>
                          <span className="v2-disc-meta">
                            <span className="tabular-nums">{pad(index + 1)}</span>
                            <i aria-hidden="true">·</i>
                            <span className="tabular-nums">{category.count}</span>
                          </span>
                        </span>
                        <span className="v2-disc-arrow" aria-hidden="true">
                          ↗
                        </span>
                      </button>
                    );
                  })}
                </nav>

                <p className="v2-muted mt-8 max-w-[38ch] text-[14px] leading-[1.9]">{activeTip.summary}</p>

                <Link href={activeTip.href} className="v2-tiprail-link">
                  {activeTip.name} knowledge base ↗
                </Link>
              </div>

              <div key={activeTip.slug} className="v2-notes">
                {activeTip.tips.slice(0, 3).map((tip, index) => (
                  <article
                    key={tip.title}
                    className={`v2-note ${index === 0 ? "v2-note-lead" : ""}`}
                    style={{ animationDelay: `${index * 90}ms` }}
                  >
                    <div className="v2-note-head">
                      <Numeral className="text-[color:var(--v2-accent)]">{pad(index + 1)}</Numeral>
                      <Kicker tone="sage">{tip.level}</Kicker>
                      <span className="v2-note-rule" aria-hidden="true" />
                      <Link href={activeTip.href} className="v2-note-open">
                        Read the guide
                        <span aria-hidden="true">↗</span>
                      </Link>
                    </div>

                    <h3 className="v2-note-title">
                      <Link href={activeTip.href}>{tip.title}</Link>
                    </h3>
                    <p className="v2-muted v2-note-summary">{tip.description}</p>

                    {tip.code ? (
                      <Terminal code={tip.code} label={`${activeTip.slug} · snippet`} />
                    ) : null}
                  </article>
                ))}

                <Link href="/pro-tips" className="v2-btn v2-btn-ghost mt-10 inline-flex">
                  Browse the knowledge base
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
              <Numeral className="text-[color:var(--v2-accent)]">08</Numeral>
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


/* ---------------------------------------------- the hero window */
.v2-window {
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--v2-ink) 16%, transparent);
  background: color-mix(in srgb, var(--v2-ink) 3%, var(--v2-paper));
  overflow: hidden;
  box-shadow: 0 44px 80px -56px color-mix(in srgb, var(--v2-ink) 55%, transparent);
}
.v2-window-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.85rem;
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
}
.v2-window-dots {
  display: inline-flex;
  gap: 0.3rem;
}
.v2-window-dots i {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--v2-ink) 22%, transparent);
}
.v2-window-url {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--v2-ink) 6%, transparent);
  font-family: var(--font-highlight);
  font-size: 10.5px;
  letter-spacing: 0.04em;
  color: color-mix(in srgb, var(--v2-ink) 70%, transparent);
}
.v2-window-url em {
  font-style: normal;
  color: var(--v2-ink);
}
.v2-window-lock {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 999px;
  background: var(--v2-accent);
}
.v2-window-live {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-left: auto;
  font-family: var(--font-highlight);
  font-size: 9.5px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 55%, transparent);
}
.v2-window-live i {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 999px;
  background: var(--v2-accent);
  animation: v2-pulse 2.4s ease-in-out infinite;
}
.v2-window-screen {
  position: relative;
  min-height: 12.5rem;
  padding: 1.1rem;
  animation: v2-card-in 420ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-window-screen::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  top: 0;
  height: 34%;
  pointer-events: none;
  background: linear-gradient(180deg, color-mix(in srgb, var(--v2-accent) 12%, transparent), transparent);
  animation: v2-scan 5.5s linear infinite;
}
.v2-window-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
}
.v2-window-tab {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.85rem 0.9rem;
  border: 0;
  background: none;
  cursor: pointer;
  text-align: left;
  color: color-mix(in srgb, var(--v2-ink) 55%, transparent);
  border-left: 1px solid color-mix(in srgb, var(--v2-ink) 10%, transparent);
  transition: color 220ms ease, background-color 220ms ease;
}
.v2-window-tab:first-child {
  border-left: 0;
}
.v2-window-tab:hover {
  color: var(--v2-ink);
  background: color-mix(in srgb, var(--v2-ink) 4%, transparent);
}
.v2-window-tab.is-on {
  color: var(--v2-ink);
  background: color-mix(in srgb, var(--v2-accent) 12%, transparent);
  box-shadow: inset 0 2px 0 var(--v2-accent);
}
.v2-window-tab-num {
  font-family: var(--font-highlight);
  font-size: 9.5px;
  letter-spacing: 0.16em;
}
.v2-window-tab-name {
  font-family: var(--font-heading);
  font-size: clamp(0.95rem, 1.4vw, 1.15rem);
  line-height: 1.1;
}
.v2-window-tab.is-on .v2-window-tab-name {
  font-style: italic;
}
.v2-window-tab:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: -2px;
}
.v2-window-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1.25rem;
  margin-top: 0.9rem;
  font-size: 13.5px;
  line-height: 1.7;
}
.v2-window-open {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--v2-accent);
  transition: color 200ms ease;
}
.v2-window-open:hover {
  color: var(--v2-ink);
}

/* the mock screens */
.v2-mock {
  display: grid;
  gap: 0.7rem;
  font-family: var(--font-highlight);
  font-size: 11.5px;
  color: color-mix(in srgb, var(--v2-ink) 78%, transparent);
}
.v2-mock-drop {
  display: grid;
  gap: 0.35rem;
  place-items: center;
  padding: 1.35rem 1rem;
  border: 1px dashed color-mix(in srgb, var(--v2-ink) 26%, transparent);
  border-radius: 5px;
  text-align: center;
}
.v2-mock-drop-title {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  color: var(--v2-ink);
}
.v2-mock-drop-note {
  font-size: 10.5px;
  color: color-mix(in srgb, var(--v2-ink) 55%, transparent);
}
.v2-mock-row {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.v2-mock-row-quiet {
  opacity: 0.55;
}
.v2-mock-file {
  font-family: var(--font-body);
  font-size: 12.5px;
  color: var(--v2-ink);
}
.v2-mock-bar {
  flex: 1 1 auto;
  height: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--v2-ink) 12%, transparent);
  overflow: hidden;
}
.v2-mock-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--v2-accent);
  transform-origin: left center;
  animation: v2-grow 1200ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-mock-chip {
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--v2-accent) 14%, transparent);
  color: var(--v2-accent);
  font-size: 10px;
  letter-spacing: 0.1em;
}
.v2-mock-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-radius: 5px;
  border: 1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent);
  background: color-mix(in srgb, var(--v2-paper) 70%, transparent);
}
.v2-mock-url {
  font-size: 11.5px;
  color: color-mix(in srgb, var(--v2-ink) 72%, transparent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.v2-mock-btn {
  flex: none;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: var(--v2-ink);
  color: var(--v2-paper);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.v2-mock-field-pass .v2-mock-btn {
  background: var(--v2-accent);
}
.v2-mock-pass {
  font-size: 13px;
  letter-spacing: 0.06em;
  color: var(--v2-ink);
}
.v2-mock-meter {
  display: flex;
  gap: 0.3rem;
}
.v2-mock-meter i {
  flex: 1 1 0;
  height: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--v2-ink) 12%, transparent);
}
.v2-mock-meter i.is-on {
  background: var(--v2-accent);
}
.v2-mock-foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.4rem 1rem;
  font-size: 10.5px;
  color: color-mix(in srgb, var(--v2-ink) 55%, transparent);
}

/* ---------------------------------------------- terminal */
.v2-term {
  margin: 1.2rem 0 0;
}
.v2-term-bar {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.4rem 0.7rem;
  border-radius: 4px 4px 0 0;
  background: color-mix(in srgb, var(--v2-ink) 92%, transparent);
}
.v2-term-dots {
  display: inline-flex;
  gap: 0.28rem;
}
.v2-term-dots i {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--v2-paper) 32%, transparent);
}
.v2-term-dots i:first-child {
  background: var(--v2-accent);
}
.v2-term-label {
  font-family: var(--font-highlight);
  font-size: 9.5px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-paper) 62%, transparent);
}
.v2-term-body {
  margin: 0;
  padding: 0.85rem 0 0.85rem 0;
  border-left: 2px solid color-mix(in srgb, var(--v2-accent) 45%, transparent);
  background: none;
  overflow-x: auto;
  font-family: var(--font-highlight);
  font-size: 11.5px;
  line-height: 1.7;
  color: color-mix(in srgb, var(--v2-ink) 84%, transparent);
}
.v2-term-body code {
  font-family: inherit;
  white-space: pre;
  display: block;
}
.v2-term-line {
  display: block;
  animation: v2-type 320ms ease both;
  animation-delay: calc(var(--v2-i, 0) * 70ms + 120ms);
}
.v2-term-num {
  display: inline-block;
  width: 2.4rem;
  padding-left: 0.7rem;
  color: color-mix(in srgb, var(--v2-ink) 34%, transparent);
  user-select: none;
}
.v2-term-text {
  white-space: pre;
}
.v2-term-caret {
  display: inline-block;
  width: 0.5rem;
  height: 0.9rem;
  margin-left: 2.4rem;
  vertical-align: -0.1rem;
  background: var(--v2-accent);
  animation: v2-blink 1.1s steps(1, end) infinite;
}

/* ---------------------------------------------- discipline index */
.v2-disciplines {
  display: grid;
}
.v2-disc {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: clamp(0.7rem, 1.4vw, 0.95rem) 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
  background: none;
  cursor: pointer;
  text-align: left;
  color: color-mix(in srgb, var(--v2-ink) 50%, transparent);
  transition: color 220ms ease;
}
.v2-disc:last-child {
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
}
.v2-disc:hover {
  color: var(--v2-ink);
}
.v2-disc.is-on {
  color: var(--v2-ink);
}
.v2-disc-mark {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  flex: none;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent);
  color: color-mix(in srgb, var(--v2-ink) 42%, transparent);
  transition: color 220ms ease, border-color 220ms ease;
}
.v2-disc.is-on .v2-disc-mark {
  color: var(--v2-accent);
  border-color: color-mix(in srgb, var(--v2-accent) 45%, transparent);
}
.v2-disc-main {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  flex: 1 1 auto;
  min-width: 0;
}
.v2-disc-name {
  font-family: var(--font-heading);
  font-size: clamp(1.15rem, 2vw, 1.5rem);
  line-height: 1.1;
  letter-spacing: -0.015em;
}
.v2-disc.is-on .v2-disc-name {
  font-style: italic;
}
.v2-disc-meta {
  display: inline-flex;
  align-items: baseline;
  gap: 0.4rem;
  font-family: var(--font-highlight);
  font-size: 9.5px;
  letter-spacing: 0.18em;
  color: color-mix(in srgb, var(--v2-ink) 38%, transparent);
}
.v2-disc-meta i {
  font-style: normal;
}
.v2-disc-arrow {
  flex: none;
  font-size: 0.85rem;
  color: var(--v2-accent);
  opacity: 0;
  transform: translate3d(-4px, 3px, 0);
  transition: opacity 200ms ease, transform 200ms ease;
}
.v2-disc:hover .v2-disc-arrow,
.v2-disc:focus-visible .v2-disc-arrow,
.v2-disc.is-on .v2-disc-arrow {
  opacity: 1;
  transform: none;
}
.v2-disc:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 3px;
}

/* ---------------------------------------------- fast + private */
.v2-pillar {
  display: block;
  width: 100%;
  padding: clamp(0.9rem, 1.8vw, 1.2rem) 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
  background: none;
  cursor: pointer;
  text-align: left;
  transition: padding-inline 320ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-pillar:last-child {
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
}
.v2-pillar-top {
  display: flex;
  align-items: baseline;
  gap: 0.9rem;
}
.v2-pillar-title {
  display: block;
  margin-top: 0.5rem;
  font-family: var(--font-heading);
  font-size: clamp(1.3rem, 2.6vw, 1.95rem);
  line-height: 1.12;
  letter-spacing: -0.02em;
  color: color-mix(in srgb, var(--v2-ink) 52%, transparent);
  transition: color 300ms ease;
}
.v2-pillar:hover .v2-pillar-title,
.v2-pillar[aria-current="true"] .v2-pillar-title {
  color: var(--v2-ink);
}
.v2-pillar[aria-current="true"] .v2-pillar-title {
  font-style: italic;
}
.v2-pillar:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 3px;
}
.v2-panel {
  position: relative;
  min-height: 20rem;
  display: grid;
  place-items: center;
  padding: clamp(1.5rem, 3vw, 2.5rem);
}
.v2-panel-rule {
  position: absolute;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--v2-ink) 14%, transparent) 18%,
    color-mix(in srgb, var(--v2-ink) 14%, transparent) 82%,
    transparent
  );
}
.v2-panel-rule-x {
  inset-inline: 0;
  top: 50%;
  height: 1px;
}
.v2-panel-rule-y {
  inset-block: 0;
  left: 50%;
  width: 1px;
  background: linear-gradient(
    180deg,
    transparent,
    color-mix(in srgb, var(--v2-ink) 14%, transparent) 18%,
    color-mix(in srgb, var(--v2-ink) 14%, transparent) 82%,
    transparent
  );
}
.v2-panel-field {
  position: absolute;
  left: 50%;
  top: 50%;
  width: clamp(12rem, 26vw, 18rem);
  aspect-ratio: 1 / 1;
  translate: -50% -50%;
  border-radius: 999px;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--v2-accent) 16%, transparent), transparent 74%);
  animation: v2-card-in 600ms ease both;
}
.v2-panel-body {
  position: relative;
  z-index: 1;
  max-width: 42ch;
  text-align: center;
  animation: v2-card-in 480ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-panel-title {
  margin: 1rem 0 0;
  font-family: var(--font-heading);
  font-size: clamp(1.6rem, 3.4vw, 2.5rem);
  font-weight: 400;
  line-height: 1.06;
  letter-spacing: -0.025em;
  color: var(--v2-ink);
}
.v2-panel-copy {
  margin: 1.1rem 0 0;
  font-size: 14.5px;
  line-height: 1.9;
}
.v2-panel-dots {
  display: inline-flex;
  gap: 0.35rem;
  margin-top: 1.6rem;
}
.v2-panel-dots span {
  width: 1.4rem;
  height: 2px;
  background: color-mix(in srgb, var(--v2-ink) 18%, transparent);
}
.v2-panel-dots span.is-on {
  background: var(--v2-accent);
}

/* ---------------------------------------------- cover hero (motion) *//* ---------------------------------------------- cover hero (motion) *//* ---------------------------------------------- cover hero (motion) */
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
@keyframes v2-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.8); }
}
@keyframes v2-scan {
  0% { transform: translateY(-100%); }
  60%, 100% { transform: translateY(300%); }
}
@keyframes v2-grow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
@keyframes v2-type {
  from { opacity: 0; transform: translate3d(0, 3px, 0); }
  to { opacity: 1; transform: none; }
}
@keyframes v2-blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
@keyframes v2-card-in {
  from { opacity: 0; transform: translate3d(0, 12px, 0); }
  to { opacity: 1; transform: none; }
}
@keyframes v2-tip-in {
  from { opacity: 0; transform: translate3d(0, 10px, 0); }
  to { opacity: 1; transform: none; }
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
  .v2-note,
  .v2-window-screen,
  .v2-window-live i,
  .v2-mock-bar i,
  .v2-term-line,
  .v2-term-caret,
  .v2-panel-body,
  .v2-panel-field,
  .v2-stamp,
  .v2-swash,
  .v2-swap-word {
    animation: none;
  }
  .v2-window-screen::after {
    display: none;
  }
  .v2-mask-inner {
    transform: none;
    animation: none;
  }
  .v2-swash {
    stroke-dashoffset: 0;
  }
  .v2-btn,
  .v2-row,
  .v2-ink-dot,
  .v2-specimen,
  .v2-band,
  .v2-chip,
  .v2-wash,
  .v2-note-title,
  .v2-note-open,
  .v2-disc,
  .v2-disc-mark,
  .v2-pillar,
  .v2-pillar-title,
  .v2-window-tab {
    transition: none;
  }
}
`;
