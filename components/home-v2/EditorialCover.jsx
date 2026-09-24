"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { Kicker, Numeral, SHELL } from "./EditorialPrimitives";
import BlogSection from "./BlogSection";
import FaqColumn from "./FaqColumn";
import FastPrivate from "./FastPrivate";
import InkSpecimens from "./InkSpecimens";
import Reveal from "./Reveal";
import TechMark from "./TechMarks";
import Terminal from "./Terminal";
import ToolIndex from "./ToolIndex";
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

/* The index plate is one dark surface carrying the active ink's primary
   shade (see --v2-plate below), not a different hue per tool. */

/* The three tools the desk leads with, in order. Copy stays close to what the
   tool records say the tools actually do. */
const FLAGSHIP_META = [
  {
    slug: "image-optimizer",
    label: "Image Optimizer",
    tag: "Start here · Image",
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

/* Desk notes, not endorsements: each one is checkable against the code that
   ships. No invented names, no borrowed quotes. */
const NOTES = [
  {
    caption: "Accounts",
    body: "Ten tools, all free. Only the Vault and the FileDrops dashboard ask you to sign in, and only when you want something kept.",
  },
  {
    caption: "Processing",
    body: "Colour work, resizing, diffing and password generation never leave the tab. The encoder tools run on our server, in memory, and keep nothing.",
  },
  {
    caption: "Numbers",
    body: "Contrast ratios come from WCAG maths, size limits come from the code, and expiry windows come from the drop you just created.",
  },
];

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

/* The mock screens inside the hero window — pure type and hairlines, no images. */
function ToolPreview({ slug }) {
  const file = "font-body text-[13.5px] text-[var(--v2-ink)]";

  if (slug === "filedrops") {
    return (
      <div className="grid gap-2.5 font-highlight text-[12px] text-[color-mix(in_srgb,var(--v2-ink)_78%,transparent)]">
        <div className="flex items-center gap-3">
          <span className={file}>brand-guide.pdf</span>
          <span className="ml-auto rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_14%,transparent)] px-2 py-0.5 text-[10px] tracking-[0.1em] text-[var(--v2-accent)]">
            3.2 MB
          </span>
        </div>
        <div className="flex items-center gap-3 opacity-55">
          <span className={file}>cover-shoot.zip</span>
          <span className="ml-auto rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_10%,transparent)] px-2 py-0.5 text-[10px] tracking-[0.1em] text-[var(--v2-accent)]">
            48 MB
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-3 rounded-[6px] border border-[color-mix(in_srgb,var(--v2-ink)_14%,transparent)] bg-[color-mix(in_srgb,var(--v2-paper)_75%,transparent)] px-3.5 py-3">
          <span className="truncate text-[12px] text-[color-mix(in_srgb,var(--v2-ink)_72%,transparent)]">
            colormind.space/f/8Kq2Rt
          </span>
          <span className="flex-none rounded-full bg-[var(--v2-ink)] px-2.5 py-1 text-[9.5px] uppercase tracking-[0.16em] text-[var(--v2-paper)]">
            Copy link
          </span>
        </div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[10.5px] text-[color-mix(in_srgb,var(--v2-ink)_55%,transparent)]">
          <span>Expires in 3 days</span>
          <span>or after 3 downloads</span>
        </div>
      </div>
    );
  }

  if (slug === "password-generator") {
    return (
      <div className="grid gap-3 font-highlight text-[12px]">
        <div className="flex items-center justify-between gap-3 rounded-[6px] border border-[color-mix(in_srgb,var(--v2-ink)_14%,transparent)] bg-[color-mix(in_srgb,var(--v2-paper)_75%,transparent)] px-3.5 py-3">
          <span className="text-[15px] tracking-[0.06em] text-[var(--v2-ink)]">Tf7#kQ2p!Wm9</span>
          <span className="flex-none rounded-full bg-[var(--v2-accent)] px-2.5 py-1 text-[9.5px] uppercase tracking-[0.16em] text-[var(--v2-paper)]">
            Copy
          </span>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className={`h-1 flex-1 origin-left motion-safe:animate-grow-x rounded-full ${
                index < 4
                  ? "bg-[var(--v2-accent)]"
                  : "bg-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)]"
              }`}
              style={{ animationDelay: `${index * 90}ms` }}
            />
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[10.5px] text-[color-mix(in_srgb,var(--v2-ink)_55%,transparent)]">
          <span>Strong · 12 characters</span>
          <span>Kept in the Vault</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 font-highlight text-[12px] text-[color-mix(in_srgb,var(--v2-ink)_78%,transparent)]">
      <div className="grid place-items-center gap-1.5 rounded-[6px] border border-dashed border-[color-mix(in_srgb,var(--v2-ink)_26%,transparent)] px-4 py-6 text-center">
        <span className="font-heading text-[1.2rem] text-[var(--v2-ink)]">Drop images here</span>
        <span className="text-[10.5px] text-[color-mix(in_srgb,var(--v2-ink)_55%,transparent)]">
          PNG · JPG · WebP — nothing leaves the tab
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className={file}>hero-shot.png</span>
        <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)]">
          <span className="block h-full w-[72%] origin-left motion-safe:animate-grow-x rounded-full bg-[var(--v2-accent)]" />
        </span>
        <span className="flex-none rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_14%,transparent)] px-2 py-0.5 text-[10px] tracking-[0.1em] text-[var(--v2-accent)]">
          −72%
        </span>
      </div>
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[10.5px] text-[color-mix(in_srgb,var(--v2-ink)_55%,transparent)]">
        <span>2.4 MB → 486 KB</span>
        <span>WebP · quality 82</span>
      </div>
    </div>
  );
}

export default function EditorialCover({ tools = [], specimens = {}, tipCategories = [], posts = [] }) {
  const [themeIndex, setThemeIndex] = useState(0);
  const [tipSlug, setTipSlug] = useState(tipCategories[0]?.slug || "");
  const [activeSlug, setActiveSlug] = useState(tools[0]?.slug || "");
  const [copied, setCopied] = useState("");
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

  /* The index's running heads, in one line — read off the tools themselves, so
     the cover cannot claim a discipline the contents page does not print. */
  const disciplineSummary = useMemo(() => {
    const counts = new Map();
    for (const tool of ordered) counts.set(tool.category, (counts.get(tool.category) || 0) + 1);
    return [...counts.entries()].map(([name, count]) => `${name} ${count}`).join(" · ");
  }, [ordered]);

  const copyBand = useCallback(async (hex) => {
    const ok = await copyText(hex, `${hex} copied`);
    if (!ok) return;
    setCopied(hex);
    window.setTimeout(() => setCopied((current) => (current === hex ? "" : current)), 1600);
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
      <style>{CSS}</style>
      <span className="v2-grain" aria-hidden="true" />

      {/* ------------------------------------------------ nameplate + cover */}
      <section ref={heroRef} className="v2-hero relative z-[1] pt-14 sm:pt-[76px]">
        <div className={SHELL}>
          {/* ---------------------------------------- cover: headline + live window */}
          <div className="relative z-[1] mt-10 lg:mt-14">
            <div className="grid gap-16 pt-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14 lg:pt-8">
              <div>
                {/* A printed running head: the promise set at one end, the edition
                    marker at the other, with the rule drawing between them. */}
                <div className="v2-slug">
                  <Kicker tone="sage" className="v2-slug-label" style={{ letterSpacing: "0.2em" }}>
                    Free utilities · no account · nothing to install
                  </Kicker>
                  <span className="v2-slug-rule" aria-hidden="true" />
                  <span className="v2-slug-mark">Second Edition</span>
                </div>

                <h1 className="mt-7 whitespace-nowrap font-heading text-[clamp(2.35rem,5.6vw,5rem)] font-normal leading-[0.94] tracking-[-0.035em] text-[color:var(--v2-ink)]">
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

                <p className="v2-lede v2-muted mt-8 max-w-[46ch] text-[16px] leading-[1.9]">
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

                {/* Setting copy: two ruled lines that state the shape of the
                    issue. The index line is the way down to the contents page,
                    and the ink line names the palette the whole cover is set in
                    — it re-reads itself whenever the ink changes below. */}
                <div className="v2-facts">
                  <Link href="#index" className="v2-fact v2-fact-link">
                    <span className="v2-fact-label">Index</span>
                    <span className="v2-fact-lead" aria-hidden="true" />
                    <span className="v2-fact-value">{disciplineSummary}</span>
                    <span className="v2-fact-arrow" aria-hidden="true">
                      ↓
                    </span>
                  </Link>

                  <div className="v2-fact">
                    <span className="v2-fact-label">Ink</span>
                    <span className="v2-fact-lead" aria-hidden="true" />
                    <span className="v2-fact-value">
                      <span className="v2-fact-swatches" aria-hidden="true">
                        {theme.bands.map((band) => (
                          <i key={band} style={{ backgroundColor: band }} />
                        ))}
                      </span>
                      {theme.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* ---------- the three we lead with, running in a window ---------- */}
              <div className="relative">
                <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2 pb-5">
                  <Kicker className="block">The three we lead with</Kicker>
                  <span className="v2-muted inline-flex items-center gap-2 font-highlight text-[10px] uppercase tracking-[0.22em]">
                    <span className="h-1.5 w-1.5 motion-safe:animate-ping rounded-full bg-[var(--v2-accent)]" />
                    Live preview
                  </span>
                </div>

                {/* one frame behind the real one — keeps inside the container */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-5 -bottom-3 top-32 rounded-[10px] border border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] bg-[color-mix(in_srgb,var(--v2-ink)_4%,var(--v2-paper))] lg:rotate-[0.7deg]"
                />

                <div className="relative overflow-hidden rounded-[10px] border border-[color-mix(in_srgb,var(--v2-ink)_18%,transparent)] bg-[color-mix(in_srgb,var(--v2-ink)_3%,var(--v2-paper))] shadow-[0_60px_100px_-60px_color-mix(in_srgb,var(--v2-ink)_60%,transparent)] lg:rotate-[-0.35deg]">
                  <div className="flex items-center gap-3 border-b border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] px-3.5 py-2.5">
                    <span className="inline-flex gap-1.5" aria-hidden="true">
                      <i className="h-2 w-2 rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_70%,transparent)]" />
                      <i className="h-2 w-2 rounded-full bg-[color-mix(in_srgb,var(--v2-ink)_20%,transparent)]" />
                      <i className="h-2 w-2 rounded-full bg-[color-mix(in_srgb,var(--v2-ink)_20%,transparent)]" />
                    </span>
                    <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--v2-ink)_6%,transparent)] px-2.5 py-1 font-highlight text-[10.5px] tracking-[0.04em] text-[color-mix(in_srgb,var(--v2-ink)_70%,transparent)]">
                      <span className="h-1.5 w-1.5 flex-none rounded-full bg-[var(--v2-accent)]" />
                      colormind.space
                      <em className="truncate font-normal not-italic text-[color:var(--v2-ink)]">{previewTool?.href}</em>
                    </span>
                    <span className="ml-auto font-highlight text-[9.5px] uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--v2-ink)_45%,transparent)]">
                      {previewTool?.tag}
                    </span>
                  </div>

                  <div
                    key={previewTool?.slug}
                    aria-hidden="true"
                    className="relative grid min-h-[12.5rem] content-center motion-safe:animate-[type-in_420ms_cubic-bezier(0.16,1,0.3,1)_both] overflow-hidden p-5 lg:min-h-[14rem] lg:p-6"
                  >
                    <span className="pointer-events-none absolute inset-x-0 top-0 h-1/3 motion-safe:animate-scan bg-gradient-to-b from-[color-mix(in_srgb,var(--v2-accent)_14%,transparent)] to-transparent" />
                    <ToolPreview slug={previewTool?.slug} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] bg-[color-mix(in_srgb,var(--v2-ink)_3%,transparent)] px-5 py-3.5">
                    <span className="v2-muted max-w-[38ch] text-[13px] leading-[1.6]">{previewTool?.role}</span>
                    <Link
                      href={previewTool?.href || "/tools"}
                      className="inline-flex flex-none items-center gap-2 rounded-full bg-[var(--v2-ink)] px-4 py-2 font-highlight text-[10px] uppercase tracking-[0.18em] text-[var(--v2-paper)] transition-colors duration-300 hover:bg-[var(--v2-accent)]"
                    >
                      Open {previewTool?.label}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)]">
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
                          className={`flex min-h-[3.4rem] items-center gap-2 border-l border-[color-mix(in_srgb,var(--v2-ink)_10%,transparent)] px-3 py-2.5 text-left transition-colors duration-200 first:border-l-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--v2-accent)] ${
                            isOn
                              ? "bg-[color-mix(in_srgb,var(--v2-accent)_12%,transparent)] text-[var(--v2-ink)] shadow-[inset_0_2px_0_var(--v2-accent)]"
                              : "text-[color-mix(in_srgb,var(--v2-ink)_55%,transparent)] hover:bg-[color-mix(in_srgb,var(--v2-ink)_4%,transparent)] hover:text-[var(--v2-ink)]"
                          }`}
                        >
                          <span className="font-highlight text-[9.5px] tracking-[0.16em]">{pad(index + 1)}</span>
                          <span className={`font-heading text-[clamp(0.82rem,1.15vw,1.05rem)] leading-[1.15] ${isOn ? "italic" : ""}`}>
                            {tool.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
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
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[26%] right-[0.5%] select-none font-heading text-[clamp(11rem,30vw,24rem)] leading-[0.8] tracking-[-0.05em] text-[var(--v2-accent)] opacity-[0.16]"
        >
          {STATS[0][0]}
        </span>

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
                  <span
                    aria-hidden="true"
                    className="font-highlight text-[10.5px] tracking-[0.24em] text-[color-mix(in_srgb,var(--v2-accent)_65%,var(--v2-paper))]"
                  >
                    {pad(index + 1)}
                  </span>
                  <dt className="mt-4 font-heading text-[clamp(3rem,6.4vw,5rem)] font-normal leading-[0.9] tracking-[-0.035em] text-[var(--v2-paper)]">
                    {value}
                  </dt>
                  <dd className="mt-5 max-w-[22ch] font-highlight text-[10.5px] uppercase leading-5 tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                    {label}
                  </dd>
                  <span aria-hidden="true" className="mt-6 block h-[3px] w-10 rounded-full bg-[var(--v2-accent)]" />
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
            title="The Index"
            aside="Hover a line, or walk it with ↑ ↓"
            lede="Ten tools by discipline, each with the numbers that define it. The plate keeps pace with your pointer or the arrow keys."
          />
          <ToolIndex tools={ordered} specimens={specimens} active={active} onActivate={setActiveSlug} />
        </div>
      </section>

      {/* ------------------------------------------------ set the ink */}
      <section className="v2-section relative z-[1]">
        <div className={SHELL}>
          <SectionHead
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
            title="Notes from the desk"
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

      {/* ------------------------------------------------ upcoming extensions */}
      <section id="extensions" className="v2-section relative z-[1] scroll-mt-28">
        <div className={SHELL}>
          <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
            <div>
              <Kicker>On the bench</Kicker>
              <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
                Two extensions, <em className="italic text-[color:var(--v2-accent)]">in the build</em>
              </h2>
            </div>
            <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">
              Being written right now and not published yet — nothing to install today, no waitlist, no email capture.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {[
              {
                mark: "⌘",
                name: "Vault extension",
                body: "Generate, save and fill passwords from the toolbar instead of a tab.",
                note: "Pairs with the Password Generator",
                href: "/tools/password-generator",
              },
              {
                mark: "◐",
                name: "Colour picker extension",
                body: "Pick any colour on any page and send it straight into Palette Studio.",
                note: "Pairs with Palette Studio",
                href: "/tools/palette-studio",
              },
            ].map((extension, index) => (
              <article
                key={extension.name}
                className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--v2-ink)_5%,transparent)] p-7 animate-[type-in_520ms_cubic-bezier(0.16,1,0.3,1)_both] sm:p-8"
                style={{ animationDelay: `${index * 110}ms` }}
              >
                <span
                  className="pointer-events-none absolute -right-10 -top-12 grid h-40 w-40 place-items-center rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_12%,transparent)] font-heading text-[6rem] leading-none text-[color:var(--v2-accent)]"
                  aria-hidden="true"
                >
                  {extension.mark}
                </span>

                <div className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--v2-accent)_16%,transparent)] px-3 py-1.5 font-highlight text-[9.5px] uppercase tracking-[0.22em] text-[color:var(--v2-accent)]">
                    <ClockIcon />
                    In development
                  </span>

                  <h3 className="mt-6 max-w-[16ch] font-heading text-[clamp(1.5rem,2.6vw,2.1rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[color:var(--v2-ink)]">
                    {extension.name}
                  </h3>
                  <p className="v2-muted mt-3 max-w-[40ch] text-[14.5px] leading-[1.85]">{extension.body}</p>
                </div>

                <div className="relative mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] pt-4">
                  <span className="v2-muted font-highlight text-[10px] uppercase tracking-[0.2em]">
                    {extension.note}
                  </span>
                  <Link
                    href={extension.href}
                    className="inline-flex items-center gap-1.5 font-highlight text-[10px] uppercase tracking-[0.18em] text-[var(--v2-accent)] transition-colors hover:text-[var(--v2-ink)]"
                  >
                    Use the tool today
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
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
              <nav className="lg:sticky lg:top-[110px] lg:self-start" aria-label="Pro tip disciplines">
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
                        <span className="font-highlight text-[9.5px] tracking-[0.18em] text-[color-mix(in_srgb,var(--v2-paper)_40%,transparent)]">
                          {category.count}
                        </span>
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

                <p className="mt-6 max-w-[36ch] text-[14px] leading-[1.9] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
                  {activeTip.summary}
                </p>
                <a
                  href={activeTip.href}
                  className="mt-4 inline-block text-[12px] font-semibold tracking-[0.1em] text-[var(--v2-paper)] underline decoration-white/30 underline-offset-[7px] transition-colors hover:text-[var(--v2-accent)] hover:decoration-current"
                >
                  {activeTip.name} knowledge base ↗
                </a>
              </nav>

              <div key={activeTip.slug} className="grid gap-5">
                {/* ---------------- one long read */}
                {activeTip.tips[0] ? (
                  <article className="motion-safe:animate-[type-in_520ms_cubic-bezier(0.16,1,0.3,1)_both] rounded-[8px] border border-white/10 bg-white/[0.04] p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-3.5">
                      <span className="font-highlight text-[12px] tracking-[0.12em] text-[var(--v2-accent)]">01</span>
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
      <section id="questions" className="v2-section relative z-[1] scroll-mt-28">
        <div className={SHELL}>
          <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
            <div>
              <Kicker>The short answers</Kicker>
              <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
                Questions
              </h2>
            </div>
            <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">
              Seven things people ask before they start. Still curious after these? The contact page reaches a person,
              not a ticket queue.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,1.66fr)] lg:gap-20">
            <div className="lg:sticky lg:top-[110px] lg:self-start">
              <dl className="grid gap-5">
                <div>
                  <dt className="font-heading text-[2.6rem] leading-none text-[color:var(--v2-ink)]">07</dt>
                  <dd className="v2-muted mt-2 font-highlight text-[10px] uppercase tracking-[0.2em]">
                    Questions answered here
                  </dd>
                </div>
                <div>
                  <dt className="font-heading text-[2.6rem] leading-none text-[color:var(--v2-accent)]">0</dt>
                  <dd className="v2-muted mt-2 font-highlight text-[10px] uppercase tracking-[0.2em]">
                    Emails required to read them
                  </dd>
                </div>
              </dl>

              <Link href="/contact" className="v2-btn v2-btn-ghost mt-8 inline-flex">
                Ask something else
              </Link>
            </div>

            <FaqColumn faqs={homeFaqs} columns={2} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ the blog */}
      <BlogSection posts={posts} />

      {/* ------------------------------------------------ colophon */}
      <section className="relative z-[1] pb-14 pt-[var(--v2-gutter,2.6rem)]">
        <div className={SHELL}>
          <span className="font-highlight text-[10px] uppercase tracking-[0.34em] text-[color-mix(in_srgb,var(--v2-ink)_50%,transparent)]">
            Colophon
          </span>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
            <Link href="/tools" className="v2-foot-link">
              All {ordered.length} tools
            </Link>
            <Link href="/pro-tips" className="v2-foot-link">
              Pro tips
            </Link>
            <Link href="/blog" className="v2-foot-link">
              Blog
            </Link>
            <Link href="/contact" className="v2-foot-link">
              Contact
            </Link>
          </div>
          <p className="v2-muted mt-8 text-[12px] tracking-[0.02em]">
            Set in Courier Prime and the body face · printed in the browser · no cookies, no ads.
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
  --v2-gutter: clamp(2.5rem, 3.2vw, 2.75rem);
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

/* ------------------------------------------- cover running head + setting copy */
.v2-slug {
  display: flex;
  align-items: center;
  gap: clamp(0.7rem, 1.8vw, 1.15rem);
}
/* Re-inked with the cover: the primitive's sage hex is the default ink's accent,
   so the other three inks need the token rather than the fixed colour. */
.v2-slug-label {
  color: var(--v2-accent);
}
.v2-slug-rule {
  flex: 1 1 2rem;
  height: 1px;
  min-width: 1.5rem;
  background: color-mix(in srgb, var(--v2-ink) 26%, transparent);
}
.v2-slug-mark {
  flex: 0 0 auto;
  font-family: var(--font-highlight);
  font-size: 10.5px;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  white-space: nowrap;
  color: color-mix(in srgb, var(--v2-ink) 48%, transparent);
}

/* The opening letter is set larger and in the accent, the way a printed page
   starts a paragraph. ::first-letter keeps the sentence intact for screen
   readers — nothing is split in the markup. */
.v2-lede::first-letter {
  float: left;
  font-family: var(--font-heading);
  font-size: 3.3em;
  line-height: 0.78;
  padding-right: 0.09em;
  margin-top: 0.05em;
  color: var(--v2-accent);
}

.v2-facts {
  margin-top: clamp(2.25rem, 4vw, 3rem);
  border-top: 1px solid color-mix(in srgb, var(--v2-ink) 18%, transparent);
}
.v2-fact {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: clamp(0.6rem, 1.4vw, 1rem);
  padding-block: 0.72rem;
  border-bottom: 1px solid color-mix(in srgb, var(--v2-ink) 12%, transparent);
}
.v2-fact-label {
  flex: 0 0 auto;
  font-family: var(--font-highlight);
  font-size: 10.5px;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--v2-ink) 66%, transparent);
  transition: color 220ms ease;
}
.v2-fact-lead {
  flex: 1 1 auto;
  align-self: center;
  height: 6px;
  min-width: 1.25rem;
  background-image: radial-gradient(circle at 1px 3px, color-mix(in srgb, var(--v2-ink) 30%, transparent) 1px, transparent 1.1px);
  background-size: 6px 6px;
  background-repeat: repeat-x;
  transition: opacity 220ms ease;
}
.v2-fact-value {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-family: var(--font-heading);
  font-size: 0.95rem;
  line-height: 1.2;
  color: color-mix(in srgb, var(--v2-ink) 88%, transparent);
}
.v2-fact-swatches {
  display: inline-flex;
  gap: 2px;
}
.v2-fact-swatches i {
  display: block;
  width: 5px;
  height: 13px;
  border-radius: 1px;
}
.v2-fact-arrow {
  flex: 0 0 auto;
  font-size: 0.95rem;
  line-height: 1;
  color: var(--v2-accent);
  opacity: 0;
  transform: translate3d(0, -5px, 0);
  transition: opacity 220ms ease, transform 220ms ease;
}
.v2-fact-link {
  color: inherit;
  transition: padding-inline 320ms cubic-bezier(0.16, 1, 0.3, 1);
}
.v2-fact-link:hover,
.v2-fact-link:focus-visible {
  padding-inline: 0 0.7rem;
}
.v2-fact-link:hover .v2-fact-label,
.v2-fact-link:focus-visible .v2-fact-label {
  color: var(--v2-accent);
}
.v2-fact-link:hover .v2-fact-lead,
.v2-fact-link:focus-visible .v2-fact-lead {
  background-image: radial-gradient(circle at 1px 3px, color-mix(in srgb, var(--v2-accent) 70%, transparent) 1.2px, transparent 1.3px);
}
.v2-fact-link:hover .v2-fact-arrow,
.v2-fact-link:focus-visible .v2-fact-arrow {
  opacity: 1;
  transform: none;
}
.v2-fact-link:focus-visible {
  outline: 2px solid var(--v2-accent);
  outline-offset: 4px;
}
/* Below the small breakpoint the rule and the edition marker would wrap into a
   stray line, so the running head falls back to the plain kicker. */
@media (max-width: 640px) {
  .v2-slug-rule,
  .v2-slug-mark {
    display: none;
  }

  /* The discipline breakdown is the longest value here; at phone widths it drops
     to its own line and a size down rather than pushing the row wide. */
  .v2-fact-value {
    flex: 1 1 100%;
    font-size: 0.84rem;
  }
  .v2-fact-lead {
    min-width: 0.75rem;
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
  .v2-marquee-track,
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
