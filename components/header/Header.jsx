"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, LayoutGrid, Menu, MoveUpRight, Palette, Search, Send } from "lucide-react";
import AccountDropdown from "@/components/account/AccountDropdown";
import MegaToolsMenu from "@/components/header/MegaToolsMenu";
import ColorStudioMegaMenu from "@/components/header/ColorStudioMegaMenu";
import { badgeFor, lookForCategory, STAGES, stageOf } from "@/components/header/menuShared";
import { LIVE_TOOLS } from "@/data/tools";
import { COLOR_STUDIO_MENU_ITEMS } from "@/data/colorStudioTools";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { THEME, mono } from "@/lib/designTokens";

const STICKY_OFFSET = 90;

/* The one handoff tool that keeps a permanent call to action in the bar. */
const FEATURED_SLUG = "filedrops";
const FEATURED_TOOL = LIVE_TOOLS.find((tool) => tool.slug === FEATURED_SLUG);

/* Text links next to the logo. `match` decides which one gets the "you are here" dot. */
const NAV_LINKS = [
  { label: "Pro Tips", href: "/pro-tips", match: ["/pro-tips"] },
  { label: "Blog", href: "/blog", match: ["/blog"] },
  { label: "Contact", href: "/contact", match: ["/contact"], wideOnly: true },
];

const COLOR_PATHS = [...new Set([
  "/tools/colorlens",
  "/tools/color-name-finder",
  "/tools/color-mixer",
  "/tools/color-palette-generator",
  "/tools/palette-studio",
  ...COLOR_STUDIO_MENU_ITEMS.map((tool) => tool.href),
])];
const COLOR_TOOLS = COLOR_STUDIO_MENU_ITEMS.slice(1);
const TOOL_CATEGORY_ORDER = ["Image", "Security", "Developer", "Design"];
const TOOL_GROUPS = TOOL_CATEGORY_ORDER.map((category) => ({
  category,
  tools: LIVE_TOOLS.filter((tool) => tool.category === category),
})).filter((group) => group.tools.length > 0);

/* the tools the header search can suggest (tools only; the /search page covers guides and tips) */
const SEARCHABLE = [...LIVE_TOOLS, ...COLOR_TOOLS].filter((tool, index, list) => list.findIndex((other) => other.href === tool.href) === index);

const startsWithAny = (pathname, prefixes) => prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

/* ---------------------------------------------------------------- pieces */

const navCls = (active, open) =>
  `relative inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 font-mono text-[13px] transition-colors duration-200 ${
    active || open ? "font-bold text-[var(--d-ink)]" : "text-[#4a4e3e] hover:bg-[#eef0e2] hover:text-[var(--d-ink)]"
  } ${open ? "bg-[#eef0e2]" : ""} ${
    active ? "after:absolute after:bottom-1 after:left-1/2 after:h-[5px] after:w-[5px] after:-translate-x-1/2 after:rounded-full after:bg-[var(--d-accent)]" : ""
  }`;

function HeaderCta({ compact }) {
  if (!FEATURED_TOOL) return null;
  return (
    <Link
      href={FEATURED_TOOL.href}
      aria-label={compact ? `${FEATURED_TOOL.name}, send files` : undefined}
      className={`inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[var(--d-ink)] text-sm font-semibold text-[#f6f4ee] transition-colors duration-200 hover:bg-[var(--d-accent)] ${
        compact ? "w-11 justify-center" : "py-0 pl-1.5 pr-3.5"
      }`}
    >
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">
        <Send className="h-4 w-4" aria-hidden="true" />
      </span>
      {compact ? null : (
        <>
          {FEATURED_TOOL.name}
          <span className={`${mono} hidden rounded-full bg-white/15 px-2 py-px text-[10px] tracking-[0.04em] xl:inline`}>send files</span>
        </>
      )}
    </Link>
  );
}

/* Search pill with a live list of matching tools. Enter goes to /search?q=… */
function HeaderSearch({ router }) {
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return SEARCHABLE.filter((tool) => `${tool.name} ${tool.summary || ""}`.toLowerCase().includes(needle)).slice(0, 5);
  }, [query]);

  /* "/" focuses the search from anywhere that is not a text field */
  useEffect(() => {
    const onKey = (event) => {
      const el = event.target;
      const typing = el && (/^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable);
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => { if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false); };
    const onKey = (event) => { if (event.key === "Escape") { setOpen(false); inputRef.current?.blur(); } };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const submit = (event) => {
    event.preventDefault();
    setOpen(false);
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <div ref={wrapRef} className="relative">
      <form onSubmit={submit} role="search" className="flex min-h-11 w-[15.5rem] items-center gap-2.5 rounded-full border border-[#cfd4bb] bg-white pl-3.5 pr-3 font-mono text-[12.5px] text-[var(--d-muted)] transition-colors focus-within:border-[var(--d-accent-line)] focus-within:shadow-[0_0_0_4px_rgba(107,138,58,0.18)]">
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">Search tools, guides and tips</span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="search tools, guides, tips"
          autoComplete="off"
          className="min-h-10 min-w-0 flex-1 bg-transparent text-[var(--d-text)] outline-none placeholder:text-[var(--d-muted)]"
        />
        <kbd className="rounded-md border border-b-2 border-[#cfd4bb] bg-[var(--d-editor)] px-1.5 text-[11px] text-[var(--d-muted)]">/</kbd>
      </form>

      {open && query.trim() ? (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[999] w-[min(27rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[var(--d-line)] bg-[var(--d-editor)] shadow-[0_40px_80px_-28px_rgba(29,32,22,0.55)]">
          <p className={`${mono} flex justify-between px-[18px] pb-1 pt-3 text-[11px] uppercase tracking-[0.1em] text-[var(--d-muted)]`}>
            tools <span>{results.length}</span>
          </p>
          {results.length === 0 ? <p className={`${mono} px-[18px] py-3 text-[13px] text-[var(--d-muted)]`}>no tool matches — press enter to search everything.</p> : null}
          {results.map((tool) => {
            const look = lookForCategory(tool.category || "Color");
            return (
              <Link
                key={tool.href}
                href={tool.href}
                onClick={() => setOpen(false)}
                className="grid min-h-12 grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-l-[3px] border-l-transparent px-[15px] py-1 text-[var(--d-ink)] hover:border-l-[var(--d-accent)] hover:bg-[#f1f4e6]"
              >
                <span aria-hidden="true" className={`${mono} grid h-[30px] w-9 place-items-center rounded-[7px] text-[10.5px] font-bold`} style={{ background: look.tint, color: look.color }}>{badgeFor(tool)}</span>
                <span className="truncate text-sm font-medium">{tool.name}</span>
                <span className={`${mono} text-[10.5px] text-[#8b917a]`}>tool</span>
              </Link>
            );
          })}
          <div className={`${mono} mt-1.5 flex items-center justify-between border-t border-[#e6e8d9] bg-[#f1f2e8] px-[18px] text-[11px] text-[var(--d-muted)]`}>
            <span>↵ all results · esc close</span>
            <Link href={`/search?q=${encodeURIComponent(query.trim())}`} onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center text-[#3d4a28]">
              see all results →
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- header */

export default function Header() {
  const menuRef = useRef(null);
  const colorMenuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const colorCloseTimerRef = useRef(null);
  /* True while a menu is open only because the pointer is inside its trigger. */
  const hoverOpenedRef = useRef(false);
  const colorHoverOpenedRef = useRef(false);
  const router = useRouter();
  const pathname = usePathname() || "/";

  const [scrollY, setScrollY] = useState(0);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [colorsOpen, setColorsOpen] = useState(false);

  const isSticky = scrollY > STICKY_OFFSET;
  const isPinned = scrollY > 0;
  const onColor = startsWithAny(pathname, COLOR_PATHS);
  const onTools = !onColor && startsWithAny(pathname, ["/tools"]);

  const openToolsMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    hoverOpenedRef.current = true;
    setColorsOpen(false);
    setToolsOpen(true);
  };
  const closeToolsMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setToolsOpen(false), 140);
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

  /*
   * The triggers cannot be plain toggles: the pointer entering has already opened the
   * menu (and a tap fires a synthesised mouseenter first), so a plain toggle would close
   * the very menu the user is trying to open. The first click adopts the hover-opened
   * menu; a second click closes it.
   */
  const toggleToolsMenu = () => {
    if (toolsOpen && hoverOpenedRef.current) { hoverOpenedRef.current = false; return; }
    hoverOpenedRef.current = false;
    setColorsOpen(false);
    setToolsOpen((value) => !value);
  };
  const toggleColorMenu = () => {
    if (colorsOpen && colorHoverOpenedRef.current) { colorHoverOpenedRef.current = false; return; }
    colorHoverOpenedRef.current = false;
    setToolsOpen(false);
    setColorsOpen((value) => !value);
  };

  useEffect(() => () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (colorCloseTimerRef.current) window.clearTimeout(colorCloseTimerRef.current);
  }, []);

  /* a route change closes any open menu */
  useEffect(() => { setToolsOpen(false); setColorsOpen(false); }, [pathname]);

  /* Keep the header pinned during the return-to-top animation. */
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrollY(window.scrollY || window.pageYOffset || 0);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Escape closes the mega menus */
  useEffect(() => {
    if (!toolsOpen && !colorsOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") { setToolsOpen(false); setColorsOpen(false); } };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toolsOpen, colorsOpen]);

  /* outside click closes them */
  useEffect(() => {
    if (!toolsOpen) return undefined;
    const onClick = (event) => { if (menuRef.current && !menuRef.current.contains(event.target)) setToolsOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [toolsOpen]);
  useEffect(() => {
    if (!colorsOpen) return undefined;
    const onClick = (event) => { if (colorMenuRef.current && !colorMenuRef.current.contains(event.target)) setColorsOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [colorsOpen]);

  const goToSearch = () => router.push("/search");

  return (
    <>
      <header
        style={THEME}
        className={`z-[70] transition-all duration-300 ease-out ${
          isSticky
            ? "fixed left-0 top-0 w-full bg-[rgba(251,250,246,0.78)] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.12)] backdrop-blur-xl lg:left-1/2 lg:top-3 lg:w-[min(60rem,calc(100%-1.5rem))] lg:-translate-x-1/2 lg:rounded-full lg:shadow-[0_24px_50px_-24px_rgba(29,32,22,0.3)]"
            : isPinned
              ? "fixed left-0 top-0 w-full bg-transparent shadow-none"
              : "absolute left-0 top-0 w-full bg-transparent shadow-none"
        }`}
      >
        <div
          className={`flex h-[calc(3.5rem+env(safe-area-inset-top))] w-full items-center gap-3 px-3 pt-[env(safe-area-inset-top)] sm:px-6 lg:gap-5 lg:pt-0 ${
            isSticky ? "lg:h-[60px] lg:pl-6 lg:pr-3" : "lg:h-[72px] lg:px-8 2xl:px-12"
          }`}
        >
          {/* LOGO */}
          <Link href="/" aria-label="PixHolm home" className="shrink-0">
            <span
              className={`inline-flex items-baseline whitespace-nowrap font-heading font-extrabold leading-none tracking-[-0.03em] text-[var(--d-ink)] transition-[font-size] duration-300 ${
                isSticky ? "text-[1.6rem] lg:text-[1.35rem]" : "text-[1.75rem]"
              }`}
            >
              Pix<span className="text-[var(--d-accent)]">Holm</span>
            </span>
          </Link>

          {/* NAV */}
          <nav className="hidden min-w-0 items-center gap-0.5 lg:flex" aria-label="Main navigation">
            <div className="relative" ref={menuRef} onMouseEnter={openToolsMenu} onMouseLeave={closeToolsMenu}>
              <button
                type="button"
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                onClick={toggleToolsMenu}
                onMouseDown={(event) => event.stopPropagation()}
                className={navCls(onTools, toolsOpen)}
              >
                <LayoutGrid className="h-4 w-4 text-[var(--d-accent)]" aria-hidden="true" />
                All tools
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${toolsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              {toolsOpen ? <MegaToolsMenu onNavigate={() => setToolsOpen(false)} /> : null}
            </div>

            <div className="relative" ref={colorMenuRef} onMouseEnter={openColorMenu} onMouseLeave={closeColorMenu}>
              <button
                type="button"
                aria-expanded={colorsOpen}
                aria-haspopup="menu"
                onClick={toggleColorMenu}
                onMouseDown={(event) => event.stopPropagation()}
                className={navCls(onColor, colorsOpen)}
              >
                <Palette className="h-4 w-4 text-[var(--d-accent)]" aria-hidden="true" />
                Color Studio
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${colorsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              {colorsOpen ? <ColorStudioMegaMenu onNavigate={() => setColorsOpen(false)} /> : null}
            </div>

            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={startsWithAny(pathname, item.match) ? "page" : undefined}
                className={`${navCls(startsWithAny(pathname, item.match), false)} ${item.wideOnly ? "hidden xl:inline-flex" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* RIGHT (desktop): search, FileDrops, account */}
          <div className="ml-auto hidden items-center gap-2.5 lg:flex">
            {isSticky ? (
              <button type="button" onClick={goToSearch} aria-label="Go to search" className="grid h-11 w-11 place-items-center rounded-full text-[var(--d-text)] transition-colors hover:bg-[#eef0e2]">
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="hidden xl:block"><HeaderSearch router={router} /></span>
            )}
            {isSticky ? null : (
              <button type="button" onClick={goToSearch} aria-label="Go to search" className="grid h-11 w-11 place-items-center rounded-full text-[var(--d-text)] transition-colors hover:bg-[#eef0e2] xl:hidden">
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <HeaderCta compact={isSticky} />
            <AccountDropdown />
          </div>

          {/* MOBILE: FileDrops, search, account, menu */}
          <div className="ml-auto flex items-center gap-0.5 lg:hidden">
            <HeaderCta compact />
            <button type="button" onClick={goToSearch} aria-label="Go to search" className="grid h-11 w-11 place-items-center rounded-full text-[var(--d-text)] transition-colors hover:bg-[#eef0e2]">
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            {/* Login when signed out, the profile picture when signed in. */}
            <AccountDropdown compact size="sm" />

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" className="h-11 w-11 rounded-full p-0 text-[var(--d-text)] hover:bg-[#eef0e2]" aria-label="Open navigation">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" style={THEME} className="w-[min(420px,92vw)] overflow-y-auto border-[var(--d-line)] bg-[var(--d-editor)] p-5">
                <div className="mb-6 pr-8">
                  <Link href="/" aria-label="PixHolm home" className="inline-flex items-baseline whitespace-nowrap font-heading text-[2rem] font-extrabold leading-none tracking-[-0.03em] text-[var(--d-ink)]">
                    Pix<span className="text-[var(--d-accent)]">Holm</span>
                  </Link>
                  <p className="mt-3 text-sm leading-6 text-[var(--d-muted)]">Tools, guides, and practical web workflow tips in one clean menu.</p>
                </div>

                {/* accordion: All tools */}
                <details className="group mb-1.5 rounded-xl open:bg-[#f1f2e8]">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl px-2.5 font-heading text-xl font-extrabold text-[var(--d-ink)]">
                    All tools
                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="px-1.5 pb-2.5">
                    {TOOL_GROUPS.map(({ category, tools }) => {
                      const look = lookForCategory(category);
                      return (
                        <div key={category} className="mb-1">
                          <p className={`${mono} flex items-center gap-2 px-2.5 pb-1 pt-2 text-[11px] uppercase tracking-[0.1em] text-[var(--d-muted)]`}>
                            <i className="block h-[9px] w-[9px] rounded-full" style={{ background: look.color }} aria-hidden="true" />
                            {category}
                          </p>
                          {tools.map((tool) => (
                            <SheetClose asChild key={tool.slug}>
                              <Link href={tool.href} className="flex min-h-12 items-center gap-3 rounded-lg border-l-2 border-[#e0dbf3] px-3 text-[15px] text-[var(--d-text)] hover:bg-white">
                                <span aria-hidden="true" className={`${mono} grid h-[30px] w-9 shrink-0 place-items-center rounded-[7px] text-[10.5px] font-bold`} style={{ background: look.tint, color: look.color }}>{badgeFor(tool)}</span>
                                {tool.name}
                              </Link>
                            </SheetClose>
                          ))}
                        </div>
                      );
                    })}
                    <SheetClose asChild>
                      <Link href="/tools" className={`${mono} flex min-h-11 items-center gap-1.5 px-3 text-[13px] text-[#3d4a28]`}>view all tools <MoveUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                    </SheetClose>
                  </div>
                </details>

                {/* accordion: Color Studio (open by default on colour pages) */}
                <details className="group mb-3 rounded-xl open:bg-[#ece8fa]" open={onColor}>
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl px-2.5 font-heading text-xl font-extrabold text-[var(--d-ink)]">
                    Color Studio
                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="px-1.5 pb-2.5">
                    {STAGES.map((stage) => {
                      const tools = COLOR_TOOLS.filter((tool) => stageOf(tool) === stage.key);
                      if (!tools.length) return null;
                      return (
                        <div key={stage.key} className="mb-1">
                          <p className={`${mono} flex items-center gap-2 px-2.5 pb-1 pt-2 text-[11px] uppercase tracking-[0.1em] text-[var(--d-muted)]`}>
                            <b style={{ color: stage.color }}>{stage.num}</b> {stage.key}
                          </p>
                          {tools.map((tool) => (
                            <SheetClose asChild key={tool.slug}>
                              <Link href={tool.href} className="flex min-h-12 items-center gap-3 rounded-lg border-l-2 border-[#d6cdf0] px-3 text-[15px] text-[var(--d-text)] hover:bg-white">
                                <span aria-hidden="true" className={`${mono} grid h-[30px] w-9 shrink-0 place-items-center rounded-[7px] text-[10.5px] font-bold`} style={{ background: stage.tint, color: stage.color }}>{badgeFor(tool)}</span>
                                {tool.name}
                              </Link>
                            </SheetClose>
                          ))}
                        </div>
                      );
                    })}
                    <SheetClose asChild>
                      <Link href="/color" className={`${mono} flex min-h-11 items-center gap-1.5 px-3 text-[13px] font-bold text-[#5b3fb0]`}>open the colour hub <MoveUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                    </SheetClose>
                  </div>
                </details>

                {FEATURED_TOOL ? (
                  <SheetClose asChild>
                    <Link href={FEATURED_TOOL.href} className="mb-4 flex min-h-14 items-center justify-between rounded-2xl bg-[var(--d-ink)] px-4 text-[#f6f4ee] transition-colors hover:bg-[var(--d-accent)]">
                      <span className="flex items-center gap-2.5 font-semibold">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15"><Send className="h-4 w-4" aria-hidden="true" /></span>
                        {FEATURED_TOOL.name}
                      </span>
                      <span className={`${mono} rounded-full bg-white/15 px-2.5 py-px text-[10px] tracking-[0.04em]`}>send files</span>
                    </Link>
                  </SheetClose>
                ) : null}

                <div className="mb-5 flex flex-wrap gap-1.5">
                  {NAV_LINKS.map((item) => (
                    <SheetClose asChild key={item.href}>
                      <Link href={item.href} className={`${mono} inline-flex min-h-11 items-center rounded-full border border-[var(--d-line)] px-4 text-[13px] text-[var(--d-text)] hover:border-[var(--d-accent-line)]`}>
                        {item.label}
                      </Link>
                    </SheetClose>
                  ))}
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
