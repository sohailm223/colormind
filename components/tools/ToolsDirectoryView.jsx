"use client";

import Link from "next/link";
import {
  ArrowRight,
  Blend,
  Code2,
  Crosshair,
  Download,
  Gauge,
  Grid2X2,
  KeyRound,
  Maximize2,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Stethoscope,
  UploadCloud,
} from "lucide-react";

import { LIVE_TOOLS } from "@/data/tools";
import { trackEvent } from "@/lib/analytics";
import {
  categoryHref,
  groupToolsByCategory,
  orderedToolCategories,
  TOOL_CATEGORY_META,
} from "@/lib/toolsDirectory";

const toolVisuals = {
  "image-optimizer": {
    Icon: Gauge,
    tint: "bg-emerald-50 text-primary",
    ring: "ring-emerald-200",
    short: "Compress images without losing the polished finish.",
  },
  "image-resizer": {
    Icon: Maximize2,
    tint: "bg-sky-50 text-sky-800",
    ring: "ring-sky-200",
    short: "Resize, crop, and prepare exact formats.",
  },
  "image-downloader": {
    Icon: Download,
    tint: "bg-indigo-50 text-indigo-800",
    ring: "ring-indigo-200",
    short: "Find page images and download selected assets.",
  },
  "image-converter": {
    Icon: RefreshCw,
    tint: "bg-lime-50 text-lime-800",
    ring: "ring-lime-200",
    short: "Convert PNG, JPG, WebP, AVIF, and GIF.",
  },
  "password-generator": {
    Icon: KeyRound,
    tint: "bg-amber-50 text-amber-800",
    ring: "ring-amber-200",
    short: "Generate, save, and organize strong passwords.",
  },
  filedrops: {
    Icon: UploadCloud,
    tint: "bg-orange-50 text-orange-800",
    ring: "ring-orange-200",
    short: "Share temporary files with expiring links.",
  },
  "code-diff-checker": {
    Icon: Code2,
    tint: "bg-cyan-50 text-cyan-800",
    ring: "ring-cyan-200",
    short: "Compare code locally with clean diff signals.",
  },
  colorlens: {
    Icon: Crosshair,
    tint: "bg-violet-50 text-violet-800",
    ring: "ring-violet-200",
    short: "Identify real recognized colour names.",
  },
  "palette-studio": {
    Icon: Sparkles,
    tint: "bg-emerald-50 text-primary",
    ring: "ring-emerald-200",
    short: "Generate, lock, share, and export accessible palettes.",
  },
  "color-palette": {
    Icon: Grid2X2,
    tint: "bg-fuchsia-50 text-fuchsia-800",
    ring: "ring-fuchsia-200",
    short: "Browse palettes by mood, style, and use case.",
  },
  "gradient-generator": {
    Icon: Blend,
    tint: "bg-teal-50 text-teal-800",
    ring: "ring-teal-200",
    short: "Layer, animate, and export CSS gradients as code.",
  },
  "image-doctor": {
    Icon: Stethoscope,
    tint: "bg-emerald-50 text-emerald-800",
    ring: "ring-emerald-200",
    short: "Diagnose broken, bloated, and invisible website images.",
  },
};

const popularSlugs = ["palette-studio", "colorlens", "filedrops"];

function ToolIcon({ tool, size = "lg" }) {
  const visual = toolVisuals[tool.slug] || {
    Icon: Shield,
    tint: "bg-slate-50 text-primary",
    ring: "ring-slate-200",
  };
  const Icon = visual.Icon;
  const boxSize = size === "sm" ? "h-12 w-12 rounded-2xl" : "h-16 w-16 rounded-[1.25rem]";
  const iconSize = size === "sm" ? "h-5 w-5" : "h-7 w-7";

  return (
    <span className={`grid shrink-0 place-items-center ring-1 ${boxSize} ${visual.tint} ${visual.ring}`}>
      <Icon className={iconSize} />
    </span>
  );
}

function ToolCard({ tool, featured = false }) {
  const visual = toolVisuals[tool.slug] || { short: tool.summary };
  const meta = TOOL_CATEGORY_META[tool.category] || {
    title: tool.category || "Tool",
    eyebrow: "Workflow",
    accent: "from-primary to-slate-700",
  };

  return (
    <Link
      href={tool.href}
      onClick={() =>
        trackEvent("tool_open", {
          tool_slug: tool.slug,
          tool_name: tool.name,
          source: "tools_directory",
        })
      }
      className={`group relative overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white/90 p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-white ${
        featured ? "min-h-[152px]" : "min-h-[142px]"
      }`}
    >
      <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${meta.accent}`} />
      <div className="flex items-start gap-4">
        <ToolIcon tool={tool} size={featured ? "lg" : "sm"} />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary">
            {meta.title}
          </p>
          <h3 className="mt-3 font-heading text-2xl leading-none text-slate-950">
            {tool.name}
          </h3>
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
            {visual.short || tool.summary}
          </p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-500 transition group-hover:border-primary/30 group-hover:bg-primary group-hover:text-white">
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export default function ToolsDirectoryView({ activeCategory = null }) {
  const toolsByCategory = groupToolsByCategory(LIVE_TOOLS);
  const orderedCategories = orderedToolCategories(LIVE_TOOLS);
  const activeMeta = activeCategory ? TOOL_CATEGORY_META[activeCategory] : null;
  const visibleTools = activeCategory ? toolsByCategory[activeCategory] || [] : LIVE_TOOLS;
  const popularTools = popularSlugs
    .map((slug) => LIVE_TOOLS.find((tool) => tool.slug === slug))
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-950">
      <section className="relative bg-[#f6f3ee] overflow-hidden px-4 pb-10 pt-14 md:px-8 md:pb-14 md:pt-20">
        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-4 py-2 text-[11px] font-black uppercase tracking-[0.28em] text-primary shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                {activeMeta?.eyebrow || "Your toolbox"}
              </p>
              <h1 className="tool-startup-title mt-6 max-w-4xl text-slate-950">
                {activeMeta ? activeMeta.title : "Choose a tool. Make progress."}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                {activeMeta?.description ||
                  "Everything you need to create, edit, secure, and build in one thoughtful browser toolkit."}
              </p>
            </div>
          </div>

          <Link
            href="/search"
            className="mt-9 flex h-[72px] w-full items-center gap-5 rounded-[1.15rem] border border-slate-200 bg-white/88 px-5 text-slate-500 transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white hover:text-slate-950 sm:px-6"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-50 text-slate-500">
              <Search className="h-6 w-6" />
            </span>
            <span className="flex-1 text-base font-semibold sm:text-lg">Search tools</span>
            <span className="hidden rounded-full bg-[#f4f5ef] px-4 py-2 text-sm font-black text-primary sm:inline-flex">
              {visibleTools.length} {visibleTools.length === 1 ? "tool" : "tools"}
            </span>
          </Link>

          <nav className="mt-10 flex gap-3 overflow-x-auto pb-2 thin-scroll" aria-label="Tool categories">
            <Link
              href="/tools"
              className={`shrink-0 rounded-full border px-5 py-3 text-sm font-bold transition ${
                !activeCategory
                  ? "border-primary bg-primary text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-primary/30 hover:text-primary"
              }`}
            >
              All tools
            </Link>
            {orderedCategories.map((category) => {
              const meta = TOOL_CATEGORY_META[category] || { title: category };
              return (
                <Link
                  key={category}
                  href={categoryHref(category)}
                  className={`shrink-0 rounded-full border px-5 py-3 text-sm font-bold transition ${
                    activeCategory === category
                      ? "border-primary bg-primary text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-primary/30 hover:text-primary"
                  }`}
                >
                  {meta.title}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 md:px-8 md:pb-24">
        {!activeCategory && (
          <div className="mb-10">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.28em] text-primary">Popular</p>
                <h2 className="mt-2 font-heading text-3xl text-slate-950">Popular right now</h2>
              </div>
              <Link href="/tools/categories/colour-design" className="hidden items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-primary sm:inline-flex">
                Browse categories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              {popularTools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} featured />
              ))}
            </div>
          </div>
        )}

        {activeCategory ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {visibleTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} featured />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {orderedCategories.map((category) => {
              const meta = TOOL_CATEGORY_META[category] || { title: category, description: "" };
              return (
                <section key={category}>
                  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[0.28em] text-primary">
                        {meta.eyebrow}
                      </p>
                      <h2 className="mt-2 font-heading text-3xl text-slate-950">{meta.title}</h2>
                    </div>
                    <Link href={categoryHref(category)} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-primary">
                      View category
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="grid gap-5 lg:grid-cols-3">
                    {toolsByCategory[category].map((tool) => (
                      <ToolCard key={tool.slug} tool={tool} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
