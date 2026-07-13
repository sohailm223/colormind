"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Search, Sparkles, Wrench } from "lucide-react";

const TYPE_META = {
  tool: {
    label: "Tool",
    Icon: Wrench,
    badge: "bg-primary/10 text-primary border-primary/15",
  },
  blog: {
    label: "Blog",
    Icon: BookOpen,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  tip: {
    label: "Tip",
    Icon: Sparkles,
    badge: "bg-amber-50 text-amber-700 border-amber-100",
  },
};

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Tools", value: "tool" },
  { label: "Blog", value: "blog" },
  { label: "Tips", value: "tip" },
];

export default function SearchClient({ items }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return items
      .filter((item) => filter === "all" || item.type === filter)
      .filter((item) => {
        if (!needle) return true;
        return [item.title, item.description, item.category, item.keywords?.join(" ")]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(needle);
      });
  }, [filter, items, query]);

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
          placeholder="Search image tools, SEO tips, formats, passwords..."
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-base text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              filter === item.value
                ? "border-primary/25 bg-primary/10 text-primary"
                : "border-slate-200 bg-white text-slate-600 hover:border-primary/25 hover:text-primary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6 text-sm text-slate-500">
        {results.length} result{results.length === 1 ? "" : "s"}
        {query ? ` for "${query}"` : ""}
      </div>

      <div className="mt-5 grid gap-4">
        {results.map((item) => {
          const meta = TYPE_META[item.type] || TYPE_META.tip;
          const Icon = meta.Icon;

          return (
            <Link
              key={`${item.type}-${item.href}-${item.title}`}
              href={item.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_18px_50px_rgba(15,23,42,0.08)]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${meta.badge}`}>
                    <Icon className="h-3.5 w-3.5" />
                    {meta.label}
                    {item.category ? ` / ${item.category}` : ""}
                  </span>
                  <h2 className="mt-3 text-xl font-semibold text-slate-950">{item.title}</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary">
                  Open
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {!results.length && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
          <p className="text-base font-semibold text-slate-950">No matches found</p>
          <p className="mt-2 text-sm text-slate-500">
            Try searching for optimizer, WebP, password, resize, FileDrops, SEO, or performance.
          </p>
        </div>
      )}
    </div>
  );
}
