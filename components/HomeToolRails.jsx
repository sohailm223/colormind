"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Eye,
  ImageIcon,
  KeyRound,
  Link2,
  Maximize2,
  Palette,
  RefreshCw,
  Upload,
} from "lucide-react";
import "swiper/css";

const TOOL_IMAGES = {
  "image-optimizer": "/1.webp",
  "image-resizer": "/2.webp",
  "image-downloader": "/3.webp",
  "image-converter": "/4.webp",
  "password-generator": "/5.webp",
  filedrops: "/6.webp",
  "code-diff-checker": "/7.webp",
};

const TOOL_DETAILS = {
  "image-optimizer": {
    rail: "media",
    eyebrow: "Media - Tool 01",
    kicker: "Lossy or lossless, your call.",
    body:
      "Drag in PNG, JPG, JPEG or WebP files and leave with lighter, cleaner images. Metadata stripped, pixels respected, transparency preserved.",
    tags: ["WebP optional", "Keeps transparency", "Batch up to 20"],
    stats: [
      ["87%", "avg saved"],
      ["11ms", "per image"],
      ["20", "batch size"],
    ],
    icon: ImageIcon,
  },
  "image-resizer": {
    rail: "media",
    eyebrow: "Media - Tool 02",
    kicker: "Exact dimensions without the fight.",
    body:
      "Resize for social, ecommerce, heroes, ads and CMS uploads with presets, fit/fill controls, naming, and batch downloads.",
    tags: ["Social presets", "Fit or fill", "ZIP export"],
    stats: [
      ["1080", "square"],
      ["16:9", "banner"],
      ["Batch", "resize"],
    ],
    icon: Maximize2,
  },
  "image-downloader": {
    rail: "media",
    eyebrow: "Media - Tool 03",
    kicker: "Preview before grabbing assets.",
    body:
      "Paste a public page URL, scan visible images, review sizes, select only what you need, and download originals or a ZIP.",
    tags: ["Public URLs", "Selective", "ZIP export"],
    stats: [
      ["12", "found"],
      ["1", "click"],
      ["Preview", "first"],
    ],
    icon: Download,
  },
  "image-converter": {
    rail: "media",
    eyebrow: "Media - Tool 04",
    kicker: "Move between formats cleanly.",
    body:
      "Convert PNG, JPG, WebP, AVIF and GIF files with quality controls, batch processing, and practical web output.",
    tags: ["PNG to JPG", "WebP ready", "Quality control"],
    stats: [
      ["5", "formats"],
      ["90%", "quality"],
      ["Batch", "convert"],
    ],
    icon: RefreshCw,
  },
  colorlens: {
    rail: "colour",
    eyebrow: "Colour - Tool 01",
    kicker: "See every colour by its real name.",
    body:
      "Pick a colour, paste HEX, or sample pixels from an image to find the closest recognised colour name with match percentage.",
    tags: ["Real names", "Image picker", "Similarity score"],
    stats: [
      ["96%", "match"],
      ["5", "similar"],
      ["HEX", "copy"],
    ],
    icon: Eye,
  },
  "palette-studio": {
    rail: "colour",
    eyebrow: "Colour - Tool 02",
    kicker: "Build palettes that travel.",
    body:
      "Reroll, lock swatches, check contrast, and export palettes as CSS variables, Tailwind config, SCSS, or shareable URLs.",
    tags: ["Lock swatches", "WCAG AA", "Export code"],
    stats: [
      ["5", "swatches"],
      ["AA", "contrast"],
      ["URL", "share"],
    ],
    icon: Palette,
  },
  "color-palette": {
    rail: "colour",
    eyebrow: "Colour - Tool 03",
    kicker: "Browse modern palette collections.",
    body:
      "Explore curated colour palettes by category for websites, brands, interiors, launches, social posts, and campaigns.",
    tags: ["250 palettes", "Copy CSS", "Categories"],
    stats: [
      ["250", "palettes"],
      ["20", "per load"],
      ["CSS", "copy"],
    ],
    icon: Palette,
  },
  filedrops: {
    rail: "share",
    eyebrow: "Share - Tool 01",
    kicker: "Private links with expiry built in.",
    body:
      "Upload files, choose a one to seven day expiry, create a secure link, and monitor downloads without forcing a login.",
    tags: ["5 GB max", "1-7 day expiry", "Download tracking"],
    stats: [
      ["5GB", "max drop"],
      ["7", "days max"],
      ["3", "downloads"],
    ],
    icon: Upload,
  },
  "password-generator": {
    rail: "security",
    eyebrow: "Security - Tool 01",
    kicker: "Strong passwords, then vault them.",
    body:
      "Generate browser-side passwords, copy instantly, or save credentials into ColorMind Vault when you are logged in.",
    tags: ["Local generate", "Vault save", "Copy fast"],
    stats: [
      ["105", "bits"],
      ["16", "chars"],
      ["Vault", "ready"],
    ],
    icon: KeyRound,
  },
  "code-diff-checker": {
    rail: "code",
    eyebrow: "Code - Tool 01",
    kicker: "Review changes without leaving the browser.",
    body:
      "Compare original and changed code side by side, spot modified lines, copy snippets, and keep recent comparisons locally.",
    tags: ["Side-by-side", "Local history", "Line actions"],
    stats: [
      ["132%", "changed"],
      ["27", "modified"],
      ["Local", "save"],
    ],
    icon: Code2,
  },
};

const RAILS = [
  { id: "media", label: "media" },
  { id: "colour", label: "colour" },
  { id: "share", label: "share" },
  { id: "security", label: "security" },
  { id: "code", label: "code" },
];

function getToolDetails(tool, index) {
  return {
    ...(TOOL_DETAILS[tool.slug] || {
      rail: "media",
      eyebrow: `Tool ${String(index + 1).padStart(2, "0")}`,
      kicker: "Fast browser-first utility.",
      body: tool.summary,
      tags: ["Browser-first", "No signup", "Fast workflow"],
      stats: [["Live", "tool"]],
      icon: ImageIcon,
    }),
    image: TOOL_IMAGES[tool.slug],
  };
}

function GeneratedVisual({ tool, details }) {
  if (details.rail === "colour") {
    const palettes = [
      ["#14213D", "#6A7F5A", "#A7B79A", "#E7E5D6", "#F7F6F1"],
      ["#07101F", "#4C5B49", "#9EA990", "#D8B26E", "#F4EFE7"],
      ["#E7ECE7", "#C9D1C6", "#9EAA9C", "#6F7C6F", "#3E463E"],
    ];
    const colors = palettes[tool.slug.length % palettes.length];
    return (
      <div className="grid h-full content-center gap-4 p-6">
        <div className="flex gap-3">
          {colors.map((color) => (
            <span key={color} className="h-28 flex-1 rounded-2xl shadow-inner" style={{ backgroundColor: color }} />
          ))}
        </div>
        <div className="grid grid-cols-5 gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
          {colors.map((color) => (
            <span key={color} className="truncate">
              {color}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="relative h-48 w-48 rounded-[2rem] bg-primary/10">
        <details.icon className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 text-primary" />
        <span className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-[#e7e5d6]" />
        <span className="absolute -bottom-5 -left-5 h-24 w-24 rounded-full bg-primary/15" />
      </div>
    </div>
  );
}

function ToolVisual({ tool, details }) {
  return (
    <div className="relative overflow-hidden">
      <div className="flex h-11 items-center gap-2 border-b border-slate-200/80">
        <span className="h-2.5 w-2.5 rounded-full bg-primary/45" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        <span className="ml-auto truncate font-mono text-[10px] lowercase tracking-[0.18em] text-slate-400">
          colormind.space/{tool.href.replace("/tools/", "")}
        </span>
      </div>

      <div className="relative mt-7 min-h-[330px] overflow-hidden rounded-[1.6rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.72),rgba(244,241,234,0.52))]">
        {details.image ? (
          <div className="relative h-[330px]">
            <Image
              src={details.image}
              alt={`${tool.name} preview`}
              fill
              quality={92}
              sizes="(min-width: 1024px) 50vw, 90vw"
              className="object-contain p-5"
            />
          </div>
        ) : (
          <GeneratedVisual tool={tool} details={details} />
        )}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <p className="text-sm leading-6 text-slate-500">
          {details.kicker}
        </p>
        <span className="h-10 w-24 rounded-full bg-gradient-to-r from-primary/90 to-[#aab895]" />
      </div>
    </div>
  );
}

export default function HomeToolRails({ tools }) {
  const liveTools = useMemo(
    () => tools.filter((tool) => tool.href).map((tool, index) => ({ ...tool, details: getToolDetails(tool, index) })),
    [tools],
  );
  const [activeSlug, setActiveSlug] = useState(liveTools[0]?.slug);
  const activeIndex = Math.max(0, liveTools.findIndex((tool) => tool.slug === activeSlug));
  const activeTool = liveTools[activeIndex] || liveTools[0];
  const activeDetails = activeTool?.details;

  if (!activeTool) return null;

  const setRail = (rail) => {
    const next = liveTools.find((tool) => tool.details.rail === rail);
    if (next) setActiveSlug(next.slug);
  };

  const move = (direction) => {
    const nextIndex = (activeIndex + direction + liveTools.length) % liveTools.length;
    setActiveSlug(liveTools[nextIndex].slug);
  };

  return (
    <section id="tool-rails" className="premium-flow-section relative overflow-hidden bg-[#fbfaf7] px-4 py-[4.5rem] md:px-6 md:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_50%_0%,rgba(108,121,88,0.12),transparent_34rem)]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-primary">
                Live kits
              </p>
              <h2 className="mt-2 font-heading text-4xl leading-none text-slate-950 md:text-5xl">
                Choose your lane.
              </h2>
            </div>
            {RAILS.map((rail) => {
              const count = liveTools.filter((tool) => tool.details.rail === rail.id).length;
              if (!count) return null;
              const isActive = activeDetails.rail === rail.id;
              return (
                <button
                  key={rail.id}
                  type="button"
                  onClick={() => setRail(rail.id)}
                  className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                    isActive
                      ? "border-primary bg-primary text-white"
                      : "border-slate-200 bg-white/75 text-slate-600 hover:border-primary/35 hover:text-primary"
                  }`}
                >
                  {rail.label}
                  <span className={isActive ? "text-white/80" : "text-slate-400"}>{count}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">
            <span>Kit {String(activeIndex + 1).padStart(2, "0")} / {String(liveTools.length).padStart(2, "0")}</span>
            <span className="hidden h-px w-16 bg-slate-300 md:block" />
            <span>Group {activeDetails.rail}</span>
          </div>
        </div>

        <div className="relative mb-10 border-y border-slate-200/80 py-4">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#fbfaf7] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-20 z-10 hidden w-16 bg-gradient-to-l from-[#fbfaf7] to-transparent md:block" />
          <div className="absolute right-0 top-1/2 z-20 hidden -translate-y-1/2 items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => move(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-600 ring-1 ring-slate-200 transition hover:-translate-x-0.5 hover:text-primary"
              aria-label="Previous tool"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-600 ring-1 ring-slate-200 transition hover:translate-x-0.5 hover:text-primary"
              aria-label="Next tool"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Swiper
            modules={[FreeMode]}
            freeMode
            slidesPerView="auto"
            spaceBetween={26}
            className="home-tool-rail-swiper !pr-24"
          >
            {liveTools.map((tool, index) => {
              const isActive = tool.slug === activeTool.slug;
              return (
                <SwiperSlide key={tool.slug} className="!w-auto">
                  <button
                    type="button"
                    onClick={() => setActiveSlug(tool.slug)}
                    className={`group relative flex items-baseline gap-2 whitespace-nowrap py-1 text-left transition ${
                      isActive ? "text-slate-950" : "text-slate-400 hover:text-primary"
                    }`}
                  >
                    <span className="font-mono text-[10px]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-heading text-2xl md:text-3xl">{tool.name}</span>
                    <span className="text-primary">-</span>
                    {isActive && (
                      <span className="absolute -bottom-[17px] left-0 h-1 w-full rounded-full bg-primary" />
                    )}
                  </button>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        <div className="border-y border-slate-200/75 py-8 md:py-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <ToolVisual tool={activeTool} details={activeDetails} />

            <div className="relative max-w-xl lg:pl-10">
              <div className="absolute bottom-2 left-0 top-2 hidden w-px bg-slate-200 lg:block" />
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-primary">
                  {activeDetails.eyebrow}
                </p>
                <span className="h-px w-12 bg-slate-300" />
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                  live tool
                </span>
              </div>
              <h2 className="mt-4 font-heading text-[clamp(3rem,5vw,5rem)] leading-[0.9] text-slate-950">
                {activeTool.name}
              </h2>
              <p className="mt-2 font-heading text-2xl font-bold not-italic leading-tight text-primary">
                {activeDetails.kicker}
              </p>
              <p className="mt-6 text-base leading-8 text-slate-600 md:text-lg">
                {activeDetails.body}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {activeDetails.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/55 px-4 py-2 text-sm font-semibold text-slate-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-9 grid grid-cols-3 gap-4 border-y border-slate-200 py-5">
                {activeDetails.stats.map(([value, label]) => (
                  <div key={`${value}-${label}`}>
                    <p className="font-heading text-4xl leading-none text-slate-950">{value}</p>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.26em] text-slate-400">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={activeTool.href}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-slate-950 px-7 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-primary"
                >
                  Open
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/tools"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/75 px-6 text-sm font-semibold text-primary transition hover:border-primary/40"
                >
                  All live tools
                  <Link2 className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
