"use client";

import Link from "next/link";
import { Code2, Image as ImageIcon, LayoutGrid, MoveUpRight, Palette, Search, ShieldCheck } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";

const META = {
  Image: { icon: ImageIcon, note: "Prepare web-ready assets" },
  Color: { icon: Palette, note: "Explore and build palettes" },
  Security: { icon: ShieldCheck, note: "Protect and share safely" },
  Developer: { icon: Code2, note: "Inspect development work" },
};

const groups = LIVE_TOOLS.reduce((result, tool) => {
  const category = tool.category || "Tools";
  if (!result[category]) result[category] = [];
  result[category].push(tool);
  return result;
}, {});

const order = ["Image", "Color", "Security", "Developer"].filter((category) => groups[category]?.length);

export default function MegaToolsMenu({ onNavigate }) {
  return (
    <div className="absolute left-0 top-[calc(100%+12px)] z-[999] w-[min(980px,calc(100vw-4rem))] origin-top overflow-hidden rounded-[1.75rem] bg-[#f6f4ee] text-slate-950 shadow-[0_38px_100px_-32px_rgba(15,23,42,0.38)] ring-1 ring-black/[0.06] animate-in fade-in slide-in-from-top-2 duration-200" role="menu" onMouseDown={(event) => event.stopPropagation()}>
      <span className="absolute -top-3 left-0 h-3 w-full" aria-hidden="true" />

      <div className="flex items-center justify-between gap-8 bg-[#1c2118] px-6 py-5 text-white">
        <div>
          <p className="text-sm font-semibold text-[var(--brand-primary-soft)]">PixHolm toolbox</p>
          <p className="mt-1 text-[13px] text-white/55">Choose a task and start immediately. No account required.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/search" role="menuitem" onClick={onNavigate} className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-[13px] font-semibold transition hover:bg-white/15">
            <Search className="h-4 w-4" /> Search
          </Link>
          <Link href="/tools" role="menuitem" onClick={onNavigate} className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 text-[13px] font-semibold text-white transition hover:bg-[var(--brand-primary-hover)]">
            All {LIVE_TOOLS.length} tools <MoveUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-px bg-black/[0.06]">
        {order.map((category) => {
          const Icon = META[category]?.icon || LayoutGrid;
          return (
            <section key={category} className="bg-[#faf9f5] p-4" aria-label={`${category} tools`}>
              <div className="mb-3 flex items-center gap-2 px-1">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--brand-primary)_12%,white)] text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-[13px] font-bold text-slate-950">{category}</h2>
                  <p className="text-[11px] text-slate-500">{META[category]?.note}</p>
                </div>
              </div>
              <div className="space-y-1">
                {groups[category].map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.href}
                    data-menu-item
                    role="menuitem"
                    onClick={onNavigate}
                    className={`group flex min-h-[76px] items-start justify-between gap-2 rounded-2xl px-3 py-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                      tool.slug === "filedrops"
                        ? "bg-primary text-white shadow-[0_10px_28px_rgba(15,23,42,0.12)] hover:bg-[var(--brand-primary-hover)]"
                        : "hover:bg-white hover:shadow-[0_10px_28px_rgba(15,23,42,0.08)] focus-visible:bg-white"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className={`block text-[13px] font-bold leading-5 transition-colors ${tool.slug === "filedrops" ? "text-white" : "text-slate-900 group-hover:text-primary"}`}>{tool.name}</span>
                      <span className={`mt-0.5 block line-clamp-2 text-[11px] leading-[1.45] ${tool.slug === "filedrops" ? "text-white/75" : "text-slate-500"}`}>{tool.summary}</span>
                    </span>
                    <MoveUpRight className={`mt-0.5 h-3.5 w-3.5 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${tool.slug === "filedrops" ? "text-white" : "text-slate-300 group-hover:text-primary"}`} />
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-5 bg-white px-6 py-3.5">
        <div className="flex items-center gap-5">
          {[{ label: "Blog", href: "/blog" }, { label: "Pro Tips", href: "/pro-tips" }, { label: "Contact", href: "/contact" }].map((item) => (
            <Link key={item.label} href={item.href} role="menuitem" onClick={onNavigate} className="text-[12px] font-semibold text-slate-500 transition hover:text-primary">{item.label}</Link>
          ))}
        </div>
        <span className="text-[11px] text-slate-400">Free tools · fast results · privacy first</span>
      </div>
    </div>
  );
}

