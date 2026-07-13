"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Download,
  ImageIcon,
  KeyRound,
  LayoutDashboard,
  Menu,
  Maximize2,
  BookOpen,
  RefreshCw,
  Wrench,
  Shield,
} from "lucide-react";

import { LIVE_TOOLS } from "@/data/tools";
import Image from "next/image";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const TOOL_ICONS = {
  "image-optimizer": ImageIcon,
  "image-resizer": Maximize2,
  "image-downloader": Download,
  "image-converter": RefreshCw,
  "password-generator": KeyRound,
  "filedrops": Shield,
};


const isActiveTool = (pathname, tool) => {
  if (tool.slug === "image-converter") {
    return pathname.startsWith("/tools/image-converter");
  }

  return pathname === tool.href || pathname.startsWith(`${tool.href}/`);
};


export default function ToolSidebar() {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Dashboard",
      href: "/tools",
      summary: "All tools",
      Icon: LayoutDashboard,
      active: pathname === "/tools",
    },
    ...LIVE_TOOLS.map((tool) => ({
      ...tool,
      Icon: TOOL_ICONS[tool.slug] || Wrench,
      active: isActiveTool(pathname, tool),
    })),
  ];

  return (
    <>
    <aside className="group/sidebar fixed left-0 top-0 z-[80] hidden h-screen w-[64px] flex-col border-r border-slate-200 bg-white/95 shadow-[18px_0_50px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-[width] duration-300 ease-out hover:w-[286px] md:flex">
      <div className="flex h-16 items-center border-b border-slate-200 px-3">
        <Link
          href="/"
          className="flex h-10 w-full items-center gap-3 overflow-hidden rounded-lg px-2 text-slate-950 transition hover:bg-primary/10"
          aria-label="ColorMind home"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
            <Image
              src="/icon.png"
              alt="ColorMind Logo"
              width={24}
              height={24}
              className="h-10 w-10 object-contain"
            />
          </span>
          <span className="whitespace-nowrap text-sm font-semibold opacity-0 transition-opacity duration-200 group-hover/sidebar:opacity-100">
            ColorMind Space
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-2 py-4 thin-scroll">
        {navItems.map(({ name, href, summary, category, Icon, active }) => (
          <Link
            key={href}
            href={href}
            title={name}
            aria-current={active ? "page" : undefined}
            className={`group/item flex h-12 items-center gap-3 overflow-hidden rounded-xl px-3 transition ${
              active
                ? "bg-primary text-white shadow-[0_10px_25px_rgba(108,121,96,0.22)]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            <Icon className={`h-5 w-5 shrink-0 ${active ? "text-white" : "text-slate-400 group-hover/item:text-primary"}`} />
            <span className="min-w-0 opacity-0 transition-opacity duration-200 group-hover/sidebar:opacity-100">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className={`block truncate text-[11px] leading-4 ${active ? "text-white/75" : "text-slate-400"}`}>
                {summary || category}
              </span>
            </span>
          </Link>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-2">
        <Link
          href="/blog"
          className="flex h-11 items-center gap-3 overflow-hidden rounded-lg px-3 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
          title="Blog"
        >
          <BookOpen className="h-5 w-5 shrink-0 text-slate-400" />
          <span className="whitespace-nowrap text-sm font-semibold opacity-0 transition-opacity duration-200 group-hover/sidebar:opacity-100">
            Blog Guides
          </span>
        </Link>
      </div>
    </aside>

    <div className="fixed inset-x-0 top-0 z-[80] flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-3 backdrop-blur-xl md:hidden">
      <Link href="/" className="flex items-center gap-2" aria-label="ColorMind home">
        <Image src="/icon.png" alt="ColorMind" width={32} height={32} className="h-8 w-8 object-contain" />
        <span className="text-sm font-semibold text-slate-950">ColorMind</span>
      </Link>

      <Sheet>
        <SheetTrigger asChild>
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white"
            aria-label="Open tools menu"
          >
            <Menu className="h-4 w-4" />
            Tools
          </button>
        </SheetTrigger>
        <SheetContent side="right" className="w-[min(390px,92vw)] overflow-y-auto border-slate-200 bg-white p-5">
          <div className="pr-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-primary">Tools menu</p>
            <h2 className="mt-3 text-3xl leading-none text-slate-950">Choose your workflow.</h2>
          </div>

          <div className="mt-7 space-y-2">
            {navItems.map(({ name, href, summary, category, Icon, active }) => (
              <SheetClose asChild key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-start gap-3 rounded-2xl p-3 transition ${
                    active ? "bg-primary text-white" : "bg-slate-50 text-slate-700 hover:bg-primary/10 hover:text-slate-950"
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? "bg-white/15 text-white" : "bg-white text-primary"}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{name}</span>
                    <span className={`mt-0.5 block text-xs leading-5 ${active ? "text-white/75" : "text-slate-500"}`}>
                      {summary || category}
                    </span>
                  </span>
                </Link>
              </SheetClose>
            ))}
          </div>

          <SheetClose asChild>
            <Link href="/blog" className="mt-6 flex items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700">
              <BookOpen className="h-4 w-4 text-primary" />
              Blog guides
            </Link>
          </SheetClose>
        </SheetContent>
      </Sheet>
    </div>

    <nav className="fixed inset-x-0 bottom-0 z-[80] border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur-xl md:hidden" aria-label="Quick tools">
      <div className="flex gap-2 overflow-x-auto thin-scroll">
        {navItems.map(({ name, href, Icon, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-[72px] flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 text-[11px] transition ${
              active ? "bg-primary text-white" : "text-slate-500 hover:bg-primary/10 hover:text-primary"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="max-w-[64px] truncate">{name.replace("Image ", "")}</span>
          </Link>
        ))}
      </div>
    </nav>
    </>
  );
}
