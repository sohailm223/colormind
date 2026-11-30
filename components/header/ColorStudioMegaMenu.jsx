"use client";

import Link from "next/link";
import { Palette } from "lucide-react";
import { COLOR_STUDIO_MENU_ITEMS } from "@/data/colorStudioTools";

export default function ColorStudioMegaMenu({ onNavigate }) {
  const [hub, ...tools] = COLOR_STUDIO_MENU_ITEMS;

  return (
    <div
      className="absolute left-0 top-[calc(100%+12px)] z-[999] max-h-[calc(100vh-6.5rem)] w-[min(760px,calc(100vw-3rem))] origin-top overflow-y-auto rounded-[1.5rem] bg-[#f2f0e8] p-4 text-[#171813] shadow-[0_44px_120px_-34px_rgba(15,23,42,0.46)] ring-1 ring-black/[0.055] animate-in fade-in slide-in-from-top-2 duration-200"
      role="menu"
      onMouseDown={(event) => event.stopPropagation()}
    >
      <span className="absolute -top-3 left-0 h-3 w-full" aria-hidden="true" />
      <Link
        href={hub.href}
        role="menuitem"
        onClick={onNavigate}
        className="group flex items-center justify-between gap-5 rounded-[1.2rem] bg-[#1d2119] p-5 text-[#f5f2e9] transition hover:bg-[#2a3124]"
      >
        <span className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#a8c48a]/15 text-[#cbd9bd]"><Palette className="h-6 w-6" /></span>
          <span><span className="block font-heading text-2xl">PixHolm Color Studio</span><span className="mt-1 block text-sm text-white/55">Every color tool, palette workflow and named color in one place.</span></span>
        </span>
        <span className="font-highlight text-xs uppercase tracking-[0.16em] text-[#cbd9bd]">Open hub →</span>
      </Link>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {tools.map((tool, index) => (
          <Link
            key={tool.slug}
            href={tool.href}
            role="menuitem"
            onClick={onNavigate}
            className="group flex min-h-[78px] items-start gap-3 rounded-[1rem] bg-[#fbfaf6] p-3.5 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm"
          >
            <span className="font-highlight text-xs tabular-nums text-[#748064]">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0"><span className="block text-sm font-semibold text-[#25271f]">{tool.name}</span><span className="mt-1 block line-clamp-2 text-xs leading-5 text-black/48">{tool.summary}</span></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
