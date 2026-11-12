"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Bookmark, Check, Filter, Search, SlidersHorizontal, X } from "lucide-react";

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];

const readingTime = (tip) => Math.max(2, Math.ceil(
  `${tip.summary || ""} ${(tip.why || []).join(" ")} ${(tip.platformTips || []).join(" ")} ${tip.code || ""}`.split(/\s+/).length / 180,
));

export default function ProTipsExplorer({ tips, category }) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("All");
  const [sort, setSort] = useState("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [saved, setSaved] = useState([]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const matches = tips.filter((tip) => {
      const haystack = `${tip.title} ${tip.summary} ${(tip.why || []).join(" ")}`.toLowerCase();
      return (!normalized || haystack.includes(normalized)) && (level === "All" || tip.level === level);
    });
    if (sort === "beginner") {
      const rank = { Beginner: 0, Intermediate: 1, Advanced: 2 };
      return [...matches].sort((a, b) => (rank[a.level] ?? 3) - (rank[b.level] ?? 3));
    }
    if (sort === "quick") return [...matches].sort((a, b) => readingTime(a) - readingTime(b));
    return matches;
  }, [level, query, sort, tips]);

  const clearFilters = () => {
    setQuery("");
    setLevel("All");
    setSort("recommended");
  };

  const toggleSaved = (slug) => setSaved((current) => (
    current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]
  ));

  return (
    <div>
      <div className="sticky top-[4.75rem] z-20 -mx-4 bg-[#fbfaf7]/95 px-4 py-3 backdrop-blur-xl md:static md:mx-0 md:bg-transparent md:px-0 md:py-0">
        <div className="flex gap-2">
          <label className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-2xl bg-white px-4 shadow-[0_8px_28px_rgba(21,19,16,0.06)] ring-1 ring-slate-200/70 focus-within:ring-2 focus-within:ring-primary/40">
            <Search className="h-4 w-4 shrink-0 text-primary" />
            <span className="sr-only">Search {category.name} tips</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${category.name} problems…`}
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
            />
            {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100"><X className="h-4 w-4" /></button> : null}
          </label>
          <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-slate-950 px-4 text-sm font-semibold text-white md:hidden">
            <Filter className="h-4 w-4" /> Filters
          </button>
        </div>

        <div className={`${filtersOpen ? "grid" : "hidden"} mt-3 gap-3 rounded-2xl bg-white p-4 shadow-xl md:grid md:grid-cols-[1fr_auto] md:items-center md:bg-transparent md:p-0 md:shadow-none`}>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((item) => (
              <button key={item} type="button" onClick={() => setLevel(item)} aria-pressed={level === item} className={`min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-[0.1em] transition ${level === item ? "bg-primary text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-primary"}`}>
                {item}
              </button>
            ))}
          </div>
          <label className="flex min-h-10 items-center gap-2 rounded-xl bg-white px-3 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="sr-only">Sort tips</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-transparent text-slate-800 outline-none">
              <option value="recommended">Recommended</option>
              <option value="quick">Quick wins</option>
              <option value="beginner">Beginner first</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-sm font-semibold text-slate-500">{filtered.length} of {tips.length} field notes</p>
        {(query || level !== "All" || sort !== "recommended") ? <button type="button" onClick={clearFilters} className="text-sm font-semibold text-primary hover:underline">Clear all</button> : null}
      </div>

      {filtered.length ? (
        <div className="mt-4 grid gap-3">
          {filtered.map((tip) => {
            const isSaved = saved.includes(tip.slug);
            return (
              <article key={tip.slug} className="group relative grid gap-4 rounded-[1.25rem] bg-white p-5 shadow-[0_7px_24px_rgba(21,19,16,0.045)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(21,19,16,0.08)] md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.1em]">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">{tip.level}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">{readingTime(tip)} min</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">Copy-ready</span>
                  </div>
                  <h3 className="mt-4 font-heading text-2xl leading-tight text-slate-950 transition group-hover:text-primary"><Link href={`/pro-tips/${category.slug}/${tip.slug}`} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">{tip.title}</Link></h3>
                  <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">{tip.summary}</p>
                </div>
                <div className="flex items-center justify-between gap-2 md:justify-end">
                  <button type="button" onClick={() => toggleSaved(tip.slug)} aria-label={isSaved ? "Remove bookmark" : "Bookmark tip"} aria-pressed={isSaved} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${isSaved ? "bg-primary text-white" : "bg-slate-100 text-slate-500 hover:text-primary"}`}>{isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}</button>
                  <Link href={`/pro-tips/${category.slug}/${tip.slug}`} aria-label={`Read ${tip.title}`} className="grid h-11 w-11 place-items-center rounded-full bg-slate-950 text-white transition group-hover:bg-primary"><ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-[1.5rem] bg-[#eef1e9] px-5 py-12 text-center">
          <Search className="mx-auto h-6 w-6 text-primary" />
          <h3 className="mt-4 font-heading text-2xl">No matching tips yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Try a broader phrase, change the difficulty, or clear the current filters.</p>
          <button type="button" onClick={clearFilters} className="mt-5 min-h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-white">Clear filters</button>
        </div>
      )}
    </div>
  );
}
