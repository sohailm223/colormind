"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Search, Sparkles, Wrench, X } from "lucide-react";

const TYPE_META = {
  tool: { label: "Tool", Icon: Wrench, tone: "bg-[color-mix(in_srgb,var(--brand-primary)_12%,white)] text-primary" },
  blog: { label: "Guide", Icon: BookOpen, tone: "bg-[#e9eee4] text-[#46573a]" },
  tip: { label: "Pro tip", Icon: Sparkles, tone: "bg-[#f3ead8] text-[#765f2f]" },
};

const FILTERS = [
  { label: "Everything", value: "all" },
  { label: "Tools", value: "tool" },
  { label: "Guides", value: "blog" },
  { label: "Pro tips", value: "tip" },
];

const SUGGESTIONS = ["compress images", "WebP", "colour palette", "password", "FileDrops"];

export default function SearchClient({ items, initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState("all");
  const counts = useMemo(() => items.reduce((result, item) => {
    result[item.type] = (result[item.type] || 0) + 1;
    return result;
  }, {}), [items]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => filter === "all" || item.type === filter).filter((item) =>
      !needle || [item.title, item.description, item.category, item.keywords?.join(" ")]
        .filter(Boolean).join(" ").toLowerCase().includes(needle));
  }, [filter, items, query]);

  const reset = () => { setQuery(""); setFilter("all"); };

  return (
    <div className="relative">
      <div className="sticky top-20 z-20 rounded-[1.5rem] bg-white p-2 shadow-[0_18px_60px_rgba(15,23,42,0.13)] ring-1 ring-black/[0.05] md:top-24 md:rounded-[1.75rem]">
        <div className="flex min-h-[66px] items-center gap-3 rounded-[1.15rem] bg-[#f4f2ec] px-4 md:px-6">
          <Search className="h-5 w-5 shrink-0 text-primary" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} autoFocus type="search" aria-label="Search ColorMind" placeholder="What do you want to do?" className="min-w-0 flex-1 bg-transparent text-base font-medium text-slate-950 outline-none placeholder:text-slate-400 md:text-lg" />
          {query && <button type="button" onClick={() => setQuery("")} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-slate-500 transition hover:text-slate-950" aria-label="Clear search"><X className="h-4 w-4" /></button>}
          <span className="hidden rounded-full bg-[#1c2118] px-4 py-2 text-xs font-semibold text-white sm:block">{results.length} found</span>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-48">
          <p className="text-sm font-semibold text-slate-950">Browse by type</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
            {FILTERS.map((item) => {
              const count = item.value === "all" ? items.length : counts[item.value] || 0;
              const active = filter === item.value;
              return <button key={item.value} type="button" onClick={() => setFilter(item.value)} className={`flex items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${active ? "bg-[var(--brand-primary)] text-white shadow-[0_10px_24px_rgba(80,105,58,0.18)]" : "bg-[#f0eee8] text-slate-600 hover:bg-[#e7eadf] hover:text-slate-950"}`}>{item.label}<span className={`text-xs tabular-nums ${active ? "text-white/65" : "text-slate-400"}`}>{count}</span></button>;
            })}
          </div>
          <div className="mt-7 hidden lg:block">
            <p className="text-xs font-semibold uppercase text-slate-400">Try searching</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => <button key={suggestion} type="button" onClick={() => setQuery(suggestion)} className="rounded-full bg-white px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200 transition hover:text-primary hover:ring-primary/25">{suggestion}</button>)}
            </div>
          </div>
        </aside>

        <div>
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="text-sm font-semibold text-primary">{query ? `Results for “${query}”` : "Explore ColorMind"}</p>
              <h2 className="mt-1 font-heading text-3xl font-normal md:text-4xl">{results.length} {results.length === 1 ? "result" : "results"}</h2>
            </div>
            {(query || filter !== "all") && <button type="button" onClick={reset} className="text-sm font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-primary">Reset search</button>}
          </div>

          {results.length ? (
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {results.map((item, index) => {
                const meta = TYPE_META[item.type] || TYPE_META.tip;
                const Icon = meta.Icon;
                return <Link key={`${item.type}-${item.href}-${item.title}`} href={item.href} className="group flex min-h-[220px] flex-col rounded-[1.65rem] bg-white p-5 shadow-[0_10px_35px_rgba(15,23,42,0.055)] ring-1 ring-black/[0.05] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_rgba(15,23,42,0.11)] sm:p-6">
                  <div className="flex items-center justify-between gap-3"><span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${meta.tone}`}><Icon className="h-3.5 w-3.5" />{meta.label}</span><span className="text-xs tabular-nums text-slate-300">{String(index + 1).padStart(2, "0")}</span></div>
                  <h3 className="mt-7 font-heading text-[1.65rem] font-normal leading-[1.05] text-slate-950 transition-colors group-hover:text-primary">{item.title}</h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{item.description}</p>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-6"><span className="text-xs font-medium text-slate-400">{item.category || meta.label}</span><span className="grid h-9 w-9 place-items-center rounded-full bg-[#f0eee8] text-slate-700 transition group-hover:bg-[var(--brand-primary)] group-hover:text-white"><ArrowUpRight className="h-4 w-4" /></span></div>
                </Link>;
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-[2rem] bg-[#eef2e9] px-6 py-16 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-primary"><Search className="h-6 w-6" /></span>
              <h3 className="mt-5 font-heading text-3xl font-normal">Nothing matched that search.</h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">Try a simpler task or search for optimizer, WebP, password, palette, FileDrops, SEO, or performance.</p>
              <button type="button" onClick={reset} className="mt-6 rounded-full bg-[#1c2118] px-5 py-3 text-sm font-semibold text-white">Show everything</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
