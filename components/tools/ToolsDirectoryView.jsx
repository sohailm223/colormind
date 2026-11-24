"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";

import { LIVE_TOOLS } from "@/data/tools";
import { trackEvent } from "@/lib/analytics";
import {
  categoryHref,
  groupToolsByCategory,
  orderedToolCategories,
  TOOL_CATEGORY_META,
} from "@/lib/toolsDirectory";
import DevWindow from "@/components/ui/DevWindow";
import { THEME, mono, label } from "@/lib/designTokens";

/* ============================ design tokens ============================ */


/* colour per category id (the keys of TOOL_CATEGORY_META); unknown ids get olive */
const CATEGORY_LOOK = {
  image: { color: "#1d6a82", tint: "#e1f1f5" },
  "colour-design": { color: "#5b3fb0", tint: "#ece8fa" },
  design: { color: "#a8335f", tint: "#fbe6ee" },
  "security-productivity": { color: "#9a5b12", tint: "#faeedb" },
  developer: { color: "#2a55b0", tint: "#e3ebfb" },
};
const FALLBACK_LOOK = { color: "#4d6330", tint: "#eef3dc" };
/* match by category id OR by the slug of its title, so it works whatever the ids are */
const slugify = (value) => String(value || "").toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const catKey = (category) => slugify(TOOL_CATEGORY_META[category]?.title || category);
const lookFor = (category) => CATEGORY_LOOK[category] || CATEGORY_LOOK[catKey(category)] || FALLBACK_LOOK;

/* short mono badge per tool slug (falls back to initials of the name) */
const BADGES = {
  "image-optimizer": "opt",
  "image-resizer": "rsz",
  "image-downloader": "dl",
  "image-converter": "cnv",
  colorlens: "nam",
  "palette-studio": "pal",
  "color-palette": "gen",
  "gradient-generator": "grd",
  "password-generator": "pwd",
  filedrops: "drop",
  "code-diff-checker": "diff",
};
const badgeFor = (tool) =>
  BADGES[tool.slug] ||
  String(tool.name || "")
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .toLowerCase()
    .slice(0, 3);

/* one-line card copy (falls back to tool.summary) */
const SHORT = {
  "image-optimizer": "Compress images without losing the polished finish.",
  "image-resizer": "Resize, crop, and prepare exact formats.",
  "image-downloader": "Find page images and download selected assets.",
  "image-converter": "Convert HEIC/HEIF inputs to PNG, JPG, WebP, AVIF, or GIF.",
  "password-generator": "Generate, save, and organize strong passwords.",
  filedrops: "Share temporary files with expiring links.",
  "code-diff-checker": "Compare code locally with clean diff signals.",
  colorlens: "Identify real recognized colour names.",
  "palette-studio": "Generate, lock, share, and export accessible palettes.",
  "color-palette": "Browse palettes by mood, style, and use case.",
  "gradient-generator": "Build, animate, and export CSS gradients.",
};

/* categories that make up the separate "design tools" section */
const DESIGN_CATEGORIES = ["colour-design", "design"];

const popularSlugs = ["palette-studio", "colorlens", "filedrops"];
const FACTS = ["no signup", "runs in your browser", "FileDrops up to 5 GB per file"];

const trackOpen = (tool) =>
  trackEvent("tool_open", { tool_slug: tool.slug, tool_name: tool.name, source: "tools_directory" });

/* ============================ small pieces ============================ */

function Badge({ tool }) {
  const { color, tint } = lookFor(tool.category);
  return (
    <span
      aria-hidden="true"
      style={{ background: tint, color }}
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] font-mono text-[13px] font-bold"
    >
      {badgeFor(tool)}
    </span>
  );
}

const copyFor = (tool) => SHORT[tool.slug] || tool.summary;
const taglineFor = (category) => String(TOOL_CATEGORY_META[category]?.eyebrow || "").toLowerCase();
const titleFor = (category) => TOOL_CATEGORY_META[category]?.title || category || "Tool";

/* popular tile */
function PopularTile({ tool }) {
  const { color } = lookFor(tool.category);
  return (
    <Link
      href={tool.href}
      onClick={() => trackOpen(tool)}
      style={{ borderTopColor: color }}
      className="group block rounded-xl border border-t-[3px] border-[var(--d-line)] bg-white p-[22px] transition hover:-translate-y-[3px]"
    >
      <span className="flex items-start justify-between">
        <Badge tool={tool} />
        <ArrowUpRight className="h-4 w-4 text-[#8b917a] transition-colors group-hover:text-[var(--d-ink)]" aria-hidden="true" />
      </span>
      <span className={`${mono} mb-1.5 mt-[18px] block text-xs`} style={{ color }}>{titleFor(tool.category).toLowerCase()}</span>
      <span className="block font-heading text-2xl font-bold leading-[1.1] tracking-[-0.02em] text-[var(--d-ink)]">{tool.name}</span>
      <span className="mt-1.5 block text-sm leading-6 text-[var(--d-muted)]">{copyFor(tool)}</span>
    </Link>
  );
}

/* directory row */
function ToolRow({ tool }) {
  const { color } = lookFor(tool.category);
  return (
    <Link
      href={tool.href}
      onClick={() => trackOpen(tool)}
      style={{ "--c": color }}
      className="group grid grid-cols-[48px_minmax(0,1fr)] items-center gap-5 border-l-[3px] border-t border-l-transparent border-t-[#eef0e2] px-6 py-3.5 hover:border-l-[var(--c)] hover:bg-[#f7f9ee] sm:grid-cols-[48px_minmax(0,1fr)_5.5rem]"
    >
      <Badge tool={tool} />
      <span className="min-w-0">
        <span className="block font-heading text-[1.2rem] font-bold leading-tight text-[var(--d-ink)]">{tool.name}</span>
        <span className="block text-sm text-[var(--d-muted)]">{copyFor(tool)}</span>
      </span>
      <span className={`${mono} hidden items-center justify-end gap-1.5 text-xs text-[#8b917a] group-hover:text-[var(--c)] sm:flex`}>
        open <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </Link>
  );
}

/* ============================ view ============================ */

export default function ToolsDirectoryView({ activeCategory = null }) {
  const toolsByCategory = groupToolsByCategory(LIVE_TOOLS);
  const orderedCategories = orderedToolCategories(LIVE_TOOLS);
  const activeMeta = activeCategory ? TOOL_CATEGORY_META[activeCategory] : null;
  const visibleTools = activeCategory ? toolsByCategory[activeCategory] || [] : LIVE_TOOLS;
  const popularTools = popularSlugs
    .map((slug) => LIVE_TOOLS.find((tool) => tool.slug === slug))
    .filter(Boolean);

  const treeItems = [
    { key: null, href: "/tools", name: "all tools", count: LIVE_TOOLS.length },
    ...orderedCategories.map((category) => ({
      key: category,
      href: categoryHref(category),
      name: titleFor(category).toLowerCase(),
      count: (toolsByCategory[category] || []).length,
    })),
  ];

  const chip = (active) =>
    `${mono} inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs transition-colors ${
      active
        ? "border-[var(--d-ink)] bg-[var(--d-ink)] text-[#f6f4ee]"
        : "border-[var(--d-line)] text-[var(--d-muted)] hover:border-[var(--d-accent-line)] hover:text-[var(--d-ink)]"
    }`;

  /* design tools get their own section; everything else is utilities */
  const designCategories = orderedCategories.filter((c) => DESIGN_CATEGORIES.includes(c) || DESIGN_CATEGORIES.includes(catKey(c)));
  const utilityCategories = orderedCategories.filter((c) => !DESIGN_CATEGORIES.includes(c) && !DESIGN_CATEGORIES.includes(catKey(c)));
  const sections = activeCategory
    ? [{ key: "active", title: null, window: `~/toolbox/${activeCategory}`, bar: "#eef0e2", categories: [activeCategory] }]
    : [
        designCategories.length > 0 && { key: "design", eyebrow: "create", title: "Design tools", window: "~/toolbox/design", bar: "#ece8fa", categories: designCategories },
        utilityCategories.length > 0 && { key: "utilities", eyebrow: "build and ship", title: "Utilities", window: "~/toolbox/utilities", bar: "#eef0e2", categories: utilityCategories },
      ].filter(Boolean);

  const renderGroup = (category) => {
    const { color } = lookFor(category);
    const tools = toolsByCategory[category] || [];
    const tagline = taglineFor(category);
    const Heading = activeCategory ? "h2" : "h3";
    return (
      <div key={category} id={category} className="scroll-mt-24 border-b border-[var(--d-line)] last:border-b-0">
        <div className="flex items-center bg-[var(--d-editor)] px-6 pb-2.5 pt-[18px]">
          <span className="mr-2.5 inline-block h-[9px] w-[9px] rounded-full" style={{ background: color }} aria-hidden="true" />
          <Heading className="font-heading text-[1.4rem] font-extrabold leading-tight tracking-[-0.01em] text-[var(--d-ink)]">{titleFor(category)}</Heading>
          {tagline ? <span className={`${mono} ml-3.5 hidden text-xs text-[var(--d-muted)] md:inline`}>// {tagline}</span> : null}
          <span className={`${mono} ml-auto flex items-center gap-3 text-xs text-[var(--d-muted)]`}>
            {!activeCategory ? (
              <Link href={categoryHref(category)} className="inline-flex min-h-11 items-center gap-1.5 hover:text-[var(--d-ink)]">
                view category <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null}
            {tools.length}
          </span>
        </div>
        {tools.map((tool) => <ToolRow key={tool.slug} tool={tool} />)}
      </div>
    );
  };

  const treeLink = (item) => {
    const active = (activeCategory || null) === item.key;
    return (
      <Link
        key={item.key || "all"}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`${mono} mb-0.5 flex min-h-10 items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-[13px] ${
          active ? "bg-[var(--d-ink)] text-[#f6f4ee]" : "text-[var(--d-muted)] hover:bg-[#eef0e2] hover:text-[var(--d-ink)]"
        }`}
      >
        <span className="flex items-center">
          {item.key ? <i className="mr-2.5 inline-block h-[9px] w-[9px] rounded-full" style={{ background: lookFor(item.key).color }} /> : null}
          {item.name}
        </span>
        <span>{item.count}</span>
      </Link>
    );
  };
  const item = (category) => treeItems.find((t) => t.key === category);

  return (
    <main className="min-h-screen bg-[var(--d-bg)] font-sans text-[var(--d-text)]" style={THEME}>
      {/* -------------------------------------------------------- hero */}
      <section className="bg-gradient-to-b from-[#eceee0] to-[var(--d-bg)] px-5 pb-14 pt-12 sm:px-6 md:px-8 md:pb-16 md:pt-16 xl:px-10 2xl:px-12">
        <div className="mx-auto w-full max-w-[72.5rem]">
          <p className={label}>$ ls ~/toolbox{activeCategory ? `/${activeCategory}` : ""}</p>
          <h1 className="mt-3.5 max-w-[14ch] font-heading text-[clamp(2.6rem,5.4vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-[var(--d-ink)]">
            {activeMeta ? activeMeta.title : "Choose a tool. Make progress."}
          </h1>
          <p className="mb-8 mt-4 max-w-[35rem] text-lg leading-8 text-[#4a4e3e]">
            {activeMeta?.description ||
              "Everything you need to create, edit, secure, and build in one thoughtful browser toolkit."}
          </p>

          <Link
            href="/search"
            className="flex min-h-[60px] items-center gap-3 rounded-xl border border-[#cfd4bb] bg-white px-[18px] font-mono text-[15px] text-[var(--d-muted)] shadow-[0_18px_40px_-28px_rgba(40,45,25,0.4)] transition-colors hover:border-[var(--d-accent-line)] hover:text-[var(--d-ink)]"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">search tools…</span>
            <span className="text-xs">{visibleTools.length} {visibleTools.length === 1 ? "tool" : "tools"}</span>
          </Link>

          <p className={`${mono} mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-[#3d4a28]`}>
            {FACTS.map((fact) => <span key={fact}>✓ {fact}</span>)}
          </p>
        </div>
      </section>

      {/* ---------------------------------------------- popular right now */}
      {!activeCategory && popularTools.length > 0 ? (
        <section className="px-5 pb-16 sm:px-6 md:px-8 xl:px-10 2xl:px-12">
          <div className="mx-auto w-full max-w-[72.5rem]">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className={`${label} mb-2`}>// popular</p>
                <h2 className="font-heading text-[2.1rem] leading-[1.1] tracking-[-0.02em] text-[var(--d-ink)]">Popular right now</h2>
              </div>
              <Link href="/tools/categories/colour-design" className={`${mono} hidden items-center gap-2 text-xs text-[var(--d-muted)] hover:text-[var(--d-ink)] sm:inline-flex`}>
                browse categories <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {popularTools.map((tool) => <PopularTile key={tool.slug} tool={tool} />)}
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------- categories + directory */}
      <section className="px-5 pb-20 sm:px-6 md:px-8 md:pb-24 xl:px-10 2xl:px-12">
        <div className="mx-auto grid w-full max-w-[72.5rem] items-start gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
          {/* sticky category tree (desktop) */}
          <aside className="hidden lg:sticky lg:top-24 lg:block">
            <p className={`${label} mb-3`}>$ tree categories/</p>
            <nav aria-label="Tool categories">
              {treeLink(treeItems[0])}
              {designCategories.length > 0 ? (
                <>
                  <p className={`${mono} mb-1 mt-4 px-3 text-xs text-[var(--d-accent)]`}>design/</p>
                  {designCategories.map((c) => treeLink(item(c)))}
                </>
              ) : null}
              {utilityCategories.length > 0 ? (
                <>
                  <p className={`${mono} mb-1 mt-4 px-3 text-xs text-[var(--d-accent)]`}>utilities/</p>
                  {utilityCategories.map((c) => treeLink(item(c)))}
                </>
              ) : null}
            </nav>
            <p className={`${mono} mt-4 px-3 text-xs text-[var(--d-muted)]`}>{LIVE_TOOLS.length} tools · {orderedCategories.length} categories</p>
          </aside>

          {/* category chips (mobile) */}
          <nav aria-label="Tool categories" className="-mx-5 flex gap-2 overflow-x-auto px-5 lg:hidden">
            {treeItems.map((item) => (
              <Link key={item.key || "all"} href={item.href} aria-current={(activeCategory || null) === item.key ? "page" : undefined} className={chip((activeCategory || null) === item.key)}>
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="min-w-0 space-y-12">
            {sections.map((section) => (
              <div key={section.key}>
                {section.title ? (
                  <div className="mb-4">
                    <p className={`${label} mb-1.5`}>// {section.eyebrow}</p>
                    <h2 className="font-heading text-[2rem] leading-[1.1] tracking-[-0.02em] text-[var(--d-ink)]">{section.title}</h2>
                  </div>
                ) : null}
                <DevWindow title={section.window} barColor={section.bar} className="bg-white">
                  {section.categories.map(renderGroup)}
                </DevWindow>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}