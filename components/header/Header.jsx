"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import {
  ChevronDown,
  Code2,
  Image as ImageIcon,
  LayoutGrid,
  Menu,
  MoveUpRight,
  Palette,
  Search,
  ShieldCheck,
} from "lucide-react";
import AccountDropdown from "@/components/account/AccountDropdown";
import { LIVE_TOOLS } from "@/data/tools";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const STICKY_OFFSET = 90;
const TOP_TOOLS = [
  { slug: "image-optimizer", label: "Image Optimizer" },
  { slug: "image-resizer", label: "Image Resizer" },
  { slug: "filedrops", label: "FileDrops" },
].map(({ slug, label }) => ({
  ...LIVE_TOOLS.find((tool) => tool.slug === slug),
  label,
})).filter((tool) => tool.href);

const RESOURCE_LINKS = [
  { label: "Home V2", href: "/home-v2", badge: "New" },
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

const TOOL_CATEGORY_ORDER = ["Image", "Color", "Security", "Developer"].filter(
  (category) => TOOL_GROUPS[category]?.length,
);

function CategoryIcon({ category, className = "h-4 w-4" }) {
  const Icon = TOOL_CATEGORY_META[category]?.icon || LayoutGrid;
  return <Icon className={className} />;
}

/* ---------------- Magnetic wrapper (GSAP) ---------------- */
function useMagnetic(strength = 0.35) {
  const ref = useRef(null);

  const onMouseMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      gsap.to(el, {
        x: x * strength,
        y: y * strength,
        duration: 0.5,
        ease: "power3.out",
      });
    },
    [strength]
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}

function Magnetic({ as: Tag = "div", strength = 0.35, className = "", children, ...props }) {
  const { ref, onMouseMove, onMouseLeave } = useMagnetic(strength);
  return (
    <Tag
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={className}
      {...props}
    >
      {children}
    </Tag>
  );
}

/* ---------------- Nav link with reveal underline ---------------- */
function NavLink({ href, children, badge }) {
  return (
    <Link href={href} className="group relative whitespace-nowrap px-3 py-2 text-[13px] font-medium text-zinc-600 transition-colors duration-300 hover:text-zinc-900 2xl:px-3.5 2xl:text-sm">
      <span className="relative z-10 inline-flex items-baseline gap-1.5">
        {children}
        {badge ? (
          <span className="font-highlight text-[9px] uppercase tracking-[0.16em] text-primary">{badge}</span>
        ) : null}
      </span>
      <span className="absolute inset-x-2 bottom-1 h-[1.5px] origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100"
style={{ transitionTimingFunction: "cubic-bezier(0.65, 0, 0.35, 1)" }} />
    </Link>
  );
}

export default function Header() {
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const router = useRouter();

  const [isSticky, setIsSticky] = useState(false);
  const [height, setHeight] = useState(0);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [searchLaunching, setSearchLaunching] = useState(false);

  const openToolsMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setToolsOpen(true);
  };

  const closeToolsMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setToolsOpen(false), 140);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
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

  /* close tools menu on outside click */
  useEffect(() => {
    if (!toolsOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setToolsOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [toolsOpen]);

  /* GSAP stagger reveal for mega menu items */
  useEffect(() => {
    if (!toolsOpen || !menuRef.current) return;
    const items = menuRef.current.querySelectorAll("[data-menu-item]");
    gsap.fromTo(
      items,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.045, ease: "power3.out" }
    );
  }, [toolsOpen]);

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
        <div className="grid h-[76px] w-full grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-8 2xl:px-12">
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
                onClick={() => setToolsOpen((v) => !v)}
                onMouseDown={(e) => e.stopPropagation()}
                className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-2 text-[13px] font-semibold text-zinc-900 2xl:text-sm"
              >
                <span className="absolute inset-0 -z-10 rounded-full bg-zinc-900/[0.04] transition-colors duration-300" />
                <LayoutGrid className="h-4 w-4 text-primary" />
                All Tools
                <span className={`transition-transform duration-300 ${toolsOpen ? "rotate-180" : ""}`}>
                  <ChevronDown className="h-3.5 w-3.5" />
                </span>
              </Magnetic>

              {toolsOpen && (
                <div
                  className="absolute left-0 top-[calc(100%+12px)] z-[999] w-[min(900px,calc(100vw-4rem))] origin-top overflow-hidden rounded-[1.6rem] border border-zinc-200 bg-white/95 shadow-2xl shadow-zinc-900/[0.12] backdrop-blur-xl"
                  role="menu"
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <span className="absolute -top-3 left-0 h-3 w-full" aria-hidden="true" />
                  <div className="grid grid-cols-[250px_minmax(0,1fr)]">
                    <div className="bg-[#f6f3ee] p-5">
                      <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary">Toolbox</p>
                      <h2 className="mt-3 text-3xl font-black leading-none text-zinc-950">All tools by workflow</h2>
                      <p className="mt-4 text-sm leading-6 text-zinc-600">
                        Jump straight into image, colour, security, and developer utilities.
                      </p>
                      <Link
                        href="/tools"
                        data-menu-item
                        role="menuitem"
                        onClick={() => setToolsOpen(false)}
                        className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-black text-white transition hover:bg-zinc-950"
                      >
                        Browse all {LIVE_TOOLS.length}
                        <MoveUpRight className="h-4 w-4" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3 p-4">
                      {TOOL_CATEGORY_ORDER.map((category) => (
                        <section key={category} data-menu-item className="rounded-2xl border border-zinc-100 bg-white p-3">
                          <div className="mb-2 flex items-start gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                              <CategoryIcon category={category} />
                            </span>
                            <span>
                              <span className="block text-sm font-black text-zinc-950">{category}</span>
                              <span className="mt-0.5 block text-xs leading-5 text-zinc-500">
                                {TOOL_CATEGORY_META[category]?.description}
                              </span>
                            </span>
                          </div>

                          <div className="space-y-1">
                            {TOOL_GROUPS[category].map((tool) => (
                              <Link
                                key={tool.slug}
                                href={tool.href}
                                role="menuitem"
                                onClick={() => setToolsOpen(false)}
                                className="group flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-primary/10 hover:text-zinc-950"
                              >
                                <span className="min-w-0 truncate">{tool.name}</span>
                                <MoveUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                              </Link>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {TOP_TOOLS.map((tool) => (
              <NavLink key={tool.slug} href={tool.href}>
                {tool.label}
              </NavLink>
            ))}
          </nav>

          {/* CENTER: Logo */}
          <Magnetic
            as={Link}
            strength={0.15}
            href="/"
            className="justify-self-start lg:col-start-2 lg:justify-self-center"
            aria-label="ColorMind home"
          >
            <div className="transition-transform duration-300 hover:scale-105">
              <Image src="/logo.png" alt="ColorMind" width={176} height={48} className="h-13 w-auto" priority />
            </div>
          </Magnetic>

          {/* RIGHT: Resources + Search + Login */}
          <div className="hidden items-center justify-end gap-1 lg:flex">
            <nav className="flex items-center gap-1" aria-label="Resources navigation">
              {RESOURCE_LINKS.map((item) => (
                <NavLink key={item.label} href={item.href} badge={item.badge}>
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

          {/* MOBILE: search + menu */}
          <div className="flex items-center gap-1 justify-self-end lg:hidden">
            <button
              type="button"
              onClick={goToSearch}
              aria-label="Go to search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-900/[0.05] hover:text-primary"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" className="h-10 w-10 rounded-full p-0 text-zinc-700 hover:bg-zinc-900/[0.05]" aria-label="Open navigation">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(420px,92vw)] overflow-y-auto border-zinc-200 bg-white p-5">
                <div className="mb-7 pr-8">
                  <Image src="/logo.png" alt="ColorMind" width={154} height={42} className="h-auto w-36" />
                  <p className="mt-4 text-sm leading-6 text-zinc-500">
                    Tools, guides, and practical web workflow tips in one clean menu.
                  </p>
                </div>

                <div className="mb-6">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">Tools</p>
                    <SheetClose asChild>
                      <Link href="/tools" className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-black text-primary">
                        All {LIVE_TOOLS.length}
                        <MoveUpRight className="h-4 w-4" />
                      </Link>
                    </SheetClose>
                  </div>
                  <div className="space-y-4">
                    {TOOL_CATEGORY_ORDER.map((category) => (
                      <section key={category} className="rounded-[1.35rem] border border-slate-200 bg-slate-50/80 p-3">
                        <div className="mb-2 flex items-center gap-2 px-1">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-primary">
                            <CategoryIcon category={category} />
                          </span>
                          <span>
                            <span className="block text-sm font-black text-zinc-950">{category}</span>
                            <span className="block text-[11px] text-zinc-500">{TOOL_GROUPS[category].length} tools</span>
                          </span>
                        </div>
                        <div className="grid gap-2">
                          {TOOL_GROUPS[category].map((tool) => (
                            <SheetClose asChild key={tool.slug}>
                              <Link href={tool.href} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-3 py-3 text-sm text-zinc-700 shadow-sm transition-colors hover:bg-primary/10 hover:text-primary">
                                <span className="min-w-0">
                                  <span className="block truncate font-semibold text-zinc-950">{tool.name}</span>
                                  <span className="mt-0.5 block truncate text-xs text-zinc-500">{tool.summary}</span>
                                </span>
                                <MoveUpRight className="h-4 w-4 shrink-0 text-primary" />
                              </Link>
                            </SheetClose>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">Resources</p>
                  <div className="grid gap-2">
                    {RESOURCE_LINKS.map((item) => (
                      <SheetClose asChild key={item.label}>
                    <Link href={item.href} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-primary/10 hover:text-primary">
                          {item.label}
                          {item.badge ? (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-highlight text-[9px] uppercase tracking-[0.16em] text-primary">
                              {item.badge}
                            </span>
                          ) : null}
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
