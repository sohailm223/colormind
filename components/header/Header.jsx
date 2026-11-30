"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronDown,
  Code2,
  Image as ImageIcon,
  LayoutGrid,
  Menu,
  MoveUpRight,
  Palette,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import AccountDropdown from "@/components/account/AccountDropdown";
import MegaToolsMenu from "@/components/header/MegaToolsMenu";
import ColorStudioMegaMenu from "@/components/header/ColorStudioMegaMenu";
import { LIVE_TOOLS } from "@/data/tools";
import { COLOR_STUDIO_MENU_ITEMS } from "@/data/colorStudioTools";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const STICKY_OFFSET = 90;

/*
 * The tools that earn a permanent place in the bar, in the order they matter.
 *
 * `fits` is the narrowest viewport where the row still clears the centred logo,
 * measured in the browser rather than guessed. The logo is centred, so it splits
 * the header into two equal halves and the left nav can never use more than
 * (viewport - logo width) / 2 - page padding. That ceiling, not taste, is what
 * decides how many tools are visible at each width:
 *
 *   two tool links   → 1280px
 *   three tool links → 1400px
 *   four tool links  → 1760px
 *
 * Anything narrower than its `fits` width simply is not rendered, so the row can
 * never collide with the logo. A tool with no route is dropped, which keeps the
 * coming-soon entries out of the bar automatically.
 */
const NAV_TOOLS = [
  { slug: "filedrops", label: "FileDrops", isFeatured: true },
].map((entry) => ({ ...LIVE_TOOLS.find((tool) => tool.slug === entry.slug), ...entry })).filter((tool) => tool.href);

const RESOURCE_LINKS = [
  { label: "Blog", href: "/blog" },
  { label: "Pro Tips", href: "/pro-tips" },
  { label: "Contact", href: "/contact" },
];

const TOOL_CATEGORY_META = {
  Image: {
    icon: ImageIcon,
    description: "Optimize, resize, convert, and collect web-ready images.",
  },
  Color: {
    icon: Palette,
    description: "Name colours, browse palettes, and build brand-ready combinations.",
  },
  Design: {
    icon: Sparkles,
    description: "Build, animate and export CSS gradients for your next design.",
  },
  Security: {
    icon: ShieldCheck,
    description: "Generate safer passwords and share temporary files.",
  },
  Developer: {
    icon: Code2,
    description: "Review code changes and practical developer workflows.",
  },
};

const TOOL_GROUPS = LIVE_TOOLS.reduce((groups, tool) => {
  const category = tool.category || "Tools";
  if (!groups[category]) groups[category] = [];
  groups[category].push(tool);
  return groups;
}, {});

TOOL_GROUPS.Color = COLOR_STUDIO_MENU_ITEMS;

const TOOL_CATEGORY_ORDER = ["Image", "Color", "Security", "Developer", "Design"].filter(
  (category) => TOOL_GROUPS[category]?.length,
);

const FIRST_CATEGORY = TOOL_CATEGORY_ORDER[0] || "Tools";
function CategoryIcon({ category, className = "h-4 w-4" }) {
  const Icon = TOOL_CATEGORY_META[category]?.icon || LayoutGrid;
  return <Icon className={className} />;
}

/* Lightweight CSS motion keeps the global header out of the GSAP bundle. */
function Magnetic({ as: Tag = "div", strength: _strength, className = "", children, ...props }) {
  return (
    <Tag
      className={`transition-transform duration-300 ease-out hover:-translate-y-0.5 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

/* ---------------- Nav link with reveal underline ---------------- */
function NavLink({ href, children, highlighted = false, featured = false }) {
  return (
    <Link
      href={href}
      className={`group relative whitespace-nowrap px-2.5 py-2 text-[15px] font-medium transition-colors duration-300 2xl:px-3 2xl:text-sm ${
        featured
          ? "overflow-hidden rounded-full border border-[#718264]/45 bg-[linear-gradient(110deg,#171c15_0%,#293323_100%)] px-2.5 text-white shadow-[0_9px_24px_rgba(32,39,28,0.2)] hover:border-[#9aae88]/70 hover:text-white hover:shadow-[0_11px_28px_rgba(32,39,28,0.28)]"
          : highlighted
          ? "rounded-full bg-primary text-white shadow-sm hover:bg-[var(--brand-primary-hover)] hover:text-white"
          : "text-zinc-600 hover:text-zinc-900"
      }`}
    >
      {featured ? (
        <span className="relative z-10 inline-flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10 text-[#d9e8cc] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>{children}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-[#d9e8cc]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b9dc9f] shadow-[0_0_0_3px_rgba(185,220,159,0.12)]" />
            Send files
          </span>
        </span>
      ) : (
        <span className="relative z-10 inline-flex items-baseline gap-1.5">{children}</span>
      )}
      {!highlighted && !featured && <span className="absolute inset-x-2 bottom-1 h-[1.5px] origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100"
style={{ transitionTimingFunction: "cubic-bezier(0.65, 0, 0.35, 1)" }} />
      }
    </Link>
  );
}

export default function Header() {
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const colorMenuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const colorCloseTimerRef = useRef(null);
  /* True while the menu is open only because the pointer is inside the trigger. */
  const hoverOpenedRef = useRef(false);
  const colorHoverOpenedRef = useRef(false);
  const router = useRouter();

  const [isSticky, setIsSticky] = useState(false);
  const [height, setHeight] = useState(0);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [colorsOpen, setColorsOpen] = useState(false);
  const [searchLaunching, setSearchLaunching] = useState(false);
  const [shelfCategory, setShelfCategory] = useState(FIRST_CATEGORY);

  const openShelf = (category) => {
    setShelfCategory(category);
  };

  const shelfTools = TOOL_GROUPS[shelfCategory] || [];

  const openToolsMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    hoverOpenedRef.current = true;
    setColorsOpen(false);
    setToolsOpen(true);
  };

  const openColorMenu = () => {
    if (colorCloseTimerRef.current) window.clearTimeout(colorCloseTimerRef.current);
    colorHoverOpenedRef.current = true;
    setToolsOpen(false);
    setColorsOpen(true);
  };

  const closeColorMenu = () => {
    if (colorCloseTimerRef.current) window.clearTimeout(colorCloseTimerRef.current);
    colorCloseTimerRef.current = window.setTimeout(() => setColorsOpen(false), 140);
  };

  const closeToolsMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setToolsOpen(false), 140);
  };

  /*
   * The trigger cannot be a plain toggle. The pointer entering it has already
   * opened the menu — and a tap on a touch device fires a synthesised
   * mouseenter first — so `setToolsOpen((v) => !v)` would always close the very
   * menu the user is trying to open. The first click adopts the hover-opened
   * menu; a second click closes it, and Escape, an outside click, or following
   * a link all still close it.
   */
  const toggleToolsMenu = () => {
    if (toolsOpen && hoverOpenedRef.current) {
      hoverOpenedRef.current = false;
      return;
    }
    hoverOpenedRef.current = false;
    setToolsOpen((v) => !v);
  };

  const toggleColorMenu = () => {
    if (colorsOpen && colorHoverOpenedRef.current) {
      colorHoverOpenedRef.current = false;
      return;
    }
    colorHoverOpenedRef.current = false;
    setToolsOpen(false);
    setColorsOpen((value) => !value);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (colorCloseTimerRef.current) window.clearTimeout(colorCloseTimerRef.current);
    };
  }, []);

  /* header height for spacer */
  useEffect(() => {
    if (!headerRef.current) return;
    const updateHeight = () => {
      if (headerRef.current) setHeight(Math.ceil(headerRef.current.getBoundingClientRect().height));
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);

  /* sticky state */
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setIsSticky((window.scrollY || window.pageYOffset) > STICKY_OFFSET);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Escape closes the mega menu */
  useEffect(() => {
    if (!toolsOpen && !colorsOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") { setToolsOpen(false); setColorsOpen(false); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toolsOpen, colorsOpen]);

  /* close tools menu on outside click */
  useEffect(() => {
    if (!toolsOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setToolsOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [toolsOpen]);

  useEffect(() => {
    if (!colorsOpen) return;
    const onClick = (event) => {
      if (colorMenuRef.current && !colorMenuRef.current.contains(event.target)) setColorsOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [colorsOpen]);

  const goToSearch = () => {
    setSearchLaunching(true);
    setTimeout(() => router.push("/search"), 280);
  };

  return (
    <>
      <div style={{ height: isSticky ? height : 0 }} aria-hidden="true" />
      <header
        ref={headerRef}
        className={`left-0 z-[70] w-full border-b transition-all duration-500 ${
          isSticky
            ? "fixed top-0 border-zinc-200 bg-white/75 shadow-[0_1px_0_0_rgba(0,0,0,0.03),0_12px_30px_-14px_rgba(0,0,0,0.12)] backdrop-blur-xl"
            : "absolute top-0 border-transparent bg-transparent"
        }`}
      >
        <div className="grid h-[calc(3.5rem+env(safe-area-inset-top))] w-full grid-cols-[1fr_auto] items-center gap-3 px-3 pt-[env(safe-area-inset-top)] sm:h-[76px] sm:gap-4 sm:px-6 sm:pt-0 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-8 2xl:px-12">
          {/* LEFT: Tools nav */}
          <nav className="hidden min-w-0 items-center gap-0.5 lg:flex 2xl:gap-1" aria-label="Tools navigation">
            <div
              className="relative"
              ref={menuRef}
              onMouseEnter={openToolsMenu}
              onMouseLeave={closeToolsMenu}
            >
              <Magnetic
                as="button"
                strength={0.2}
                type="button"
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                onClick={toggleToolsMenu}
                onMouseDown={(e) => e.stopPropagation()}
                className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-2 text-[15px] font-semibold text-zinc-900 2xl:text-sm"
              >
                <span className="absolute inset-0 -z-10 rounded-full bg-zinc-900/[0.04] transition-colors duration-300" />
                <LayoutGrid className="h-4 w-4 text-primary" />
                All Tools
                <span className={`transition-transform duration-300 ${toolsOpen ? "rotate-180" : ""}`}>
                  <ChevronDown className="h-3.5 w-3.5" />
                </span>
              </Magnetic>

              {toolsOpen && <MegaToolsMenu onNavigate={() => setToolsOpen(false)} />}

              {false && toolsOpen && (
                <div
                  className="absolute left-0 top-[calc(100%+12px)] z-[999] w-[min(940px,calc(100vw-4rem))] origin-top overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0e0d0b] text-[#f4f1ea] shadow-[0_50px_110px_-40px_rgba(0,0,0,0.75)] animate-in fade-in slide-in-from-top-2 duration-200"
                  role="menu"
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <span className="absolute -top-3 left-0 h-3 w-full" aria-hidden="true" />

                  <div className="grid grid-cols-[248px_minmax(0,1fr)]">
                    {/* -------- rail: disciplines -------- */}
                    <div className="flex flex-col border-r border-white/10 bg-white/[0.03] p-6">
                      <p className="font-highlight text-sm uppercase tracking-normal text-[var(--brand-primary-soft)]">The toolbox</p>
                      <h2 className="mt-4 font-heading text-[2.15rem] leading-[0.95] text-[#f7f4ee]">
                        Focused tools,
                        <br />
                        no detours.
                      </h2>
                      <p className="mt-4 text-[15px] leading-6 text-white/50">
                        Pick a discipline — the shelf on the right changes to match.
                      </p>

                      <div aria-label="Tool disciplines" className="mt-7 space-y-1">
                        {TOOL_CATEGORY_ORDER.map((category) => {
                          const isActive = category === shelfCategory;
                          return (
                            <button
                              key={category}
                              type="button"
                              aria-pressed={isActive}
                              onClick={() => openShelf(category)}
                              onMouseEnter={() => openShelf(category)}
                              onFocus={() => openShelf(category)}
                              className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors duration-200 ${
                                isActive ? "bg-[#a8c48a] text-[#0e0d0b]" : "text-white/70 hover:bg-white/10 hover:text-[#f4f1ea]"
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  className={`grid h-8 w-8 place-items-center rounded-xl transition-colors duration-200 ${
                                    isActive ? "bg-[#0e0d0b]/15 text-[#0e0d0b]" : "bg-white/10 text-[#a8c48a]"
                                  }`}
                                >
                                  <CategoryIcon category={category} />
                                </span>
                                <span className="text-[15px] font-semibold">{category}</span>
                              </span>
                              <span
                                className={`font-highlight text-[15px] tabular-nums ${
                                  isActive ? "text-[#0e0d0b]/70" : "text-white/35"
                                }`}
                              >
                                {TOOL_GROUPS[category].length}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-auto space-y-3 pt-8">
                        <Link
                          href="/tools"
                          data-menu-item
                          role="menuitem"
                          onClick={() => setToolsOpen(false)}
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#a8c48a] px-4 text-[15px] font-semibold text-[#0e0d0b] transition-colors duration-300 hover:bg-[#f4f1ea]"
                        >
                          Browse all tools
                          <MoveUpRight className="h-4 w-4" />
                        </Link>
                        <Link
                          href="/search"
                          role="menuitem"
                          onClick={() => setToolsOpen(false)}
                          className="inline-flex items-center gap-2 px-1 font-highlight text-[15px] uppercase tracking-[0.2em] text-white/45 transition-colors hover:text-[#a8c48a]"
                        >
                          <Search className="h-3.5 w-3.5" />
                          Search tools
                        </Link>
                      </div>
                    </div>

                    {/* -------- shelf: tools of the chosen discipline -------- */}
                    <div className="flex flex-col p-6" aria-label={shelfCategory}>
                      <div className="flex items-start justify-between gap-6 pb-5">
                        <div className="flex items-center gap-3">
                          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-[#a8c48a]">
                            <CategoryIcon category={shelfCategory} className="h-5 w-5" />
                          </span>
                          <span>
                            <span className="block font-heading text-[1.7rem] leading-none text-[#f7f4ee]">
                              {shelfCategory}
                            </span>
                            <span className="mt-1.5 block text-[15px] leading-5 text-white/50">
                              {TOOL_CATEGORY_META[shelfCategory]?.description}
                            </span>
                          </span>
                        </div>
                        <span className="font-highlight text-[15px] uppercase tracking-[0.2em] text-white/35">
                          {shelfTools.length} {shelfTools.length === 1 ? "tool" : "tools"}
                        </span>
                      </div>

                      <div key={shelfCategory} className="relative flex-1 overflow-hidden rounded-[1.35rem] bg-white/[0.035] p-2 animate-in fade-in slide-in-from-bottom-1 duration-300">
                        <span aria-hidden="true" className="pointer-events-none absolute -right-4 -top-9 font-heading text-[8rem] leading-none text-white/[0.025]">
                          {String(TOOL_CATEGORY_ORDER.indexOf(shelfCategory) + 1).padStart(2, "0")}
                        </span>
                        <div className="relative grid content-start gap-1 sm:grid-cols-2">
                          {shelfTools.map((tool, index) => (
                            <Link
                              key={tool.slug}
                              href={tool.href}
                              role="menuitem"
                              onClick={() => setToolsOpen(false)}
                              className="group flex min-h-[88px] items-start gap-3 rounded-[1rem] px-3 py-3 transition-colors duration-200 hover:bg-white/[0.08]"
                            >
                              <span className="font-highlight text-sm tabular-nums text-[var(--brand-primary-soft)]/60 transition-colors group-hover:text-[var(--brand-primary-soft)]">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[15px] font-semibold text-[#f4f1ea]">{tool.name}</span>
                                <span className="mt-1 block line-clamp-2 text-[15px] leading-5 text-white/45">{tool.summary}</span>
                              </span>
                              <MoveUpRight className="h-4 w-4 shrink-0 text-white/25 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#a8c48a]" />
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* -------- footer strip -------- */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                        <div className="flex items-center gap-5">
                          {RESOURCE_LINKS.map((item) => (
                            <Link
                              key={item.label}
                              href={item.href}
                              role="menuitem"
                              onClick={() => setToolsOpen(false)}
                              className="text-[15px] font-semibold text-white/45 transition-colors hover:text-[#a8c48a]"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                        <span className="font-highlight text-[15px] uppercase tracking-[0.2em] text-white/35">
                          Free · no account · nothing to install
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div
              className="relative"
              ref={colorMenuRef}
              onMouseEnter={openColorMenu}
              onMouseLeave={closeColorMenu}
            >
              <Magnetic
                as="button"
                strength={0.2}
                type="button"
                aria-expanded={colorsOpen}
                aria-haspopup="menu"
                onClick={toggleColorMenu}
                onMouseDown={(event) => event.stopPropagation()}
                className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-2 text-[15px] font-semibold text-zinc-900 2xl:text-sm"
              >
                <span className="absolute inset-0 -z-10 rounded-full bg-primary/[0.08] transition-colors duration-300" />
                <Palette className="h-4 w-4 text-primary" />
                Color Studio
                <span className={`transition-transform duration-300 ${colorsOpen ? "rotate-180" : ""}`}>
                  <ChevronDown className="h-3.5 w-3.5" />
                </span>
              </Magnetic>
              {colorsOpen && <ColorStudioMegaMenu onNavigate={() => setColorsOpen(false)} />}
            </div>

            {/* the tool links — visible on desktop */}
            <span className="hidden items-center gap-1 xl:flex">
              {NAV_TOOLS.map((tool) => (
                <NavLink key={tool.slug} href={tool.href} highlighted={Boolean(tool.isFlagship)} featured={Boolean(tool.isFeatured)}>
                  {tool.label}
                </NavLink>
              ))}
            </span>
          </nav>

          {/* CENTER: Logo */}
          <Magnetic
            as={Link}
            strength={0.15}
            href="/"
            className="justify-self-start lg:col-start-2 lg:justify-self-center"
            aria-label="PixHolm home"
          >
            <span className="inline-flex items-baseline whitespace-nowrap font-heading text-[2rem] font-normal leading-none tracking-[-0.045em] text-[#151310] transition-transform duration-300 hover:scale-105 sm:text-[2.35rem]">
              Pix<span className="text-[#6c7960]">Holm</span>
            </span>
          </Magnetic>

          {/* RIGHT: Resources + Search + Login */}
          <div className="hidden items-center justify-end gap-1 lg:flex">
            <nav className="flex items-center gap-1" aria-label="Resources navigation">
              {RESOURCE_LINKS.map((item) => (
                <NavLink key={item.label} href={item.href}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mx-2 h-5 w-px bg-zinc-200" aria-hidden="true" />

            {/* Search — routes to /search */}
            <Magnetic
              as="button"
              strength={0.3}
              onClick={goToSearch}
              aria-label="Go to search"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-zinc-600 transition-colors duration-300 hover:text-primary"
            >
              <span className="absolute inset-0 -z-10 scale-0 rounded-full bg-primary/10 transition-transform duration-300 ease-out group-hover:scale-100" />
              <span className={`transition duration-300 ${searchLaunching ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`}>
                <Search className="h-4 w-4" />
              </span>
            </Magnetic>

            <div className="ml-1">
              <AccountDropdown />
            </div>
          </div>

          {/* MOBILE: search + account + menu */}
          <div className="flex items-center gap-0.5 justify-self-end lg:hidden">
            <button
              type="button"
              onClick={goToSearch}
              aria-label="Go to search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-900/[0.05] hover:text-primary"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            {/* Login when signed out, the profile picture when signed in. */}
            <AccountDropdown compact size="sm" />

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" className="h-10 w-10 rounded-full p-0 text-zinc-700 hover:bg-zinc-900/[0.05]" aria-label="Open navigation">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(420px,92vw)] overflow-y-auto border-zinc-200 bg-white p-5 [&_[data-radix-collection-item]]:focus-visible:ring-2 [&_button[data-state]]:focus-visible:outline-none [&_button[data-state]]:focus-visible:ring-2 [&_button[data-state]]:focus-visible:ring-[var(--brand-primary)]">
                <div className="mb-7 pr-8">
                  <Link
                    href="/"
                    aria-label="PixHolm home"
                    className="inline-flex items-baseline whitespace-nowrap font-heading text-[2.2rem] font-normal leading-none tracking-[-0.045em] text-[#151310]"
                  >
                    Pix<span className="text-[#6c7960]">Holm</span>
                  </Link>
                  <p className="mt-4 text-sm leading-6 text-zinc-500">
                    Tools, guides, and practical web workflow tips in one clean menu.
                  </p>
                </div>

                <div className="mb-6">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-[15px] font-semibold uppercase tracking-[0.28em] text-primary">Tools</p>
                    <SheetClose asChild>
                      <Link href="/tools" className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                        All tools
                        <MoveUpRight className="h-4 w-4" />
                      </Link>
                    </SheetClose>
                  </div>
                  <div className="space-y-4">
                    {TOOL_CATEGORY_ORDER.filter((category) => category !== "Color").map((category) => (
                      <section key={category} className="rounded-[1.35rem] border border-slate-200 bg-slate-50/80 p-3">
                        <div className="mb-2 flex items-center gap-2 px-1">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-primary">
                            <CategoryIcon category={category} />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-zinc-950">{category}</span>
                            <span className="block text-[15px] text-zinc-500">{TOOL_GROUPS[category].length} tools</span>
                          </span>
                        </div>
                        <div className="grid gap-2">
                          {TOOL_GROUPS[category].map((tool) => (
                            <SheetClose asChild key={tool.slug}>
                              <Link
                                href={tool.href}
                                className={`flex items-center justify-between gap-3 rounded-2xl px-3 py-3 text-sm shadow-sm transition-colors ${
                                  tool.slug === "filedrops"
                                    ? "bg-primary text-white hover:bg-[var(--brand-primary-hover)]"
                                    : "bg-white text-zinc-700 hover:bg-primary/10 hover:text-primary"
                                }`}
                              >
                                <span className="min-w-0">
                                  <span className={`block truncate font-semibold ${tool.slug === "filedrops" ? "text-white" : "text-zinc-950"}`}>{tool.name}</span>
                                  <span className={`mt-0.5 block truncate text-xs ${tool.slug === "filedrops" ? "text-white/75" : "text-zinc-500"}`}>{tool.summary}</span>
                                </span>
                                <MoveUpRight className={`h-4 w-4 shrink-0 ${tool.slug === "filedrops" ? "text-white" : "text-primary"}`} />
                              </Link>
                            </SheetClose>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-[15px] font-semibold uppercase tracking-[0.28em] text-primary">Color Studio</p>
                    <SheetClose asChild><Link href="/color" className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">Color hub <MoveUpRight className="h-4 w-4" /></Link></SheetClose>
                  </div>
                  <section className="rounded-[1.35rem] border border-primary/15 bg-primary/[0.04] p-3">
                    <div className="grid gap-2 sm:grid-cols-2">
                      {COLOR_STUDIO_MENU_ITEMS.slice(1).map((tool) => (
                        <SheetClose asChild key={tool.slug}>
                          <Link href={tool.href} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-3 py-3 text-sm text-zinc-700 shadow-sm transition-colors hover:bg-primary/10 hover:text-primary">
                            <span className="min-w-0"><span className="block truncate font-semibold text-zinc-950">{tool.name}</span><span className="mt-0.5 block truncate text-xs text-zinc-500">{tool.summary}</span></span>
                            <MoveUpRight className="h-4 w-4 shrink-0 text-primary" />
                          </Link>
                        </SheetClose>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="mb-6">
                  <p className="mb-3 text-[15px] font-semibold uppercase tracking-[0.28em] text-primary">Resources</p>
                  <div className="grid gap-2">
                    {RESOURCE_LINKS.map((item) => (
                      <SheetClose asChild key={item.label}>
                    <Link href={item.href} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-primary/10 hover:text-primary">
                          {item.label}
                          <MoveUpRight className="h-4 w-4 shrink-0 text-primary" />
                        </Link>
                      </SheetClose>
                    ))}
                  </div>
                </div>

                <AccountDropdown onNavigate={() => {}} />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
