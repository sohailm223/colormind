"use client";

import "@/app/style/editorialCover.css";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BanknoteX, PackageX, UserX } from "lucide-react";
import { Kicker, SHELL } from "./EditorialPrimitives";
import BlogSection from "./BlogSection";
import FaqColumn from "./FaqColumn";
import FastPrivate from "./FastPrivate";
import Reveal from "./Reveal";
import TechMark from "./TechMarks";
import Terminal from "./Terminal";
import ToolIndex from "./ToolIndex";
import ToolFeatures from "./ToolFeatures";
import { homeFaqs } from "@/data/homeFaqs";

/* ------------------------------------------------------------------ *
 * The Second Edition cover — the front page, served at /.
 *
 * Print grammar, minimal copy: paper stock, mono kickers, hairlines replaced
 * by whitespace, and one runtime control — the reader sets the ink and the
 * whole page re-typesets through CSS variables. The cover itself carries the
 * motion: a masked headline reveal, a drawn swash, a cycling word, a turning
 * stamp and two ink washes that follow the pointer. The cover leads with
 * featured tools rather than colour swatches — running inside a mock browser
 * window that carries them as its own tabs — and the tips index near the foot
 * swaps discipline without leaving the page.
 * ------------------------------------------------------------------ */

/*
 * The page palette. This was a switchable set of editions surfaced by a
 * "Set the ink" section on the homepage. That section is gone, so sage is now
 * simply the edition the page wears; the others live in git history.
 */
const PAGE_THEME = {
  id: "sage",
  name: "Sage Press",
  paper: "#F6F3EE",
  ink: "#151310",
  accent: "#5D6A4A",
};

const CATEGORY_ORDER = ["Image", "Color", "Design", "Security", "Developer", "Text", "Tools"];

/* The index plate is one dark surface carrying the active ink's primary
   shade (see --v2-plate below), not a different hue per tool. */

/* The featured tools, in order. Copy stays close to what each tool actually does. */
const FLAGSHIP_META = [
  { slug: "image-optimizer", label: "Image Optimizer" },
  { slug: "color-palette", label: "Color Palette" },
  { slug: "gradient-generator", label: "Gradient Generator" },
  { slug: "filedrops", label: "FileDrops" },
];

const TOOL_CATEGORIES = [
  {
    title: "Image tools",
    description: "Optimize, resize, convert, and download images.",
    href: "/tools/categories/image-studio",
  },
  {
    title: "Color & palettes",
    description: "Find color names, build palettes, and check contrast.",
    href: "/tools/categories/colour-design",
  },
  {
    title: "Design tools",
    description: "Create and animate CSS gradients.",
    href: "/tools/categories/design",
  },
  {
    title: "Developer tools",
    description: "Compare code and review changes in your browser.",
    href: "/tools/categories/developer",
  },
  {
    title: "Security & sharing",
    description: "Generate passwords and share files with expiring links.",
    href: "/tools/categories/security-productivity",
  },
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

/* Desk notes, not endorsements: each one is checkable against the code that
   ships. No invented names, no borrowed quotes. */
const NOTES = [
  {
    caption: "Image compression",
    body: "Shrink a photo to a fraction of its weight and still ship it sharp. PNG, JPG, WebP and AVIF, up to 20 images at once, each one compared side by side against the original before you download it.",
    href: "/tools/image-optimizer",
    linkLabel: "Compress an image",
    word: "Lighter",
  },
  {
    caption: "File sharing",
    body: "Send a 5 GB file without an account and without an inbox limit. Recipients get a link, a six-digit key they can be read out loud, or a QR code that opens the download straight on a phone.",
    href: "/tools/filedrops",
    linkLabel: "Send a file",
    word: "Share",
  },
  {
    caption: "Where your files go",
    body: "Resizing, colour work, CSS gradient building, diffing and password generation stay in the tab. Image uploads are streamed through a private temporary working directory for encoding, then removed after the response. Files you deliberately share through FileDrops are the only files kept beyond processing.",
    href: "/privacy",
    linkLabel: "Read our privacy approach",
    word: "Private",
  },
];

/*
 * The three promises the hero used to bury as a trailing clause of the
 * paragraph. Each icon carries its own negation stroke (UserX, BanknoteX,
 * PackageX), so the row reads as "none of these" without any decoration
 * drawn on top of the glyphs.
 */
const HERO_PROMISES = [
  { icon: UserX, label: "No account", aside: "Nothing to sign up for" },
  { icon: BanknoteX, label: "No payment", aside: "Every tool is free" },
  { icon: PackageX, label: "Nothing to install", aside: "Runs in the tab" },
];

const pad = (n) => String(n).padStart(2, "0");


function SectionHead({ title, aside, lede }) {
  return (
    <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
      <div>
        <Kicker>{aside}</Kicker>
        <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
          {title}
        </h2>
      </div>
      {lede ? <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">{lede}</p> : null}
    </div>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" />
    </svg>
  );
}

/*
 * Small, static product previews inside the hero's light paper window. The
 * Gradient Generator is selected on first paint; visitors can switch tools.
 */
function ToolPreview({ slug }) {
  const file = "font-body text-[15px] text-[var(--s-ink)]";
  const badge =
    "flex-none rounded-full bg-[color-mix(in_srgb,var(--s-accent)_16%,transparent)] px-3 py-1 text-[15px] font-semibold text-[var(--s-accent)]";
  const thumbnail = (
    <span
      className="relative h-10 w-10 flex-none overflow-hidden rounded-[7px] ring-1 ring-inset ring-[color-mix(in_srgb,var(--s-ink)_18%,transparent)]"
      style={{ background: "linear-gradient(135deg, #e7e4d8, #b7c3aa 55%, #748365)" }}
    >
      <span className="absolute bottom-1 right-1 h-2 w-2 rounded-[2px] bg-[color-mix(in_srgb,var(--s-ink)_45%,transparent)]" />
    </span>
  );

  if (slug === "color-palette") {
    const palette = ["#4F46E5", "#7C3AED", "#EC4899", "#F97316", "#FBBF24"];
    return (
      <div className="grid gap-4 font-highlight text-[15px] text-[var(--s-muted)]">
        <div className="flex h-24 overflow-hidden rounded-[0.85rem] ring-1 ring-black/10">
          {palette.map((hex) => (
            <div key={hex} style={{ backgroundColor: hex }} className="flex-1 flex flex-col justify-end p-2 text-[11px] font-mono text-white font-bold drop-shadow">
              {hex}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-[13px] text-[var(--s-faint)]">
          <span>5-Color Harmonic Palette</span>
          <span className="font-semibold text-[var(--s-accent)]">WCAG Pass AAA</span>
        </div>
      </div>
    );
  }

  if (slug === "gradient-generator") {
    return (
      <div className="v2-gradient-mock">
        <div
          className="v2-gradient-mock-canvas"
          style={{ backgroundImage: "linear-gradient(135deg, #596447 0%, #9BAA8A 35%, #E1DCD0 68%, #EBCFB6 100%)" }}
        >
          <span className="v2-gradient-mock-orbit" aria-hidden="true" />
          <span className="v2-gradient-mock-sun" aria-hidden="true" />
          <span className="v2-gradient-mock-canvas-label">Sage Horizon</span>
        </div>
        <div className="v2-gradient-mock-toolbar">
          <span className="v2-gradient-mock-mode">Linear gradient <strong>125°</strong></span>
          <div className="v2-gradient-mock-swatches" aria-hidden="true">
            {["#596447", "#9BAA8A", "#E1DCD0", "#EBCFB6"].map((color) => (
              <span key={color} style={{ backgroundColor: color }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === "filedrops") {
    return (
      <div className="grid gap-4 font-highlight text-[15px] text-[var(--s-muted)]">
        <div className="flex items-center gap-3 rounded-[0.85rem] border border-[color-mix(in_srgb,var(--s-ink)_10%,transparent)] bg-white/70 px-3.5 py-3">
          {thumbnail}
          <div className="min-w-0 flex-1">
            <span className={`${file} block truncate`}>brand-guide.pdf</span>
            <span className="mt-1 block text-[15px] text-[var(--s-faint)]">3.2 MB</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-[0.85rem] border border-[color-mix(in_srgb,var(--s-accent)_28%,transparent)] bg-[color-mix(in_srgb,var(--s-accent)_7%,white)] px-4 py-3">
          <span className="min-w-0 truncate text-[15px] text-[var(--s-ink)]">PixHolm.com/f/8Kq2Rt</span>
          <span className={badge}>Copy link</span>
        </div>
        <p className="m-0 text-[15px] text-[var(--s-faint)]">Link expires in 3 days.</p>
      </div>
    );
  }

  if (slug === "password-generator") {
    return (
      <div className="grid gap-5 font-highlight text-[15px]">
        <div className="flex items-center justify-between gap-3 rounded-[0.85rem] border border-[color-mix(in_srgb,var(--s-accent)_28%,transparent)] bg-[color-mix(in_srgb,var(--s-accent)_7%,white)] px-4 py-4">
          <span className="min-w-0 flex-1 truncate font-body text-[16px] tracking-[0.08em] text-[var(--s-ink)] tabular-nums">
            Tf7#kQ2p!Wm9
          </span>
          <span className={badge}>Copy</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[15px] text-[var(--s-faint)]">Strength</span>
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3].map((index) => (
              <span key={index} className="h-1.5 flex-1 rounded-full bg-[var(--s-accent)]" />
            ))}
          </div>
          <strong className="text-[15px] text-[var(--s-accent)]">Strong</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 font-highlight text-[15px] text-[var(--s-muted)]">
      <div className="relative flex h-[9rem] overflow-hidden rounded-[0.85rem] bg-gradient-to-br from-[#e9e5da] via-[#d2ddc7] to-[#7e916d]">
        <span className="pointer-events-none absolute -left-5 -top-8 h-24 w-24 rounded-full bg-[#fff1c9]/80 blur-[1px]" />
        <span className="pointer-events-none absolute right-8 top-5 h-20 w-20 rounded-full bg-[#cce4cf]/80" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#819b78]/70 to-transparent" />
        <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/75" />
        <span className="relative z-10 mb-2 ml-2 mt-auto rounded-full bg-white/75 px-2.5 py-1 text-[15px] uppercase tracking-[0.15em] text-[#344139]">
          Original
        </span>
        <span className="relative z-10 mb-2 ml-auto mr-2 mt-auto rounded-full bg-white/75 px-2.5 py-1 text-[15px] uppercase tracking-[0.15em] text-[#344139]">
          Optimized
        </span>
      </div>
      <div className="flex items-center gap-3">
        {thumbnail}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <span className={`${file} truncate`}>hero-shot.png</span>
            <span className={badge}>−72%</span>
          </div>
          <p className="mt-1 m-0 text-[15px] text-[var(--s-faint)]">2.4 MB → 486 KB · WebP</p>
          <span className="mt-2 block h-[3px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--s-ink)_14%,transparent)]">
            <span className="block h-full w-[72%] rounded-full bg-[var(--s-accent)]" />
          </span>
        </div>
      </div>
    </div>
  );
}

export default function EditorialCover({ tools = [], specimens = {}, tipCategories = [], posts = [] }) {
  const [tipSlug, setTipSlug] = useState(tipCategories[0]?.slug || "");
  const [activeSlug, setActiveSlug] = useState(tools[0]?.slug || "");
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const theme = PAGE_THEME;

  const ordered = useMemo(() => {
    const rank = (tool) => {
      const index = CATEGORY_ORDER.indexOf(tool.category);
      return index === -1 ? CATEGORY_ORDER.length : index;
    };
    return [...tools].filter((tool) => tool.href).sort((a, b) => rank(a) - rank(b));
  }, [tools]);

  const activeTip = tipCategories.find((category) => category.slug === tipSlug) || tipCategories[0];

  const featuredTools = useMemo(
    () =>
      FLAGSHIP_META.map((meta) => {
        const tool = tools.find((item) => item.slug === meta.slug);
        return tool?.href ? { ...meta, href: tool.href } : null;
      }).filter(Boolean),
    [tools],
  );

  useEffect(() => {
    if (featuredTools.length < 2) return undefined;
    const timer = window.setInterval(
      () => setFeaturedIndex((current) => (current + 1) % featuredTools.length),
      4200,
    );
    return () => window.clearInterval(timer);
  }, [featuredTools.length]);

  const featuredTool = featuredTools[featuredIndex] || featuredTools[0];

  const active = ordered.find((tool) => tool.slug === activeSlug) || ordered[0];


  /* One dark plate for every tool: the site's dark box carrying the active
     ink's primary shade, and the shade lifted light enough to read on it. */
  const rootStyle = {
    "--v2-paper": theme.paper,
    "--v2-ink": theme.ink,
    "--v2-accent": theme.accent,
    "--v2-plate": `color-mix(in srgb, ${theme.accent} 22%, #25251e)`,
    "--v2-plate-ink": theme.paper,
    "--v2-plate-shade": `color-mix(in srgb, ${theme.accent} 45%, ${theme.paper})`,
    backgroundColor: theme.paper,
    color: theme.ink,
  };

  return (
    <div className="v2-root homepage-borderless relative isolate overflow-x-clip" style={rootStyle}>
      {/* ------------------------------------------------ homepage hero */}
      <section className="v2-hero  pt-30 relative z-[1]" aria-labelledby="home-hero-title">
        <div className="v2-hero-atmosphere" aria-hidden="true">
          <span className="v2-hero-ghost">PIX/HOLM</span>
          <span className="v2-hero-coordinate">22.5726° N · 88.3639° E</span>
          <span className="v2-hero-proof">BROWSER MADE<br />HUMAN FINISHED</span>
          <span className="v2-hero-cross">+</span>
          <span className="v2-hero-palette">
            <i /><i /><i /><i />
          </span>
        </div>
        <div className={`${SHELL} relative z-[1]`}>
          <div className="v2-hero-layout">
            <div className="v2-hero-copy">
              <div className="v2-hero-kicker">
                <span className="v2-hero-kicker-mark" aria-hidden="true" />
                <span>THE CREATIVE BROWSER WORKBENCH</span>
                {/* <span className="v2-hero-kicker-divider" aria-hidden="true">/</span> */}
                {/* <span className="v2-hero-kicker-soft">ISSUE 01 — PIXHOLM</span> */}
              </div>

              <h1 id="home-hero-title" className="v2-hero-title">
                <span>Turn rough ideas</span>
                <span className="v2-hero-title-accent">into <em>sharp</em>, useful</span>
                <span>digital things.</span>
              </h1>

              <div className="v2-hero-lower">
                <div className="v2-hero-intro">
                  <p className="v2-hero-description">
                    A beautifully focused collection for the messy middle of making—compress the heavy, resize the awkward, discover the right color, shape a gradient, compare code, and send the finished thing.
                  </p>

                  <p className="v2-hero-privacy">
                    <span className="v2-hero-privacy-mark" aria-hidden="true">✓</span>
                    Start instantly. No account, no payment, and nothing quietly stored behind your back.
                  </p>

                  <div className="v2-hero-actions">
                    <Link href="/tools" className="v2-hero-primary">
                      Enter the toolkit <span aria-hidden="true">↗</span>
                    </Link>
                    <Link href="/tools/image-optimizer" className="v2-hero-secondary">
                      Start with an image <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>

                <div className="v2-hero-edition" aria-live="polite" aria-label={`Featured tool: ${featuredTool?.label || "Explore tools"}`}>
                  <span className="v2-hero-edition-sheet v2-hero-edition-sheet-a" aria-hidden="true" />
                  <span className="v2-hero-edition-sheet v2-hero-edition-sheet-b" aria-hidden="true" />
                  <div key={featuredTool?.slug || "tools"} className="v2-hero-edition-content">
                    <span className="v2-hero-edition-kicker">FEATURED TOOL</span>
                    <span className="v2-hero-edition-name">{featuredTool?.label || "Explore Tools"}</span>
                    <Link href={featuredTool?.href || "/tools"} className="v2-hero-edition-link">
                      Explore tool <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                  <div className="v2-hero-edition-dots" aria-label="Choose featured tool">
                    {featuredTools.map((tool, index) => (
                      <button
                        key={tool.slug}
                        type="button"
                        className={index === featuredIndex ? "is-active" : ""}
                        aria-label={`Show ${tool.label}`}
                        aria-pressed={index === featuredIndex}
                        onClick={() => setFeaturedIndex(index)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <ul className="v2-hero-promises" aria-label="What to expect">
                {HERO_PROMISES.map((promise) => {
                  const Icon = promise.icon;
                  return (
                    <li key={promise.label}>
                      <span className="v2-hero-promise-icon">
                        <Icon className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                      <span className="v2-hero-promise-text">
                        <span className="v2-hero-promise-label">{promise.label}</span>
                        <span className="v2-hero-promise-aside">{promise.aside}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

        </div>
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
      </section>

      {/* ------------------------------------------------ tool categories */}
      <section
        id="tool-types"
        className="relative z-[1] overflow-hidden bg-[color-mix(in_srgb,var(--v2-ink)_84%,var(--v2-accent))] py-[var(--v2-gutter,2.6rem)] text-[var(--v2-paper)]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-[10%] -top-[55%] h-[36rem] w-[36rem] rounded-full bg-[var(--v2-accent)] opacity-25 blur-3xl"
        />

        <div className={`${SHELL} relative`}>
          <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
            <div>
              <span className="font-highlight text-[15px] uppercase leading-none tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-accent)_55%,var(--v2-paper))]">
                What&apos;s in the toolkit
              </span>
              <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[var(--v2-paper)]">
                Explore by tool type
              </h2>
            </div>
            <div className="lg:pb-2">
              <p className="max-w-[48ch] text-[15.5px] leading-[1.9] text-[color-mix(in_srgb,var(--v2-paper)_70%,transparent)]">
                Find the right kind of help for images, color, design, development, security, and file sharing.
              </p>
              <Link
                href="/tools"
                className="mt-4 inline-flex items-center gap-3 font-highlight text-[12px] uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-accent)_52%,var(--v2-paper))] transition-[gap,color] duration-200 hover:gap-5 hover:text-[var(--v2-paper)]"
              >
                Browse every tool <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <Reveal>
            <ul className="grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {TOOL_CATEGORIES.map(({ title, description, href }, index) => (
                <li key={title} className="min-w-0">
                  <Link
                    href={href}
                    className="group relative flex h-full min-h-[13rem] flex-col overflow-hidden rounded-[1.15rem] bg-white/[0.055] p-5 transition-[background-color,transform] duration-300 hover:-translate-y-1 hover:bg-[color-mix(in_srgb,var(--v2-accent)_24%,transparent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--v2-paper)]"
                  >
                    {/* <span className="font-highlight text-[10px] tracking-[0.2em] text-[color-mix(in_srgb,var(--v2-paper)_38%,transparent)]">
                      0{index + 1}
                    </span> */}
                    <span className="mt-auto font-heading text-[clamp(1.4rem,2vw,1.85rem)] leading-[1.02] text-[var(--v2-paper)] transition-transform duration-300 group-hover:-translate-y-1">
                      {title}
                    </span>
                    <span className="mt-3 max-w-[30ch] text-[14px] leading-6 text-[color-mix(in_srgb,var(--v2-paper)_68%,transparent)]">
                      {description}
                    </span>
                    <span className="mt-5 inline-flex items-center gap-2 font-highlight text-[10px] uppercase tracking-[0.16em] text-[color-mix(in_srgb,var(--v2-accent)_45%,var(--v2-paper))] transition-[gap,color] duration-200 group-hover:gap-4 group-hover:text-[var(--v2-paper)]">
                      Explore <span aria-hidden="true">↗</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ fast + private */}
      <FastPrivate />

      {/* ------------------------------------------------ the index */}
      <section id="index" className="v2-section relative z-[1] scroll-mt-28">
        <div className={SHELL}>
          <SectionHead
            title="Browse the toolkit"
            aside="Find a tool by discipline"
            lede="Explore image, color, design, security, sharing, and developer tools. Each line carries the details you need, and the preview updates as you browse."
          />
          <ToolIndex tools={ordered} specimens={specimens} active={active} onActivate={setActiveSlug} />
        </div>
      </section>

      {/* ------------------------------------------------ every feature */}
      <ToolFeatures />

      {/* ------------------------------------------------ testimonials */}
      <section className="v2-section relative z-[1]">
        <div className={SHELL}>
          <SectionHead
            title="Free browser tools, and how they behave"
            aside="Three things that hold for every tool here"
            lede="Short desk notes rather than endorsements — each one can be checked against the tools themselves."
          />
          <div className="v2-note-grid grid gap-4 lg:grid-cols-3">
            {NOTES.map((note, index) => (
              <Reveal
                key={note.caption}
                delay={index * 80}
                className="h-full"
              >
                <figure
                  className={`v2-note-card group relative isolate flex h-full min-h-[27rem] flex-col overflow-hidden p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-8 ${
                    index === 0
                      ? "bg-[color-mix(in_srgb,var(--v2-ink)_88%,var(--v2-accent))] text-[var(--v2-paper)]"
                      : index === 1
                        ? "bg-[color-mix(in_srgb,var(--v2-accent)_18%,var(--v2-paper))] text-[var(--v2-ink)]"
                        : "bg-[#d7b47b] text-[var(--v2-ink)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 top-12 -z-10 font-heading text-[clamp(5rem,8vw,8rem)] leading-none tracking-[-0.08em] opacity-[0.07] transition-transform duration-700 group-hover:-translate-x-3"
                  >
                    {note.word}
                  </span>
                  <figcaption className={`font-highlight text-[11px] uppercase tracking-[0.22em] ${index === 0 ? "text-[color-mix(in_srgb,var(--v2-accent)_45%,var(--v2-paper))]" : "text-[color-mix(in_srgb,var(--v2-ink)_55%,transparent)]"}`}>
                    {note.caption}
                  </figcaption>
                  <div aria-hidden="true" className="mt-8 h-px w-12 bg-current opacity-30 transition-[width] duration-500 group-hover:w-24" />
                  <blockquote className="mt-auto max-w-[34ch] pt-16 font-heading text-[clamp(1.4rem,1.8vw,1.75rem)] leading-[1.18] tracking-[-0.025em]">
                    {note.body}
                  </blockquote>
                  <Link
                    href={note.href}
                    className={`mt-8 inline-flex w-fit items-center gap-3 font-highlight text-[11px] uppercase tracking-[0.16em] transition-[gap,color] duration-200 hover:gap-5 ${
                      index === 0 ? "text-[var(--v2-paper)]" : "text-[var(--v2-ink)]"
                    }`}
                  >
                    {note.linkLabel} <span aria-hidden="true">↗</span>
                  </Link>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ pro tips */}
      {activeTip ? (
        <section
          id="tips"
          className="relative z-[1] scroll-mt-28 bg-[var(--v2-ink)] py-[var(--v2-gutter,2.6rem)] text-[var(--v2-paper)]"
          style={{ "--v2-term-ink": "var(--v2-paper)" }}
        >
          <div className={SHELL}>
            <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
              <div>
                <span className="font-highlight text-[15px] uppercase leading-none tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                  Notes from the knowledge base
                </span>
                <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[var(--v2-paper)]">
                  Pro tips, by discipline
                </h2>
              </div>
              <p className="max-w-[48ch] text-[15.5px] leading-[1.9] text-[color-mix(in_srgb,var(--v2-paper)_70%,transparent)] lg:pb-2">
                Hand-written notes on the disciplines behind the tools — one long read and two short ones per shelf,
                with the code printed as a terminal.
              </p>
            </div>

            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] lg:items-start lg:gap-14">
              <div className="lg:sticky lg:top-[110px] lg:self-start">
                {/* Phones get the six shelves as a tab strip: the notes are on the
                    first screen instead of six ruled rows below the fold. The
                    desktop column keeps the ruled list. */}
                <div
                  aria-label="Pro tip disciplines"
                  role="tablist"
                  className="-mx-0.5 flex w-full gap-2 overflow-x-auto pb-1 thin-scroll lg:hidden"
                >
                  {tipCategories.map((category) => (
                    <button
                      key={category.slug}
                      type="button"
                      role="tab"
                      aria-selected={category.slug === activeTip.slug}
                      onClick={() => setTipSlug(category.slug)}
                      className={`shrink-0 rounded-full border px-4 py-2.5 font-highlight text-sm uppercase tracking-normal transition-colors ${
                        category.slug === activeTip.slug
                          ? "border-transparent bg-[var(--v2-paper)] text-[var(--v2-ink)]"
                          : "border-white/15 text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]"
                      }`}
                    >
                      {category.name}
                      <span className="opacity-60">{category.count}</span>
                    </button>
                  ))}
                </div>

                <nav className="hidden lg:block" aria-label="Pro tip disciplines">
                {tipCategories.map((category) => {
                  const isOn = category.slug === activeTip.slug;
                  return (
                    <button
                      key={category.slug}
                      type="button"
                      onClick={() => setTipSlug(category.slug)}
                      aria-pressed={isOn}
                      className={`group flex w-full items-center gap-3.5 border-t border-white/10 py-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--v2-accent)] ${
                        isOn
                          ? "text-[var(--v2-paper)]"
                          : "text-[color-mix(in_srgb,var(--v2-paper)_45%,transparent)] hover:text-[var(--v2-paper)]"
                      }`}
                    >
                      <span
                        className={`grid h-10 w-10 flex-none place-items-center rounded-full border transition-colors duration-200 ${
                          isOn
                            ? "border-[color-mix(in_srgb,var(--v2-accent)_60%,transparent)] text-[var(--v2-accent)]"
                            : "border-white/10 text-[color-mix(in_srgb,var(--v2-paper)_45%,transparent)]"
                        }`}
                      >
                        <TechMark name={category.slug} className="h-6 w-6" />
                      </span>
                      <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                        <span className={`font-heading text-[clamp(1.15rem,2vw,1.5rem)] leading-[1.1] tracking-[-0.015em] ${isOn ? "italic" : ""}`}>
                          {category.name}
                        </span>
                        {/* <span className="font-highlight text-[15px] tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-paper)_40%,transparent)]">
                          {category.count}
                        </span> */}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex-none text-[15px] text-[var(--v2-accent)] transition ${
                          isOn ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                        }`}
                      >
                        ↗
                      </span>
                    </button>
                  );
                })}
                <div className="border-t border-white/10" />
                </nav>

                <div className="mt-6">
                <p className="max-w-[36ch] text-[15px] leading-[1.9] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                  {activeTip.summary}
                </p>
                <a
                  href={activeTip.href}
                  className="mt-4 inline-block text-[15px] font-semibold tracking-[0.1em] text-[var(--v2-paper)] underline decoration-white/30 underline-offset-[7px] transition-colors hover:text-[var(--v2-accent)] hover:decoration-current"
                >
                  {activeTip.name} knowledge base ↗
                </a>
                </div>
              </div>

              <div key={activeTip.slug} role="tabpanel" className="mt-0 grid gap-5 focus-visible:outline-none">
                {/* ---------------- one long read */}
                {activeTip.tips[0] ? (
                  <article className="motion-safe:animate-[type-in_520ms_cubic-bezier(0.16,1,0.3,1)_both] rounded-[8px] border border-white/10 bg-white/[0.04] p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-3.5">

                      <span className="rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_22%,transparent)] px-2.5 py-1 font-highlight text-[15px] uppercase tracking-[0.18em] text-[var(--v2-paper)]">
                        {activeTip.tips[0].level}
                      </span>
                      <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
                      <a
                        href={activeTip.href}
                        className="inline-flex items-center gap-1.5 font-highlight text-[15px] uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-paper)_60%,transparent)] transition-colors hover:text-[var(--v2-accent)]"
                      >
                        Read the guide
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>

                    <h3 className="mt-5 font-heading text-[clamp(1.7rem,3.4vw,2.6rem)] font-normal leading-[1.08] tracking-[-0.02em] text-[var(--v2-paper)]">
                      <a href={activeTip.href} className="transition-colors hover:text-[var(--v2-accent)]">
                        {activeTip.tips[0].title}
                      </a>
                    </h3>
                    <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.9] text-[color-mix(in_srgb,var(--v2-paper)_70%,transparent)]">
                      {activeTip.tips[0].description}
                    </p>

                    {activeTip.tips[0].code ? (
                      <Terminal code={activeTip.tips[0].code} label={`${activeTip.slug} · snippet`} />
                    ) : null}
                  </article>
                ) : null}

                {/* ---------------- two short ones */}
                <div className="grid gap-5 sm:grid-cols-2">
                  {activeTip.tips.slice(1, 3).map((tip, index) => (
                    <article
                      key={tip.title}
                      className="motion-safe:animate-[type-in_520ms_cubic-bezier(0.16,1,0.3,1)_both] rounded-[8px] border border-white/[0.07] p-5 transition-colors duration-200 hover:border-[color-mix(in_srgb,var(--v2-accent)_45%,transparent)]"
                      style={{ animationDelay: `${(index + 1) * 110}ms` }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-highlight text-[15px] tracking-[0.12em] text-[color-mix(in_srgb,var(--v2-paper)_45%,transparent)]">
                          {String(index + 2).padStart(2, "0")}
                        </span>
                        <span className="font-highlight text-[15px] uppercase tracking-[0.2em] text-[var(--v2-accent)]">
                          {tip.level}
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
                      </div>
                      <h3 className="mt-3.5 font-heading text-[clamp(1.15rem,2vw,1.45rem)] font-normal leading-[1.14] tracking-[-0.015em] text-[var(--v2-paper)]">
                        <a href={activeTip.href} className="transition-colors hover:text-[var(--v2-accent)]">
                          {tip.title}
                        </a>
                      </h3>
                      <p className="mt-3 text-[15px] leading-[1.8] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                        {tip.description}
                      </p>
                      {tip.code ? <Terminal code={tip.code} label={activeTip.slug} /> : null}
                    </article>
                  ))}
                </div>

                <Link
                  href="/pro-tips"
                  className="mt-2 inline-flex w-fit items-center border-b border-white/25 pb-1 font-highlight text-[15px] uppercase tracking-[0.2em] text-[var(--v2-paper)] transition-colors hover:border-[var(--v2-accent)] hover:text-[var(--v2-accent)]"
                >
                  Browse the knowledge base
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------ questions */}
      <section
        id="questions"
        className="v2-section relative z-[1] scroll-mt-28 bg-[color-mix(in_srgb,var(--v2-accent)_10%,var(--v2-paper))]"
      >
        <div className={SHELL}>


          <div className="grid gap-10 rounded-[2rem]  px-6  sm:p-8 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,1.66fr)] lg:gap-20 lg:px-20">
            <div className="lg:sticky lg:top-[110px] lg:self-start">
              <Kicker>The short answers</Kicker>
              <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
                Frequently Asked Questions
              </h2>
            <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2 mt-5">
              Ten things people ask before they start, answered properly rather than briefly. Still curious after these? The contact page reaches a person,
              not a ticket queue.
            </p>
            </div>

            <FaqColumn faqs={homeFaqs} columns={2} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ the blog */}
      <BlogSection posts={posts} />

    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Only what Tailwind can't express: inkable surfaces, the marquee,
 * print grain, the plate and prose. Shared with the child sections above,
 * which live in the same client tree.
 * ------------------------------------------------------------------ */

