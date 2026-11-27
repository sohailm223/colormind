"use client";

import Link from "next/link";
import { LIVE_TOOLS } from "@/data/tools";
import { COLOR_STUDIO_MENU_ITEMS } from "@/data/colorStudioTools";

const groups = LIVE_TOOLS.reduce((result, tool) => {
  const category = tool.category || "Tools";
  if (!result[category]) result[category] = [];
  result[category].push(tool);
  return result;
}, {});

groups.Color = COLOR_STUDIO_MENU_ITEMS;

const order = ["Image", "Color", "Security", "Developer", "Design"].filter(
  (category) => groups[category]?.length,
);

const featuredTool = LIVE_TOOLS.find((tool) => tool.slug === "filedrops");

export default function MegaToolsMenu({ onNavigate }) {
  return (
    <div
      className="absolute left-0 top-[calc(100%+12px)] z-[999] max-h-[calc(100vh-6.5rem)] w-[min(1080px,calc(100vw-3rem))] origin-top overflow-y-auto overscroll-contain rounded-[1.5rem] bg-[#f2f0e8] text-[#171813] shadow-[0_44px_120px_-34px_rgba(15,23,42,0.46)] ring-1 ring-black/[0.055] animate-in fade-in slide-in-from-top-2 duration-200"
      role="menu"
      onMouseDown={(event) => event.stopPropagation()}
    >
      <span className="absolute -top-3 left-0 h-3 w-full" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-5 px-6 py-5 sm:px-7">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-baseline whitespace-nowrap font-heading text-[1.75rem] leading-none tracking-[-0.045em] text-[#151310]">
            Pix<span className="text-[#6c7960]">Holm</span>
          </span>
          <span className="hidden h-7 w-px bg-black/10 sm:block" aria-hidden="true" />
          <span className="font-highlight text-[10px] uppercase tracking-[0.2em] text-black/40">Creative tool library</span>
        </div>

        <div className="flex items-center gap-4 font-highlight text-[10px] uppercase tracking-[0.16em]">
          <Link href="/search" role="menuitem" onClick={onNavigate} className="text-black/50 transition hover:text-[#5d6a4a]">Search</Link>
          <Link href="/tools" role="menuitem" onClick={onNavigate} className="rounded-full bg-[#171913] px-4 py-2.5 text-[#f5f2e9] transition hover:bg-[#5d6a4a]">View all tools ↗</Link>
        </div>
      </div>

      <div className="grid gap-3 px-4 pb-4 lg:grid-cols-[minmax(14rem,0.82fr)_minmax(0,2.18fr)]">
        <Link
          href={featuredTool?.href || "/tools/filedrops"}
          role="menuitem"
          onClick={onNavigate}
          className="group relative isolate flex min-h-[21rem] flex-col overflow-hidden rounded-[1.25rem] bg-[#1d2119] p-6 text-[#f5f2e9] transition-transform duration-300 hover:-translate-y-1"
        >
          <span aria-hidden="true" className="absolute -right-16 -top-16 -z-10 h-52 w-52 rounded-full bg-[#7e9169] opacity-55 blur-2xl transition-transform duration-700 group-hover:scale-125" />
          <span className="font-highlight text-[9px] uppercase tracking-[0.24em] text-[#a9bd95]">Featured handoff tool</span>
          <span className="mt-auto font-heading text-[clamp(2.4rem,4vw,4rem)] font-normal italic leading-[0.9] tracking-[-0.045em]">File<br />Drops</span>
          <span className="mt-5 max-w-[25ch] text-[13px] leading-6 text-white/58">Share large files with a link, receive key, or QR code—without an account.</span>
          <span className="mt-6 inline-flex items-center gap-3 font-highlight text-[10px] uppercase tracking-[0.18em] text-[#cbd9bd] transition-[gap] group-hover:gap-5">Open FileDrops <span aria-hidden="true">↗</span></span>
        </Link>

        <div className="rounded-[1.25rem] bg-[#fbfaf6] p-5 sm:p-6">
          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
            {order.map((category) => (
              <section key={category} aria-label={`${category} tools`} className={category === "Color" ? "xl:col-span-2" : ""}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="font-highlight text-[10px] font-normal uppercase tracking-[0.2em] text-[#748064]">{category}</h2>
                  <span className="text-[10px] text-black/25">{groups[category].length}</span>
                </div>
                <nav className={category === "Color" ? "grid grid-cols-2 gap-x-3" : "flex flex-col"} aria-label={`${category} tool links`}>
                  {groups[category].map((tool) => {
                    const isFeatured = tool.slug === "filedrops";
                    return (
                      <Link
                        key={tool.slug}
                        href={tool.href}
                        data-menu-item
                        role="menuitem"
                        onClick={onNavigate}
                        className={`group flex min-h-9 items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c7960]/35 ${
                          isFeatured ? "bg-[#dbe8cf] text-[#25301f] hover:bg-[#cbdcba]" : "text-[#3d4038] hover:translate-x-1 hover:bg-[#f0eee6] hover:text-[#5d6a4a]"
                        }`}
                      >
                        <span>{tool.name}</span>
                        {isFeatured ? (
                          <span className="rounded-full bg-[#25301f] px-2 py-0.5 font-highlight text-[7px] uppercase tracking-[0.14em] text-[#eef5e8]">Pick</span>
                        ) : (
                          <span aria-hidden="true" className="-translate-x-1 text-[11px] opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">→</span>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </section>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#e8e5dc] px-6 py-3.5 text-[11px] sm:px-7">
        <div className="flex items-center gap-5 font-semibold text-black/52">
          {[{ label: "Blog", href: "/blog" }, { label: "Pro Tips", href: "/pro-tips" }, { label: "Contact", href: "/contact" }].map((item) => (
            <Link key={item.label} href={item.href} role="menuitem" onClick={onNavigate} className="transition hover:text-[#5d6a4a]">{item.label}</Link>
          ))}
        </div>
        <span className="font-highlight uppercase tracking-[0.15em] text-black/35">Free · fast · privacy first</span>
      </div>
    </div>
  );
}
