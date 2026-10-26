"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BanknoteX, PackageX, UserX } from "lucide-react";
import { Kicker, Numeral, SHELL } from "./EditorialPrimitives";
import BlogSection from "./BlogSection";
import FaqColumn from "./FaqColumn";
import FastPrivate from "./FastPrivate";
import Reveal from "./Reveal";
import TechMark from "./TechMarks";
import Terminal from "./Terminal";
import ToolIndex from "./ToolIndex";
import ToolFeatures from "./ToolFeatures";
import { LIVE_TOOLS } from "@/data/tools";
import { homeFaqs } from "@/data/homeFaqs";

/* ------------------------------------------------------------------ *
 * The Second Edition cover — the front page, served at /.
 *
 * Print grammar, minimal copy: paper stock, mono kickers, hairlines replaced
 * by whitespace, and one runtime control — the reader sets the ink and the
 * whole page re-typesets through CSS variables. The cover itself carries the
 * motion: a masked headline reveal, a drawn swash, a cycling word, a turning
 * stamp and two ink washes that follow the pointer. The cover leads with the
 * three flagship tools rather than colour swatches — running inside a mock
 * browser window that carries them as its own tabs — and the tips index near
 * the foot swaps discipline without leaving the page.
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
  {
    slug: "gradient-generator",
    label: "Gradient Generator",
    tag: "CSS gradients",
    role: "Build layered CSS gradients, animate them, and copy clean code for your site.",
  },
  {
    slug: "image-optimizer",
    label: "Image Optimizer",
    tag: "Image workflow",
    role: "Compress, resize or convert an image without an account.",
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
  [String(LIVE_TOOLS.length), "Live tools, all free"],
  [String(new Set(LIVE_TOOLS.map((tool) => tool.category)).size), "Disciplines: image, colour, design, security and code"],
  ["0", "Accounts needed to start"],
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

/* Desk notes, not endorsements: each one is checkable against the code that
   ships. No invented names, no borrowed quotes. */
const NOTES = [
  {
    caption: "Image compression",
    body: "Shrink a photo to a fraction of its weight and still ship it sharp. PNG, JPG, WebP and AVIF, up to 20 images at once, each one compared side by side against the original before you download it.",
  },
  {
    caption: "File sharing",
    body: "Send a 5 GB file without an account and without an inbox limit. Recipients get a link, a six-digit key they can be read out loud, or a QR code that opens the download straight on a phone.",
  },
  {
    caption: "Where your files go",
    body: "Resizing, colour work, CSS gradient building, diffing and password generation stay in the tab. The image encoders run on our server, in memory, and keep nothing after the response. Files you deliberately save are the only ones stored.",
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
  const file = "font-body text-[13.5px] text-[var(--s-ink)]";
  const badge =
    "flex-none rounded-full bg-[color-mix(in_srgb,var(--s-accent)_20%,transparent)] px-2 py-0.5 text-[10px] tracking-[0.1em] text-[var(--s-accent)]";
  const foot =
    "flex flex-wrap justify-between gap-x-4 gap-y-1 text-[10.5px] text-[var(--s-faint)]";

  /* A tiny stand-in for the file's own thumbnail: two overlapping tints, so
     the row reads as a real file rather than a filename on its own. */
  const gap = (
    <span
      className="relative h-9 w-9 flex-none overflow-hidden rounded-[5px] ring-1 ring-inset ring-[color-mix(in_srgb,var(--s-ink)_18%,transparent)]"
      style={{
        background:
          "linear-gradient(135deg, #f6d4bd, #f4b5a8 55%, #a8ccb3)",
      }}
    >
      <span className="absolute bottom-1 right-1 h-2 w-2 rounded-[2px] bg-[color-mix(in_srgb,var(--s-ink)_45%,transparent)]" />
    </span>
  );

  if (slug === "gradient-generator") {
    return (
      <div className="v2-gradient-mock font-highlight text-[12px] text-[var(--s-muted)]">
        <div className="v2-gradient-mock-head">
          <span>CSS GRADIENT</span>
          <span className={badge}>Linear</span>
        </div>
        <div
          className="v2-gradient-mock-canvas"
          style={{ backgroundImage: "linear-gradient(120deg, #FFD3A5 0%, #FD6585 100%)" }}
        >
          <span className="v2-gradient-mock-canvas-label">Peach Sunrise</span>
          <span className="v2-gradient-mock-copy">Copy CSS <span aria-hidden="true">↗</span></span>
        </div>
        <div className="v2-gradient-mock-stops">
          <span className="v2-gradient-mock-swatch" style={{ backgroundColor: "#FFD3A5" }} />
          <span>#FFD3A5</span>
          <span className="v2-gradient-mock-swatch" style={{ backgroundColor: "#FD6585" }} />
          <span>#FD6585</span>
          <span className="v2-gradient-mock-angle">CSS READY</span>
        </div>
        <div className={foot}>
          <span>CSS ready to copy</span>
          <span>Preview updates live</span>
        </div>
      </div>
    );
  }

  if (slug === "filedrops") {
    return (
      <div className="grid gap-2.5 font-highlight text-[12px] text-[var(--s-muted)]">
        <div className="flex items-center gap-3">
          <span className={file}>brand-guide.pdf</span>
          <span className={`ml-auto ${badge}`}>3.2 MB</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={file}>cover-shoot.zip</span>
          <span className={`ml-auto ${badge} opacity-60`}>48 MB</span>
        </div>

        {/* the link, given the weight of the thing you actually came for */}
        <div className="mt-1 flex items-center justify-between gap-3 rounded-[7px] border border-[color-mix(in_srgb,var(--s-accent)_30%,transparent)] bg-[color-mix(in_srgb,var(--s-accent)_8%,transparent)] px-3.5 py-3">
          <span className="truncate text-[12px] text-[var(--s-ink)]">
            PixHolm.com/f/8Kq2Rt
          </span>
          <span className="flex-none rounded-full bg-[var(--s-accent)] px-2.5 py-1 text-[9.5px] uppercase tracking-[0.16em] text-[#101310]">
            Copy link
          </span>
        </div>

        {/* the six-digit key, which is the other half of how a drop travels */}
        <div className="mt-1 flex items-center justify-between gap-3">
          <span className="font-highlight text-[10px] uppercase tracking-[0.2em] text-[var(--s-faint)]">
            Receive key
          </span>
          <span className="flex gap-1" aria-hidden="true">
            {["7", "4", "9", "1", "5", "0"].map((d, i) => (
              <span
                key={i}
                className="grid h-6 w-5 place-items-center rounded-[4px] border border-[color-mix(in_srgb,var(--s-ink)_14%,transparent)] bg-[color-mix(in_srgb,var(--s-ink)_5%,transparent)] text-[11px] tabular-nums text-[var(--s-ink)]"
              >
                {d}
              </span>
            ))}
          </span>
        </div>

        <div className={foot}>
          <span>Expires in 3 days</span>
          <span>or after 3 downloads</span>
        </div>
      </div>
    );
  }

  if (slug === "password-generator") {
    return (
      <div className="grid gap-3 font-highlight text-[12px]">
        <div className="flex items-center justify-between gap-3 rounded-[7px] border border-[color-mix(in_srgb,var(--s-accent)_30%,transparent)] bg-[color-mix(in_srgb,var(--s-accent)_8%,transparent)] px-3.5 py-3">
          <span className="text-[16px] tracking-[0.08em] text-[var(--s-ink)] tabular-nums">
            Tf7#kQ2p!Wm9
          </span>
          <span className="flex-none rounded-full bg-[var(--s-accent)] px-2.5 py-1 text-[9.5px] uppercase tracking-[0.16em] text-[#101310]">
            Copy
          </span>
        </div>

        {/* the strength meter, labelled the way the tool labels it */}
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className={`h-1.5 flex-1 origin-left motion-safe:animate-grow-x rounded-full ${
                index < 4
                  ? "bg-[var(--s-accent)]"
                  : "bg-[color-mix(in_srgb,var(--s-ink)_12%,transparent)]"
              }`}
              style={{ animationDelay: `${index * 90}ms` }}
            />
          ))}
          <span className="flex-none font-highlight text-[10px] uppercase tracking-[0.18em] text-[var(--s-accent)]">
            Strong
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["12 characters", "Symbols", "Ambiguous off"].map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-[color-mix(in_srgb,var(--s-ink)_12%,transparent)] px-2 py-0.5 text-[10px] text-[var(--s-faint)]"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className={foot}>
          <span>Generated in this tab</span>
          <span>Kept in the Vault</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 font-highlight text-[12px] text-[var(--s-muted)]">
      {/* A quiet before/after illustration: this is a product preview, not an upload prompt. */}
      <div className="relative flex h-[7.2rem] overflow-hidden rounded-[8px] bg-gradient-to-br from-[#f6d4bd] via-[#f4b5a8] to-[#a8ccb3]">
        <span className="pointer-events-none absolute -left-5 -top-8 h-24 w-24 rounded-full bg-[#fff1c9]/80 blur-[1px]" />
        <span className="pointer-events-none absolute right-8 top-5 h-20 w-20 rounded-full bg-[#cce4cf]/80" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#819b78]/70 to-transparent" />
        <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/75" />
        <span className="relative z-10 mb-2 ml-2 mt-auto rounded-full bg-white/75 px-2.5 py-1 text-[9px] uppercase tracking-[0.15em] text-[#344139]">
          Original
        </span>
        <span className="relative z-10 mb-2 ml-auto mr-2 mt-auto rounded-full bg-white/75 px-2.5 py-1 text-[9px] uppercase tracking-[0.15em] text-[#344139]">
          Optimized
        </span>
      </div>

      {/* the file that just went through */}
      <div className="flex items-center gap-3">
        {gap}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className={`${file} truncate`}>hero-shot.png</span>
            <span className={`ml-auto ${badge}`}>−72%</span>
          </div>
          <span className="mt-1.5 block h-[3px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--s-ink)_14%,transparent)]">
            <span className="block h-full w-[72%] origin-left rounded-full bg-[var(--s-accent)] motion-safe:animate-grow-x" />
          </span>
        </div>
      </div>

      <div className={foot}>
        <span>2.4 MB → 486 KB</span>
        <span>WebP · quality 82</span>
      </div>
    </div>
  );
}

export default function EditorialCover({ tools = [], specimens = {}, tipCategories = [], posts = [] }) {
  const [tipSlug, setTipSlug] = useState(tipCategories[0]?.slug || "");
  const [activeSlug, setActiveSlug] = useState(tools[0]?.slug || "");
  const [previewSlug, setPreviewSlug] = useState("gradient-generator");
  const heroRef = useRef(null);

  const theme = PAGE_THEME;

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
      {/*
       * Rendered as raw HTML on purpose. A <style> element is a raw-text
       * element in HTML, so the browser does not decode character references
       * inside it — but React still escapes the quotes in the attribute
       * selectors below when it serialises `{CSS}` as a text child, leaving
       * `.v2-root [class~=&quot;text-[11px]&quot;]` in the served markup. That
       * is an invalid selector, so those rules were dropped on first paint,
       * and the mismatch against the client render failed hydration and forced
       * the whole page to re-render on the client. CSS is a static constant
       * here, never user input.
       */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {/* ------------------------------------------------ homepage hero */}
      <section ref={heroRef} className="v2-hero relative z-[1]" aria-labelledby="home-hero-title">
        <span className="v2-hero-glow v2-hero-glow-one" aria-hidden="true" />
        <span className="v2-hero-glow v2-hero-glow-two" aria-hidden="true" />
        <div className={`${SHELL} relative z-[1]`}>
          <div className="v2-hero-layout">
            <div className="v2-hero-copy">
              <div className="v2-hero-kicker">
                <span className="v2-hero-kicker-mark" aria-hidden="true" />
                <span>THE PIXHOLM TOOLKIT</span>
                <span className="v2-hero-kicker-divider" aria-hidden="true">/</span>
                <span className="v2-hero-kicker-soft">FREE TO USE</span>
              </div>

              <h1 id="home-hero-title" className="v2-hero-title">
                Make more.
                <span className="v2-hero-title-accent">Less busywork.</span>
              </h1>

              <p className="v2-hero-description">
                <strong>Compress, resize, convert and share.</strong> A thoughtful set of browser tools for image, colour, design and everyday workflow.
              </p>

              <p className="v2-hero-privacy">
                <span className="v2-hero-privacy-mark" aria-hidden="true">✓</span>
                Most tools run in your browser. Image encoders run in memory and keep nothing.
              </p>

              <div className="v2-hero-actions">
                <Link href="/tools" className="v2-hero-primary">
                  Explore all tools <span aria-hidden="true">↗</span>
                </Link>
                <Link href="#index" className="v2-hero-secondary">
                  Browse directory <span aria-hidden="true">↓</span>
                </Link>
              </div>

              <ul className="v2-hero-promises" aria-label="What to expect">
                {HERO_PROMISES.map((promise) => {
                  const Icon = promise.icon;
                  return (
                    <li key={promise.label}>
                      <span className="v2-hero-promise-icon">
                        <Icon className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                      <span>{promise.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="v2-hero-visual">
              <span className="v2-hero-visual-orbit" aria-hidden="true" />
              <div className="v2-hero-floating-note" aria-hidden="true">
                <span className="v2-hero-floating-spark">✳</span>
                <span><strong>Useful by design</strong><small>Made to stay out of your way</small></span>
              </div>

              <div className="v2-hero-showcase">
                <div className="v2-hero-showcase-heading">
                  <div>
                    <span className="v2-hero-showcase-eyebrow">A QUICK LOOK INSIDE</span>
                    <span className="v2-hero-showcase-title">Choose a tool. Get to work.</span>
                  </div>
                  <span className="v2-hero-live"><i aria-hidden="true" /> INTERACTIVE PREVIEW</span>
                </div>

                <div className="v2-hero-window">
                  <div className="v2-hero-browserbar">
                    <span className="v2-hero-browser-dots" aria-hidden="true">
                      <i /><i /><i />
                    </span>
                    <span className="v2-hero-address">
                      <span className="v2-hero-address-mark" aria-hidden="true" />
                      <span>pixholm.com</span>
                      <em>{previewTool?.href}</em>
                    </span>
                    <span className="v2-hero-browser-label">BROWSER TOOL</span>
                  </div>

                  <div className="v2-hero-tool-tabs" role="group" aria-label="Choose a tool preview">
                    {flagships.map((tool) => {
                      const isOn = tool.slug === previewTool?.slug;
                      return (
                        <button
                          key={tool.slug}
                          type="button"
                          aria-pressed={isOn}
                          onClick={() => setPreviewSlug(tool.slug)}
                          onFocus={() => setPreviewSlug(tool.slug)}
                          className={`v2-hero-tool-tab${isOn ? " is-on" : ""}`}
                        >
                          <span>{tool.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    key={previewTool?.slug}
                    className="v2-hero-screen motion-safe:animate-[type-in_420ms_cubic-bezier(0.16,1,0.3,1)_both]"
                    aria-hidden="true"
                  >
                    <div className="v2-hero-screen-content">
                      <div className="v2-hero-screen-meta">
                        <span>{previewTool?.label}</span>
                        <span>{previewTool?.tag}</span>
                      </div>
                      <ToolPreview slug={previewTool?.slug} />
                    </div>
                  </div>

                  <div className="v2-hero-preview-footer">
                    <p>{previewTool?.role}</p>
                    <Link href={previewTool?.href || "/tools"}>
                      Try it <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="v2-hero-floating-badge" aria-hidden="true">
                <span className="v2-hero-badge-check">✓</span>
                <span><strong>Ready when you are</strong><small>No install. No setup.</small></span>
              </div>
            </div>
          </div>

          <div className="v2-hero-bottomline" aria-hidden="true">
            <span>Free browser tools for thoughtful work</span>
            <span className="v2-hero-bottomline-mark">↓</span>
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

      {/* ------------------------------------------------ by the numbers
          The one band that turns the page over: the theme's own ink, tinted
          with its accent, so it re-inks with the reader's choice above. The
          headline count is set as a watermark and cropped by the band edge. */}
      <section
        id="numbers"
        className="relative z-[1] overflow-hidden bg-[color-mix(in_srgb,var(--v2-ink)_84%,var(--v2-accent))] py-[var(--v2-gutter,2.6rem)] text-[var(--v2-paper)]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-[10%] -top-[55%] h-[36rem] w-[36rem] rounded-full bg-[var(--v2-accent)] opacity-25 blur-3xl"
        />
        {/* <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[26%] right-[0.5%] select-none font-heading text-[clamp(11rem,30vw,24rem)] leading-[0.8] tracking-[-0.05em] text-[var(--v2-accent)] opacity-[0.16]"
        >
          {STATS[0][0]}
        </span> */}

        <div className={`${SHELL} relative`}>
          <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
            <div>
              <span className="font-highlight text-[11px] uppercase leading-none tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-accent)_55%,var(--v2-paper))]">
                What the tools are, counted
              </span>
              <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[var(--v2-paper)]">
                By the numbers
              </h2>
            </div>
            <p className="max-w-[48ch] text-[15.5px] leading-[1.9] text-[color-mix(in_srgb,var(--v2-paper)_70%,transparent)] lg:pb-2">
              No growth graph, no vanity metric — just the shape of the toolbox as it ships today.
            </p>
          </div>

          <Reveal>
            <dl className="grid grid-cols-2 gap-x-10 gap-y-12 sm:grid-cols-4">
              {STATS.map(([value, label], index) => (
                <div key={label} className="flex flex-col">
                  {/* <span
                    aria-hidden="true"
                    className="font-highlight text-[10.5px] tracking-[0.24em] text-[color-mix(in_srgb,var(--v2-accent)_65%,var(--v2-paper))]"
                  >
                    {pad(index + 1)}
                  </span> */}
                  <dt className="mt-4 font-heading text-[clamp(3rem,6.4vw,5rem)] font-normal leading-[0.9] tracking-[-0.035em] text-[var(--v2-paper)]">
                    {value}
                  </dt>
                  <dd className="mt-5 max-w-[22ch] font-highlight text-[10.5px] uppercase leading-5 tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                    {label}
                  </dd>
                  {/* <span aria-hidden="true" className="mt-6 block h-[3px] w-10 rounded-full bg-[var(--v2-accent)]" /> */}
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ fast + private */}
      <FastPrivate />

      {/* ------------------------------------------------ the index */}
      <section id="index" className="v2-section relative z-[1] scroll-mt-28">
        <div className={SHELL}>
          <SectionHead
            title={`All ${LIVE_TOOLS.length} free tools, by discipline`}
            aside="Hover a line, or walk it with ↑ ↓"
            lede={`Every tool we ship, grouped by what it does — image, colour, design, security and code. Each line carries useful details, and the plate keeps pace with your cursor.`}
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
          <div className="grid gap-x-14 gap-y-16 lg:grid-cols-[1.35fr_1fr_1fr]">
            {NOTES.map((note, index) => (
              <Reveal key={note.caption} delay={index * 80}>
                <figure className="flex h-full flex-col">
                  <span
                    aria-hidden="true"
                    className="font-highlight text-[10.5px] tracking-[0.24em] text-[color:var(--v2-accent)]"
                  >
                    {pad(index + 1)}
                  </span>
                  <blockquote
                    className={`mt-6 font-heading leading-[1.25] tracking-[-0.015em] text-[color:var(--v2-ink)] ${
                      index === 0 ? "text-[clamp(1.5rem,2.9vw,2.1rem)]" : "text-[clamp(1.2rem,2vw,1.5rem)]"
                    }`}
                  >
                    {note.body}
                  </blockquote>
                  <figcaption className="v2-muted mt-8 font-highlight text-[10px] uppercase tracking-[0.2em]">
                    {note.caption}
                  </figcaption>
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
                <span className="font-highlight text-[11px] uppercase leading-none tracking-[0.3em] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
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
                        {/* <span className="font-highlight text-[9.5px] tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-paper)_40%,transparent)]">
                          {category.count}
                        </span> */}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex-none text-[0.85rem] text-[var(--v2-accent)] transition ${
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
                <p className="max-w-[36ch] text-[14px] leading-[1.9] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                  {activeTip.summary}
                </p>
                <a
                  href={activeTip.href}
                  className="mt-4 inline-block text-[12px] font-semibold tracking-[0.1em] text-[var(--v2-paper)] underline decoration-white/30 underline-offset-[7px] transition-colors hover:text-[var(--v2-accent)] hover:decoration-current"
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

                      <span className="rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_22%,transparent)] px-2.5 py-1 font-highlight text-[10px] uppercase tracking-[0.18em] text-[var(--v2-paper)]">
                        {activeTip.tips[0].level}
                      </span>
                      <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
                      <a
                        href={activeTip.href}
                        className="inline-flex items-center gap-1.5 font-highlight text-[10px] uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-paper)_60%,transparent)] transition-colors hover:text-[var(--v2-accent)]"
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
                        <span className="font-highlight text-[11px] tracking-[0.12em] text-[color-mix(in_srgb,var(--v2-paper)_45%,transparent)]">
                          {String(index + 2).padStart(2, "0")}
                        </span>
                        <span className="font-highlight text-[9.5px] uppercase tracking-[0.2em] text-[var(--v2-accent)]">
                          {tip.level}
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
                      </div>
                      <h3 className="mt-3.5 font-heading text-[clamp(1.15rem,2vw,1.45rem)] font-normal leading-[1.14] tracking-[-0.015em] text-[var(--v2-paper)]">
                        <a href={activeTip.href} className="transition-colors hover:text-[var(--v2-accent)]">
                          {tip.title}
                        </a>
                      </h3>
                      <p className="mt-3 text-[13.5px] leading-[1.8] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                        {tip.description}
                      </p>
                      {tip.code ? <Terminal code={tip.code} label={activeTip.slug} /> : null}
                    </article>
                  ))}
                </div>

                <a
                  href="/pro-tips"
                  className="mt-2 inline-flex w-fit items-center border-b border-white/25 pb-1 font-highlight text-[10px] uppercase tracking-[0.2em] text-[var(--v2-paper)] transition-colors hover:border-[var(--v2-accent)] hover:text-[var(--v2-accent)]"
                >
                  Browse the knowledge base
                </a>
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

<div>
              <Kicker>The short answers</Kicker>
              <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
                Frequently Asked Questions
              </h2>
            </div>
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

const CSS = `
.v2-root {
  --v2-gutter: clamp(2.5rem, 3.2vw, 2.75rem);
  font-family: var(--font-body);
  transition: background-color 640ms ease, color 640ms ease;
}
.v2-root [class~="text-[11px]"] {
  font-size: 14px !important;
  letter-spacing: 0 !important;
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
  padding-block: var(--v2-gutter, 2.6rem);
}
.v2-muted {
  color: color-mix(in srgb, var(--v2-ink) 64%, transparent);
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


/* ---------------------------------------------- cover hero (motion) */
.v2-hero {
  position: relative;
  isolation: isolate;
  overflow: clip;
  padding-block: clamp(3.5rem, 7.4vw, 7rem) clamp(2.7rem, 5vw, 4.5rem);
  background-color: var(--v2-paper);
  background-image:
    radial-gradient(ellipse at 80% 13%, color-mix(in srgb, #e9bba7 23%, transparent), transparent 36%),
    radial-gradient(ellipse at 12% 77%, color-mix(in srgb, #b8c6a5 24%, transparent), transparent 38%);
}
.v2-hero-glow {
  position: absolute;
  z-index: 0;
  width: clamp(17rem, 34vw, 31rem);
  aspect-ratio: 1;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(44px);
  opacity: 0.38;
}
.v2-hero-glow-one {
  top: -28%;
  right: 14%;
  background: #f2c4ae;
}
.v2-hero-glow-two {
  bottom: -36%;
  left: 31%;
  width: clamp(14rem, 25vw, 24rem);
  background: #c8d4b7;
  opacity: 0.32;
}
.v2-hero-layout {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: clamp(3.5rem, 7vw, 6.75rem);
}
.v2-hero-copy {
  position: relative;
  z-index: 1;
  max-width: 39rem;
  padding-block: 0.75rem;
}
.v2-hero-kicker {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: color-mix(in srgb, var(--v2-ink) 70%, transparent);
  font-family: var(--font-highlight);
  font-size: 0.67rem;
  letter-spacing: 0.2em;
  line-height: 1.2;
  text-transform: uppercase;
}
.v2-hero-kicker-mark {
  width: 0.55rem;
  height: 0.55rem;
  flex: none;
  border-radius: 50% 50% 50% 0;
  background: var(--v2-accent);
  transform: rotate(-45deg);
}
.v2-hero-kicker-divider {
  color: color-mix(in srgb, var(--v2-ink) 35%, transparent);
}
.v2-hero-kicker-soft {
  color: color-mix(in srgb, var(--v2-ink) 51%, transparent);
}
.v2-hero-title {
  max-width: 10ch;
  margin: clamp(1.25rem, 2.3vw, 1.9rem) 0 0;
  color: var(--v2-ink);
  font-family: var(--font-heading);
  font-size: clamp(3.4rem, 6.4vw, 6.15rem);
  font-weight: 400;
  letter-spacing: -0.072em;
  line-height: 0.92;
  text-wrap: balance;
}
.v2-hero-title-accent {
  display: block;
  margin-top: 0.08em;
  color: var(--v2-accent);
  font-style: italic;
  letter-spacing: -0.078em;
}
.v2-hero-description {
  max-width: 48ch;
  margin: 1.7rem 0 0;
  color: color-mix(in srgb, var(--v2-ink) 70%, transparent);
  font-size: clamp(0.96rem, 1.3vw, 1.08rem);
  line-height: 1.8;
}
.v2-hero-description strong {
  color: var(--v2-ink);
  font-weight: 650;
}
.v2-hero-privacy {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  max-width: 48ch;
  margin: 1rem 0 0;
  color: color-mix(in srgb, var(--v2-ink) 62%, transparent);
  font-size: 0.82rem;
  line-height: 1.65;
}
.v2-hero-privacy-mark {
  display: grid;
  width: 1.25rem;
  height: 1.25rem;
  flex: none;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--v2-accent) 30%, transparent);
  border-radius: 50%;
  color: var(--v2-accent);
  font-size: 0.72rem;
  font-weight: 700;
}
.v2-hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.45rem;
  margin-top: 1.8rem;
}
.v2-hero-primary,
.v2-hero-secondary {
  display: inline-flex;
  min-height: 3.15rem;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 650;
  transition: transform 180ms ease, background-color 180ms ease, color 180ms ease;
}
.v2-hero-primary {
  padding: 0.8rem 1.35rem;
  background: var(--v2-ink);
  color: var(--v2-paper);
}
.v2-hero-primary:hover {
  background: var(--v2-accent);
  transform: translateY(-2px);
}
.v2-hero-primary span,
.v2-hero-secondary span {
  font-size: 1.08rem;
  line-height: 1;
}
.v2-hero-secondary {
  color: var(--v2-ink);
}
.v2-hero-secondary:hover {
  color: var(--v2-accent);
  transform: translateY(-1px);
}
.v2-hero-promises {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem 1.25rem;
  margin: clamp(2rem, 3vw, 2.7rem) 0 0;
  padding: 1.15rem 0 0;
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 13%, transparent);
  list-style: none;
}
.v2-hero-promises li {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: color-mix(in srgb, var(--v2-ink) 72%, transparent);
  font-size: 0.76rem;
  white-space: nowrap;
}
.v2-hero-promise-icon {
  display: grid;
  width: 1.8rem;
  height: 1.8rem;
  flex: none;
  place-items: center;
  border-radius: 50%;
  background: color-mix(in srgb, var(--v2-accent) 10%, var(--v2-paper));
  color: var(--v2-accent);
}
.v2-hero-visual {
  position: relative;
  z-index: 1;
  min-width: 0;
  padding: 1.35rem 0.25rem 1.7rem;
}
.v2-hero-visual-orbit {
  position: absolute;
  z-index: -1;
  top: 3%;
  right: -7%;
  width: min(76%, 29rem);
  aspect-ratio: 1;
  border: 1px solid color-mix(in srgb, var(--v2-accent) 20%, transparent);
  border-radius: 50%;
  transform: rotate(-16deg) scaleY(0.68);
}
.v2-hero-showcase {
  position: relative;
  z-index: 1;
  width: min(100%, 43rem);
  margin-inline: auto;
}
.v2-hero-showcase-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin: 0 0 1rem;
  padding-inline: 0.2rem;
}
.v2-hero-showcase-heading > div {
  display: grid;
  gap: 0.35rem;
}
.v2-hero-showcase-eyebrow,
.v2-hero-live {
  font-family: var(--font-highlight);
  font-size: 0.61rem;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}
.v2-hero-showcase-eyebrow {
  color: color-mix(in srgb, var(--v2-ink) 52%, transparent);
}
.v2-hero-showcase-title {
  color: var(--v2-ink);
  font-family: var(--font-heading);
  font-size: clamp(1.15rem, 2.2vw, 1.55rem);
  letter-spacing: -0.035em;
}
.v2-hero-live {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex: none;
  color: color-mix(in srgb, var(--v2-ink) 56%, transparent);
  font-size: 0.56rem;
}
.v2-hero-live i {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background: #7f9a69;
}
.v2-hero-window {
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--v2-ink) 13%, transparent);
  border-radius: 1.15rem;
  background: color-mix(in srgb, #fff 74%, var(--v2-paper));
  box-shadow: 0 2rem 5rem -2.4rem color-mix(in srgb, var(--v2-ink) 30%, transparent), 0 0.3rem 1rem -0.6rem color-mix(in srgb, var(--v2-ink) 15%, transparent);
  backdrop-filter: blur(10px);
}
.v2-hero-browserbar {
  display: flex;
  min-height: 3.2rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 0.9rem;
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 10%, transparent);
  background: color-mix(in srgb, var(--v2-paper) 75%, white);
}
.v2-hero-browser-dots {
  display: inline-flex;
  flex: none;
  gap: 0.28rem;
}
.v2-hero-browser-dots i {
  width: 0.43rem;
  height: 0.43rem;
  border-radius: 50%;
  background: color-mix(in srgb, var(--v2-ink) 18%, var(--v2-paper));
}
.v2-hero-browser-dots i:first-child { background: #d99782; }
.v2-hero-browser-dots i:nth-child(2) { background: #e2bd7c; }
.v2-hero-browser-dots i:nth-child(3) { background: #9eb78d; }
.v2-hero-address {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  align-items: center;
  gap: 0.45rem;
  overflow: hidden;
  padding: 0.43rem 0.65rem;
  border: 1px solid color-mix(in srgb, var(--v2-ink) 9%, transparent);
  border-radius: 0.55rem;
  background: color-mix(in srgb, white 84%, var(--v2-paper));
  color: color-mix(in srgb, var(--v2-ink) 76%, transparent);
  font-size: 0.69rem;
}
.v2-hero-address-mark {
  width: 0.45rem;
  height: 0.45rem;
  flex: none;
  border-radius: 50%;
  background: var(--v2-accent);
}
.v2-hero-address em {
  overflow: hidden;
  color: color-mix(in srgb, var(--v2-ink) 44%, transparent);
  font-style: normal;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.v2-hero-browser-label {
  flex: none;
  color: color-mix(in srgb, var(--v2-ink) 45%, transparent);
  font-family: var(--font-highlight);
  font-size: 0.54rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}
.v2-hero-tool-tabs {
  display: flex;
  gap: 0.2rem;
  overflow-x: auto;
  padding: 0.65rem 0.8rem 0;
  scrollbar-width: none;
}
.v2-hero-tool-tabs::-webkit-scrollbar { display: none; }
.v2-hero-tool-tab {
  position: relative;
  display: inline-flex;
  min-height: 2.45rem;
  flex: 0 0 auto;
  align-items: center;
  padding: 0.45rem 0.72rem;
  border: 0;
  border-radius: 0.65rem 0.65rem 0 0;
  background: transparent;
  color: color-mix(in srgb, var(--v2-ink) 57%, transparent);
  cursor: pointer;
  font-size: 0.72rem;
  transition: color 160ms ease, background-color 160ms ease;
}
.v2-hero-tool-tab:hover,
.v2-hero-tool-tab.is-on {
  background: color-mix(in srgb, var(--v2-accent) 8%, white);
  color: var(--v2-ink);
}
.v2-hero-tool-tab.is-on::after {
  position: absolute;
  right: 0.7rem;
  bottom: 0;
  left: 0.7rem;
  height: 2px;
  border-radius: 2px;
  background: var(--v2-accent);
  content: "";
}
.v2-hero-tool-tab:focus-visible,
.v2-hero-primary:focus-visible,
.v2-hero-secondary:focus-visible,
.v2-hero-preview-footer a:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 3px;
}
.v2-hero-screen {
  min-height: 15rem;
  padding: clamp(0.8rem, 2vw, 1.35rem);
  background: color-mix(in srgb, white 86%, var(--v2-paper));
}
.v2-hero-screen-content {
  --s-ink: #35372f;
  --s-muted: color-mix(in srgb, #35372f 64%, transparent);
  --s-faint: color-mix(in srgb, #35372f 48%, transparent);
  --s-accent: #657450;
  color: var(--s-ink);
}
.v2-hero-screen-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.95rem;
  color: color-mix(in srgb, var(--v2-ink) 53%, transparent);
  font-family: var(--font-highlight);
  font-size: 0.58rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.v2-gradient-mock {
  display: grid;
  gap: 0.8rem;
}
.v2-gradient-mock-head,
.v2-gradient-mock-stops {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.v2-gradient-mock-head {
  justify-content: space-between;
  color: var(--s-ink);
  font-size: 0.61rem;
  letter-spacing: 0.12em;
}
.v2-gradient-mock-canvas {
  position: relative;
  display: flex;
  min-height: 8rem;
  align-items: flex-end;
  justify-content: space-between;
  overflow: hidden;
  padding: 0.8rem;
  border: 1px solid color-mix(in srgb, var(--v2-ink) 8%, transparent);
  border-radius: 0.75rem;
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 48%, transparent);
}
.v2-gradient-mock-canvas::before,
.v2-gradient-mock-canvas::after {
  position: absolute;
  border-radius: 50%;
  content: "";
  pointer-events: none;
}
.v2-gradient-mock-canvas::before {
  top: -3.4rem;
  right: 8%;
  width: 9rem;
  height: 9rem;
  background: color-mix(in srgb, white 24%, transparent);
  filter: blur(2px);
}
.v2-gradient-mock-canvas::after {
  right: 25%;
  bottom: -5.5rem;
  width: 14rem;
  height: 9rem;
  background: color-mix(in srgb, #b93d66 24%, transparent);
  filter: blur(18px);
}
.v2-gradient-mock-canvas-label,
.v2-gradient-mock-copy {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border: 1px solid color-mix(in srgb, white 44%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, white 79%, transparent);
  color: #37332f;
  font-size: 0.68rem;
  font-weight: 600;
  backdrop-filter: blur(8px);
}
.v2-gradient-mock-canvas-label { padding: 0.42rem 0.7rem; }
.v2-gradient-mock-copy { padding: 0.42rem 0.65rem; }
.v2-gradient-mock-copy span { color: var(--v2-accent); }
.v2-gradient-mock-stops {
  min-height: 1.55rem;
  color: color-mix(in srgb, var(--s-ink) 74%, transparent);
  font-family: var(--font-highlight);
  font-size: 0.62rem;
  letter-spacing: 0.05em;
}
.v2-gradient-mock-swatch {
  width: 0.78rem;
  height: 0.78rem;
  flex: none;
  border: 1px solid color-mix(in srgb, var(--s-ink) 15%, transparent);
  border-radius: 50%;
}
.v2-gradient-mock-angle {
  margin-left: auto;
  color: var(--s-accent);
  font-size: 0.55rem;
  letter-spacing: 0.12em;
}
.v2-hero-screen .text-\[var\(--s-faint\)\] {
  color: var(--s-faint);
}
.v2-hero-preview-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 1.2rem 1rem;
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 9%, transparent);
}
.v2-hero-preview-footer p {
  max-width: 44ch;
  margin: 0;
  color: color-mix(in srgb, var(--v2-ink) 65%, transparent);
  font-size: 0.7rem;
  line-height: 1.55;
}
.v2-hero-preview-footer a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  flex: none;
  color: var(--v2-accent);
  font-size: 0.75rem;
  font-weight: 650;
}
.v2-hero-floating-note,
.v2-hero-floating-badge {
  position: absolute;
  z-index: 2;
  display: flex;
  align-items: center;
  border: 1px solid color-mix(in srgb, var(--v2-ink) 10%, transparent);
  background: color-mix(in srgb, white 87%, var(--v2-paper));
  box-shadow: 0 0.75rem 2rem -1.2rem color-mix(in srgb, var(--v2-ink) 22%, transparent);
  backdrop-filter: blur(10px);
}
.v2-hero-floating-note {
  top: -0.85rem;
  left: -1.1rem;
  gap: 0.65rem;
  padding: 0.62rem 0.85rem 0.62rem 0.68rem;
  border-radius: 0.85rem;
  transform: rotate(-3deg);
}
.v2-hero-floating-spark {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border-radius: 50%;
  background: color-mix(in srgb, #edc29c 34%, white);
  color: #9b674b;
  font-size: 1.05rem;
}
.v2-hero-floating-note > span:last-child {
  display: grid;
  gap: 0.15rem;
}
.v2-hero-floating-note strong {
  color: var(--v2-ink);
  font-size: 0.7rem;
}
.v2-hero-floating-note small {
  color: color-mix(in srgb, var(--v2-ink) 56%, transparent);
  font-size: 0.61rem;
}
.v2-hero-floating-badge {
  right: -0.6rem;
  bottom: -0.55rem;
  gap: 0.55rem;
  padding: 0.58rem 0.85rem;
  border-radius: 999px;
  color: color-mix(in srgb, var(--v2-ink) 72%, transparent);
  font-size: 0.68rem;
  transform: rotate(2deg);
}
.v2-hero-badge-check {
  display: grid;
  width: 1.35rem;
  height: 1.35rem;
  place-items: center;
  border-radius: 50%;
  background: color-mix(in srgb, #90a87a 18%, white);
  color: #526843;
  font-weight: 700;
}
.v2-hero-bottomline {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-top: clamp(2.7rem, 5.2vw, 4.5rem);
  padding-top: 1rem;
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
  color: color-mix(in srgb, var(--v2-ink) 52%, transparent);
  font-family: var(--font-highlight);
  font-size: 0.61rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}
.v2-hero-bottomline-mark {
  color: var(--v2-accent);
  font-size: 0.95rem;
}
.v2-hero .v2-hero-title,
.v2-hero .v2-hero-showcase,
.v2-hero .v2-hero-floating-note,
.v2-hero .v2-hero-floating-badge {
  animation: v2-hero-settle 700ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-hero .v2-hero-showcase { animation-delay: 100ms; }
.v2-hero .v2-hero-floating-note { animation-delay: 180ms; }
.v2-hero .v2-hero-floating-badge { animation-delay: 240ms; }
@keyframes v2-hero-settle {
  from { opacity: 0; transform: translate3d(0, 0.65rem, 0); }
  to { opacity: 1; }
}
@media (min-width: 900px) {
  .v2-hero-layout {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
    gap: clamp(2.7rem, 5vw, 5rem);
  }
  .v2-hero-copy { padding-block: 1.5rem; }
}
@media (max-width: 640px) {
  .v2-hero {
    padding-block: 2.75rem 2rem;
  }
  .v2-hero-title {
    font-size: clamp(3.05rem, 13vw, 4.5rem);
  }
  .v2-hero-description { margin-top: 1.3rem; }
  .v2-hero-visual { padding: 1rem 0 1.35rem; }
  .v2-hero-showcase-heading { align-items: flex-start; }
  .v2-hero-live { padding-top: 0.2rem; font-size: 0; }
  .v2-hero-live i { width: 0.48rem; height: 0.48rem; }
  .v2-hero-window { border-radius: 0.9rem; }
  .v2-hero-browser-label { display: none; }
  .v2-hero-screen { min-height: 13rem; }
  .v2-gradient-mock-canvas { min-height: 6.5rem; }
  .v2-hero-floating-note { top: -1.2rem; left: -0.25rem; }
  .v2-hero-floating-badge { right: -0.1rem; bottom: -0.9rem; }
  .v2-hero-promises { gap: 0.7rem 0.9rem; }
  .v2-hero-promises li { font-size: 0.69rem; }
}
@media (prefers-reduced-motion: reduce) {
  .v2-hero .v2-hero-title,
  .v2-hero .v2-hero-showcase,
  .v2-hero .v2-hero-floating-note,
  .v2-hero .v2-hero-floating-badge {
    animation: none;
  }
  .v2-hero-primary,
  .v2-hero-secondary,
  .v2-hero-tool-tab {
    transition: none;
  }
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

/* ------------------------------------------------ the window's tab strip */
.v2-tabs {
  display: flex;
  align-items: flex-end;
  gap: 0.35rem;
  margin-bottom: -1px;
  padding-left: 1.1rem;
  position: relative;
  z-index: 1;
}
.v2-tab {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
  max-width: 100%;
  min-width: 0;
  padding: 0.6rem 0.95rem 0.7rem;
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 8px 8px 0 0;
  font-family: var(--font-highlight);
  font-size: 10.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 62%, transparent);
  transition: color 240ms ease, background-color 240ms ease, border-color 240ms ease;
}
.v2-tab:hover,
.v2-tab:focus-visible {
  color: var(--v2-ink);
  background: color-mix(in srgb, var(--v2-ink) 4%, transparent);
}
.v2-tab:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: -2px;
}
.v2-tab-num {
  font-variant-numeric: tabular-nums;
  color: color-mix(in srgb, var(--v2-ink) 40%, transparent);
  transition: color 240ms ease;
}
.v2-tab-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* The open tab is joined to the window: same edge, same paper behind it. */
.v2-tab.is-on {
  border-color: color-mix(in srgb, var(--v2-ink) 18%, transparent);
  background: color-mix(in srgb, var(--v2-ink) 3%, var(--v2-paper));
  color: var(--v2-ink);
}
.v2-tab.is-on .v2-tab-num {
  color: var(--v2-accent);
}

/* ------------------------------------------------ the window's dark screen
   The chrome around this stays paper. The screen going dark is deliberate: the
   hero used to be pale end to end, so the mock read as a wireframe. A dark
   product surface also puts the sage accent at the contrast it was drawn for.

   Every colour the previews use is declared here as an --s-* token, so the
   three mock screens contain no literal colours of their own. */
.v2-screen {
  --s-ink: #eef2ea;
  --s-muted: color-mix(in srgb, #eef2ea 60%, transparent);
  --s-faint: color-mix(in srgb, #eef2ea 55%, transparent);
  --s-accent: color-mix(in srgb, var(--v2-accent) 42%, #d9f0bf);
  background: #101310;
}

/* Blueprint grid, faded at the edges so it never reads as a table. */
.v2-screen-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, color-mix(in srgb, #eef2ea 7%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, #eef2ea 7%, transparent) 1px, transparent 1px);
  background-size: 32px 32px;
  -webkit-mask-image: radial-gradient(130% 110% at 50% 0%, #000 30%, transparent 78%);
  mask-image: radial-gradient(130% 110% at 50% 0%, #000 30%, transparent 78%);
}

/* The accent bleeding in from the top-right corner, the way a screen would
   light its own bezel. */
.v2-screen-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(120% 85% at 84% -18%, color-mix(in srgb, var(--v2-accent) 46%, transparent), transparent 62%),
    linear-gradient(180deg, color-mix(in srgb, #eef2ea 6%, transparent), transparent 34%);
}

/* The countdown to the next tool, drawn along the bottom edge of the open tab
   where it meets the window. Without it the panel would swap on its own with
   no warning; with it the rotation reads as deliberate and a visitor can see
   how long they have. scaleX keeps the fill out of the layout, and the
   fill-mode holds it empty on the first frame rather than showing it full.
   The duration here and PREVIEW_DWELL in the component are one number. */
.v2-tab-fill {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  transform: scaleX(0);
  transform-origin: left center;
  background: var(--v2-accent);
  animation: v2-tab-fill 5000ms linear both;
  pointer-events: none;
}

/* Hovering or focusing the window stops the cycle, so the hairline has to stop
   with it — otherwise it promises a change that is not coming. */
.v2-tabs.is-paused .v2-tab-fill {
  animation-play-state: paused;
}

@keyframes v2-tab-fill {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

/* Phones: the strip keeps the three names whole. It scrolls sideways like a
   browser's tab strip rather than truncating a label to "Image Optim…". */
@media (max-width: 560px) {
  .v2-tabs {
    gap: 0.25rem;
    padding-left: 0.6rem;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  .v2-tabs::-webkit-scrollbar {
    display: none;
  }
  .v2-tab {
    flex: 0 0 auto;
    padding: 0.55rem 0.7rem 0.6rem;
    font-size: 10px;
    letter-spacing: 0.08em;
  }
  .v2-tab-name {
    overflow: visible;
    text-overflow: clip;
  }
  .v2-tab-num {
    display: none;
  }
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
  margin-block: clamp(1.75rem, 3vw, 2.5rem);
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

/* The index: one line per tool, set as a contents page. Discipline running
   heads carry the grouping, dot leaders carry the eye to the tool's address,
   and the active line turns to the accent ink. */
.v2-index-group + .v2-index-group {
  margin-top: clamp(1.75rem, 3.4vw, 2.75rem);
}
.v2-index-head {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding-bottom: 0.15rem;
}
.v2-index-head-name {
  margin: 0;
  font-family: var(--font-highlight);
  font-size: 10.5px;
  font-weight: 400;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 66%, transparent);
}
.v2-index-rule {
  flex: 1 1 auto;
  height: 1px;
  background: color-mix(in srgb, var(--v2-ink) 16%, transparent);
}
.v2-row {
  display: flex;
  align-items: baseline;
  gap: 0.85rem;
  padding-block: clamp(0.9rem, 1.8vw, 1.35rem);
  color: var(--v2-ink);
  transition: color 220ms ease, padding-inline 320ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-row-num {
  flex: 0 0 2.1rem;
}
.v2-row-name {
  flex: 0 1 auto;
  font-family: var(--font-heading);
  font-size: clamp(1.2rem, 2.2vw, 1.8rem);
  line-height: 1.15;
  letter-spacing: -0.012em;
}
.v2-lead {
  flex: 1 1 auto;
  align-self: center;
  height: 6px;
  min-width: 1.5rem;
  background-image: radial-gradient(circle at 1px 3px, color-mix(in srgb, var(--v2-ink) 34%, transparent) 1.1px, transparent 1.2px);
  background-size: 7px 6px;
  background-repeat: repeat-x;
  transition: opacity 220ms ease;
}
.v2-row-address {
  flex: 0 0 auto;
  color: color-mix(in srgb, var(--v2-ink) 68%, transparent);
}
.v2-row-arrow {
  flex: 0 0 1.1rem;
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
.v2-row:hover .v2-lead,
.v2-row:focus-visible .v2-lead,
.v2-row.is-active .v2-lead {
  background-image: radial-gradient(circle at 1px 3px, color-mix(in srgb, var(--v2-accent) 70%, transparent) 1.2px, transparent 1.3px);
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

/* One dark plate for the whole index, tinted with the current primary shade and
   re-typeset whenever the reader changes ink. */
.v2-plate {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 22rem;
  padding: clamp(1.75rem, 3.4vw, 2.75rem);
  border-radius: 4px;
  background-color: var(--v2-plate);
  color: var(--v2-plate-ink);
  transition: background-color 420ms ease, color 420ms ease;
}
.v2-plate-num {
  position: absolute;
  top: -0.35em;
  right: -0.04em;
  font-family: var(--font-heading);
  font-size: clamp(8rem, 17vw, 13rem);
  line-height: 1;
  color: var(--v2-plate-shade);
  opacity: 0.3;
}
.v2-plate-kicker {
  color: var(--v2-plate-shade);
  opacity: 1;
}
.v2-plate-name {
  margin: 2.6rem 0 0;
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
.v2-plate-facts {
  list-style: none;
  margin: 1.4rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.55rem;
}
.v2-plate-facts li {
  display: flex;
  gap: 0.65rem;
  align-items: baseline;
  font-family: var(--font-highlight);
  font-size: 10.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.86;
}
.v2-plate-facts li::before {
  content: "";
  flex: 0 0 auto;
  width: 0.7rem;
  height: 1px;
  background: var(--v2-plate-shade);
  transform: translateY(-0.28em);
}
.v2-plate-material {
  margin-top: 1.6rem;
}
.v2-plate-caption {
  margin: 0.7rem 0 0;
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.1em;
  opacity: 0.72;
}
.v2-plate-swatches {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(3.9rem, 1fr));
  gap: 0.55rem;
}
.v2-plate-swatch {
  display: block;
  height: 3.1rem;
  border-radius: 3px;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--v2-plate-ink) 22%, transparent);
}
.v2-plate-swatch-text {
  display: grid;
  margin-top: 0.4rem;
  font-family: var(--font-highlight);
  font-size: 9px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.85;
}
.v2-plate-swatch-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.v2-plate-swatch-hex {
  opacity: 0.7;
  text-transform: none;
}
.v2-plate-marks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.v2-plate-marks li {
  padding: 0.42rem 0.72rem;
  border-radius: 999px;
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--v2-plate-shade);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--v2-plate-shade) 42%, transparent);
}
.v2-plate-diff {
  display: grid;
  gap: 0.35rem;
  margin: 0;
  font-family: var(--font-highlight);
  font-size: 11px;
  line-height: 1.7;
  word-break: break-all;
}
.v2-plate-diff-row {
  display: flex;
  gap: 0.6rem;
}
.v2-plate-diff-row.is-minus {
  opacity: 0.62;
  text-decoration: line-through;
  text-decoration-thickness: 1px;
}
.v2-plate-diff-mark {
  flex: 0 0 0.7rem;
  color: var(--v2-plate-shade);
}
.v2-plate-secret {
  margin: 0;
  font-family: var(--font-highlight);
  font-size: clamp(0.95rem, 1.6vw, 1.15rem);
  letter-spacing: 0.05em;
  word-break: break-all;
}
.v2-plate-secret-value {
  color: var(--v2-plate-shade);
}
.v2-plate-link {
  align-self: flex-start;
  margin-top: 1.6rem;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 7px;
  text-decoration-color: color-mix(in srgb, var(--v2-plate-shade) 50%, transparent);
  transition: opacity 200ms ease, text-decoration-color 200ms ease;
}
.v2-plate-link:hover {
  opacity: 0.85;
  text-decoration-color: var(--v2-plate-shade);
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
  height: clamp(190px, 34vh, 340px);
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
  left: 0.9rem;
  bottom: 0.9rem;
  font-family: var(--font-highlight);
  font-size: 0.625rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 70%, transparent);
  mix-blend-mode: luminosity;
}
.v2-band:first-child .v2-band-hex {
  left: clamp(1.25rem, 5vw, 4rem);
}
.v2-band:last-child .v2-band-hex {
  left: auto;
  right: clamp(1.25rem, 5vw, 4rem);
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

.v2-faq {
  position: relative;
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 13%, transparent);
}
.v2-faq:last-child {
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 13%, transparent);
}
.v2-faq::before {
  content: "";
  position: absolute;
  left: -1.1rem;
  top: 0.4rem;
  bottom: 0.4rem;
  width: 2px;
  background: var(--v2-accent);
  transform: scaleY(0);
  transform-origin: top center;
  transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-faq[open]::before {
  transform: scaleY(1);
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
  gap: 1rem;
  padding-block: clamp(1rem, 1.9vw, 1.45rem);
}
.v2-faq-index {
  flex: none;
  width: 1.6rem;
  font-family: var(--font-highlight);
  font-size: 10px;
  letter-spacing: 0.14em;
  color: color-mix(in srgb, var(--v2-ink) 38%, transparent);
  transition: color 240ms ease;
}
.v2-faq[open] .v2-faq-index,
.v2-faq summary:hover .v2-faq-index {
  color: var(--v2-accent);
}
.v2-faq-question {
  flex: 1 1 auto;
  font-family: var(--font-heading);
  font-size: clamp(1.15rem, 1.9vw, 1.42rem);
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
.v2-faq-body {
  animation: v2-answer-in 380ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.v2-faq-answer {
  margin: 0 0 1.6rem;
  padding-left: 2.6rem;
  padding-right: 2rem;
  max-width: 62ch;
  color: color-mix(in srgb, var(--v2-ink) 68%, transparent);
  font-size: 14.5px;
  line-height: 1.9;
}
.v2-faq summary:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 3px;
}
@keyframes v2-answer-in {
  from { opacity: 0; transform: translate3d(0, -6px, 0); }
  to { opacity: 1; transform: none; }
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

/* On a phone the index drops the address column: the tool name and the leader
   carry the line, and the plate below already says where the tool lives. */
@media (max-width: 640px) {
  .v2-row-address {
    display: none;
  }
  .v2-plate-facts {
    gap: 0.5rem;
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
  .v2-tab-fill,
  .v2-marquee-track,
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
  .v2-btn,
  .v2-row,
  .v2-lead,
  .v2-plate-material,
  .v2-specimen,
  .v2-band,
    .v2-wash,
              .v2-window-tab {
    transition: none;
  }
}
`;
