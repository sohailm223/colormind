"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock3,
  Code2,
  Download,
  FileCode2,
  Grid2X2,
  ImageIcon,
  KeyRound,
  Maximize2,
  Menu,
  Palette,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Wrench,
} from "lucide-react";
import AccountDropdown from "@/components/account/AccountDropdown";

import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LIVE_TOOLS } from "@/data/tools";
import { categoryHref } from "@/lib/toolsDirectory";
import { getRecentToolSlugs, rememberRecentTool } from "@/lib/toolActivity";

const TOOL_ICONS = {
  "image-optimizer": ImageIcon,
  "image-resizer": Maximize2,
  "image-downloader": Download,
  "image-converter": RefreshCw,
  "password-generator": KeyRound,
  filedrops: Shield,
  "code-diff-checker": Code2,
  colorlens: Palette,
  "palette-studio": Sparkles,
  "color-palette": Palette,
  "gradient-generator": Sparkles,
};

const CATEGORY_STYLES = {
  Image: {
    dot: "bg-sky-500",
    tint: "border-sky-100 bg-gradient-to-br from-sky-50 to-white text-sky-900 hover:border-sky-200",
    glow: "group-hover/category:bg-sky-500/10",
    title: "Image studio",
  },
  Color: {
    dot: "bg-emerald-500",
    tint: "border-emerald-100 bg-gradient-to-br from-emerald-50 to-white text-emerald-900 hover:border-emerald-200",
    glow: "group-hover/category:bg-emerald-500/10",
    title: "Colour & design",
  },
  Design: {
    dot: "bg-violet-500",
    tint: "border-violet-100 bg-gradient-to-br from-violet-50 to-white text-violet-900 hover:border-violet-200",
    glow: "group-hover/category:bg-violet-500/10",
    title: "Design tools",
  },
  Security: {
    dot: "bg-lime-500",
    tint: "border-lime-100 bg-gradient-to-br from-lime-50 to-white text-lime-900 hover:border-lime-200",
    glow: "group-hover/category:bg-lime-500/10",
    title: "Security",
  },
  Developer: {
    dot: "bg-amber-400",
    tint: "border-amber-100 bg-gradient-to-br from-amber-50 to-white text-amber-900 hover:border-amber-200",
    glow: "group-hover/category:bg-amber-500/10",
    title: "Developer",
  },
};

function iconFor(tool) {
  return TOOL_ICONS[tool?.slug] || Wrench;
}

function isActiveTool(pathname, tool) {
  if (!tool?.href) return false;
  if (tool.slug === "image-converter") return pathname.startsWith("/tools/image-converter");
  return pathname === tool.href || pathname.startsWith(`${tool.href}/`);
}

function getStoredRecent() {
  return getRecentToolSlugs();
}

function NavIcon({ href, label, active, Icon }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className={`group relative grid h-11 w-11 place-items-center rounded-2xl transition duration-300 ${
        active
          ? "bg-[#eef1eb] text-primary shadow-[inset_4px_0_0_var(--brand-primary)]"
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-950"
      }`}
    >
      <Icon className="h-5 w-5" />
    </Link>
  );
}

function ToolRow({ tool, active, compact = false, onClick }) {
  const Icon = iconFor(tool);

  return (
    <Link
      href={tool.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition duration-300 ${
        active
          ? "border-primary/20 bg-[#eef1eb] text-primary shadow-[inset_4px_0_0_var(--brand-primary)]"
          : "border-transparent bg-transparent text-slate-700 hover:border-slate-200 hover:bg-[#f7f8f4] hover:text-slate-950"
      }`}
    >
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
          active ? "border-primary/20 bg-white text-primary" : "border-slate-200 bg-white text-slate-500"
        }`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{tool.name}</span>
        {!compact && <span className="mt-0.5 block truncate text-[15px] text-slate-500">{tool.summary}</span>}
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
}

function AccountControl({ compact = false, size = "md", align }) {
  return <AccountDropdown compact={compact} size={size} align={align || (compact ? "left" : "right")} />;
}

export default function ToolSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [recentSlugs, setRecentSlugs] = useState([]);
  const railRef = useRef(null);

  const activeTool = useMemo(
    () => LIVE_TOOLS.find((tool) => isActiveTool(pathname, tool)) || null,
    [pathname],
  );

  const groupedTools = useMemo(() => {
    return LIVE_TOOLS.reduce((groups, tool) => {
      const category = tool.category || "Tools";
      groups[category] = groups[category] || [];
      groups[category].push(tool);
      return groups;
    }, {});
  }, []);

  const categories = Object.entries(groupedTools);
  const recentTools = (recentSlugs.length ? recentSlugs : ["image-converter", "filedrops", "color-palette"])
    .map((slug) => LIVE_TOOLS.find((tool) => tool.slug === slug))
    .filter(Boolean)
    .slice(0, 4);

  const relatedTools = activeTool
    ? LIVE_TOOLS.filter((tool) => tool.category === activeTool.category && tool.slug !== activeTool.slug).slice(0, 4)
    : LIVE_TOOLS.filter((tool) => ["image-converter", "color-palette", "filedrops"].includes(tool.slug));

  useEffect(() => {
    setRecentSlugs(getStoredRecent());
  }, []);

  useEffect(() => {
    if (!activeTool) return;

    setRecentSlugs((prev) => {
      return rememberRecentTool(activeTool.slug);
    });
  }, [activeTool]);

  // Land with the tool you are inside already lit and centred in the rail,
  // rather than scrolled back to the top of the list. The rail holds all ten
  // tools, so one edge of it is always off screen.
  useEffect(() => {
    const scroller = railRef.current;
    const current = scroller?.querySelector('[aria-current="page"]');
    if (!scroller || !current || typeof scroller.scrollTo !== "function") return;

    const max = scroller.scrollWidth - scroller.clientWidth;
    if (max <= 0) return;

    const centred = current.offsetLeft - (scroller.clientWidth - current.clientWidth) / 2;
    const left = Math.max(0, Math.min(centred, max));
    if (Math.abs(scroller.scrollLeft - left) < 2) return;

    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  }, [pathname]);

  const primaryNav = [
    "image-optimizer",
    "image-resizer",
    "image-downloader",
    "image-converter",
    "password-generator",
    "filedrops",
    "code-diff-checker",
    "color-palette",
  ]
    .map((slug) => LIVE_TOOLS.find((tool) => tool.slug === slug))
    .filter(Boolean)
    .map((tool) => ({
      href: tool.href,
      label: tool.name,
      Icon: iconFor(tool),
      active: isActiveTool(pathname, tool),
    }));

  const bottomLinks = [
    { name: "Blog", href: "/blog", Icon: BookOpen },
    { name: "Pro Tips", href: "/pro-tips", Icon: FileCode2 },
  ];

  return (
    <>
      <aside
        className="fixed left-0 top-0 z-[120] hidden h-[100vh] min-h-[600px] w-[72px] bg-white shadow-[14px_0_36px_rgba(15,23,42,0.06)] md:block"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <div className="flex h-full flex-col items-center px-3 py-4">
          <Link href="/" aria-label="PixHolm home" className="mb-5 grid h-12 w-12 place-items-center rounded-2xl">
            <Image src="/icon.png" alt="PixHolm Logo" width={42} height={42} className="h-10 w-10 object-contain" />
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            className="mb-4 grid h-11 w-11 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-primary/30 hover:bg-[#f7f8f4] hover:text-primary"
            aria-label="Open tools panel"
          >
            <Search className="h-5 w-5" />
          </button>

          <nav className="flex flex-1 flex-col items-center gap-2 overflow-y-auto overflow-x-visible pb-4 thin-scroll">
            {primaryNav.map((item) => (
              <NavIcon key={item.href} {...item} />
            ))}
          </nav>

          <div className="flex flex-col gap-2 border-t border-slate-200 pt-3">
            {bottomLinks.map(({ name, href, Icon }) => (
              <NavIcon key={href} href={href} label={name} Icon={Icon} active={pathname === href} />
            ))}
            <AccountControl compact />
          </div>
        </div>

        <div
          className={`absolute left-[72px] top-0 h-screen w-[340px] origin-left overflow-hidden border-r border-slate-200 bg-[#fbfaf7] shadow-[28px_0_80px_rgba(15,23,42,0.16)] transition duration-300 ease-out ${
            isOpen ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-5 opacity-0"
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-200 bg-white px-5 pb-5 pt-4">
              <Link href="/" className="flex items-center gap-3">
                <Image src="/icon.png" alt="PixHolm Logo" width={38} height={38} className="h-10 w-10 object-contain" />
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-slate-950">PixHolm</p>
                  <p className="text-[15px] font-semibold text-slate-500">Creative utility suite</p>
                </div>
              </Link>

              <Link
                href="/search"
                className="mt-5 flex h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-[#fbfaf7] px-3 text-[15px] font-semibold text-slate-500 shadow-sm transition hover:border-primary/30 hover:text-slate-950"
              >
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="flex-1">Search tools</span>
                <kbd className="rounded-lg bg-slate-50 px-2 py-1 text-[15px] font-semibold uppercase tracking-wide text-slate-400">
                  Ctrl K
                </kbd>
              </Link>

              <Link
                href="/tools"
                className="mt-4 flex items-center gap-4 overflow-hidden rounded-[1.35rem] bg-[#061b3a] p-3 text-white shadow-[0_16px_34px_rgba(6,27,58,0.22)] transition hover:-translate-y-0.5 hover:bg-[#08244d]"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
                  <Grid2X2 className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold">All tools</span>
                  <span className="mt-0.5 block text-[15px] font-semibold text-lime-300">Browse the toolbox</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 thin-scroll">
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[15px] font-semibold uppercase tracking-[0.18em] text-slate-500">Quick access</p>
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-1">
                  {(activeTool ? [activeTool] : [LIVE_TOOLS.find((tool) => tool.slug === "color-palette") || LIVE_TOOLS[0]]).map((tool) => (
                    <ToolRow key={tool.slug} tool={tool} active={isActiveTool(pathname, tool)} compact />
                  ))}
                </div>
              </section>

              <section className="mt-6">
                <p className="mb-2 text-[15px] font-semibold uppercase tracking-[0.18em] text-slate-500">Recently used</p>
                <div className="space-y-1">
                  {recentTools.map((tool) => (
                    <ToolRow key={tool.slug} tool={tool} active={isActiveTool(pathname, tool)} compact />
                  ))}
                </div>
              </section>

              <section className="mt-6">
                <p className="mb-2 text-[15px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  {activeTool ? `More ${activeTool.category} tools` : "Related tools"}
                </p>
                <div className="space-y-1">
                  {relatedTools.map((tool) => (
                    <ToolRow key={tool.slug} tool={tool} active={isActiveTool(pathname, tool)} compact />
                  ))}
                </div>
              </section>

              <section className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[15px] font-semibold uppercase tracking-[0.18em] text-slate-500">Categories</p>
                  <Link href="/tools" className="text-[15px] font-semibold uppercase tracking-[0.12em] text-primary">
                    View all
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {categories.map(([category, tools]) => {
                    const style = CATEGORY_STYLES[category] || {
                      dot: "bg-slate-300",
                      tint: "border-slate-200 bg-white text-slate-700",
                      glow: "group-hover/category:bg-slate-500/10",
                      title: category,
                    };
                    return (
                      <Link
                        key={category}
                        href={categoryHref(category)}
                        className={`group/category relative min-h-[84px] overflow-hidden rounded-[1.2rem] border p-3 text-left transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)] ${style.tint}`}
                      >
                        <span className={`absolute -right-5 -top-5 h-16 w-16 rounded-full transition duration-300 ${style.glow}`} />
                        <span className="relative flex h-full flex-col justify-between gap-4">
                          <span className="flex items-center justify-between gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full shadow-[0_0_0_4px_rgba(255,255,255,0.75)] ${style.dot}`} />
                            <ArrowRight className="h-3.5 w-3.5 text-current opacity-35 transition group-hover/category:translate-x-0.5 group-hover/category:opacity-80" />
                          </span>
                          <span>
                            <span className="block truncate text-[15px] font-semibold leading-tight">{style.title}</span>
                            <span className="mt-1 block text-[15px] font-semibold text-slate-500">
                              {tools.length} {tools.length === 1 ? "tool" : "tools"}
                            </span>
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            </div>

          </div>
        </div>
      </aside>

      <div className="fixed inset-x-0 top-0 z-[80] flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-xl md:hidden">
        <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="PixHolm home">
          <Image src="/icon.png" alt="PixHolm" width={32} height={32} className="h-8 w-8 flex-none object-contain" />
          <span className="truncate text-[15px] font-semibold text-slate-950">PixHolm</span>
        </Link>

        <div className="flex flex-none items-center gap-0.5">
        {/* The tools bar is this page's header, so search and the account live
            here too rather than only inside the menu sheet. */}
        <Link
          href="/search"
          aria-label="Go to search"
          className="grid h-10 w-10 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-900/[0.05] hover:text-primary"
        >
          <Search className="h-4.5 w-4.5" />
        </Link>

        <AccountControl compact size="sm" align="right" />

        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-[15px] font-semibold text-white"
              aria-label="Open tools menu"
            >
              <Menu className="h-4 w-4" />
              Tools
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(390px,92vw)] overflow-y-auto border-slate-200 bg-[#fbfaf7] p-5">
            <div className="pr-8">
              <p className="text-[15px] font-semibold uppercase tracking-[0.32em] text-primary">Tools menu</p>
              <h2 className="mt-3 text-3xl leading-none text-slate-950">Choose your workflow.</h2>
            </div>

            <Link
              href="/tools"
              className="mt-6 flex items-center gap-4 rounded-[1.35rem] bg-[#061b3a] p-3 text-white"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/10">
                <Grid2X2 className="h-6 w-6" />
              </span>
              <span className="flex-1">
                <span className="block text-base font-semibold">All tools</span>
                <span className="text-[15px] font-semibold text-lime-300">Browse the toolbox</span>
              </span>
              <ArrowRight className="h-5 w-5" />
            </Link>

            <div className="mt-6 space-y-6">
              {categories.map(([category, tools]) => (
                <section key={category}>
                  <p className="mb-2 text-[15px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {CATEGORY_STYLES[category]?.title || category}
                  </p>
                  <div className="space-y-2">
                    {tools.map((tool) => (
                      <SheetClose asChild key={tool.slug}>
                        <ToolRow tool={tool} active={isActiveTool(pathname, tool)} compact />
                      </SheetClose>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-6 grid gap-2">
              {bottomLinks.map(({ name, href, Icon }) => (
                <SheetClose asChild key={href}>
                  <Link
                    href={href}
                    className="flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-[15px] font-semibold text-slate-700"
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    {name}
                  </Link>
                </SheetClose>
              ))}
              <AccountControl />
            </div>
          </SheetContent>
        </Sheet>
        </div>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur-xl md:hidden"
        aria-label="Quick tools"
      >
        <div ref={railRef} className="relative flex gap-2 overflow-x-auto thin-scroll">
          {[
            { href: "/tools", name: "Tools", Icon: Grid2X2, active: pathname === "/tools" },
            // Every live tool, so whichever one you are inside is the one lit.
            // The rail scrolls sideways; it does not need a shortlist.
            ...LIVE_TOOLS.map((tool) => ({
              href: tool.href,
              name: tool.name.replace("Image ", ""),
              Icon: iconFor(tool),
              active: isActiveTool(pathname, tool),
            })),
          ].map(({ name, href, Icon, active }) => (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[56px] min-w-[72px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[15px] font-semibold transition-colors ${
                active ? "text-primary" : "text-slate-500 active:bg-slate-900/[0.04]"
              }`}
            >
              <span
                className={`grid h-7 w-14 place-items-center rounded-full transition-colors ${
                  active ? "bg-primary/12 text-primary" : "text-slate-500"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="max-w-[64px] truncate">{name}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
