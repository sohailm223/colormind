"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, KeyRound, Palette, Settings, Share2, Sparkles, FolderLock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LIVE_TOOLS } from "@/data/tools";
import { RECENT_TOOLS_KEY } from "@/lib/toolActivity";
import SectionHeading from "@/components/ui/section-heading";

const savedLinks = [
  { label: "My Password Vault", href: "/tools/password-generator/saved", icon: KeyRound, detail: "Encrypted logins, notes, and local vault" },
  { label: "My Color Palettes", href: "/tools/colorlens/saved-palettes", icon: Palette, detail: "Saved color schemes, swatches, and tokens" },
  { label: "My Shared Files", href: "/tools/filedrops?history=1", icon: Share2, detail: "Active FileDrops links and expiry controls" },
  { label: "Account Profile", href: "/profile", icon: Settings, detail: "Sync preferences, email, and cloud backup" },
];

export default function HomeAccountWorkspace() {
  const [recentSlugs, setRecentSlugs] = useState([]);

  useEffect(() => {
    try {
      setRecentSlugs(JSON.parse(window.localStorage.getItem(RECENT_TOOLS_KEY) || "[]"));
    } catch {
      setRecentSlugs([]);
    }
  }, []);

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((slug) => LIVE_TOOLS.find((tool) => tool.slug === slug))
        .filter(Boolean)
        .slice(0, 4),
    [recentSlugs],
  );

  return (
    <section className="relative overflow-hidden bg-[#faf8f5] px-4 py-16 md:px-6 md:py-24 border-t border-black/[0.04]">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-center">
        <SectionHeading
          eyebrow="Seamless Local Persistence"
          icon={FolderLock}
          title="Your saved work, {{ready when you return.}}"
          description="ColorMind remembers your generated palettes, vault passwords, and active file handoffs right on your device. Pick up instantly without logging in or managing complex dashboard clutter."
          descriptionClassName="max-w-lg"
        />

        <div className="grid gap-6 sm:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-3">
            {savedLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-4 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition duration-300 group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block font-heading text-base font-normal text-slate-950 transition group-hover:text-primary">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">
                      {item.detail}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              );
            })}
          </div>

          {/* Recent tools card */}
          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900">
                  <Clock3 className="h-3.5 w-3.5 text-primary" />
                  Recent Activity
                </p>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                  Local Memory
                </span>
              </div>
              <div className="mt-3 space-y-1.5">
                {(recentTools.length ? recentTools : LIVE_TOOLS.slice(0, 4)).map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.href}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-primary"
                  >
                    <span className="truncate">{tool.name}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-500">
                      {tool.category}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <Link
                href="/tools"
                className="inline-flex items-center gap-1 text-xs font-bold text-primary transition hover:underline"
              >
                Browse all tools
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
