"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import DevWindow from "@/components/ui/DevWindow";
import { mono, label } from "@/lib/designTokens";

/* type look: badge text, plural group name, colours, "view all" link */
const TYPE_META = {
  tool: { label: "tool", plural: "tools", color: "#1d6a82", tint: "#e1f1f5", all: "/tools" },
  blog: { label: "guide", plural: "guides", color: "#5b3fb0", tint: "#ece8fa", all: "/blog" },
  tip: { label: "tip", plural: "pro tips", color: "#9a5b12", tint: "#faeedb", all: "/pro-tips" },
};
const TYPE_ORDER = ["tool", "blog", "tip"];

const FILTERS = [
  { label: "everything", value: "all" },
  { label: "tools", value: "tool" },
  { label: "guides", value: "blog" },
  { label: "pro-tips", value: "tip" },
];

const SUGGESTIONS = ["compress images", "WebP", "colour palette", "password", "FileDrops"];

function Row({ item }) {
  const meta = TYPE_META[item.type] || TYPE_META.tip;
  return (
    <Link
      href={item.href}
      style={{ "--c": meta.color }}
      className="group grid grid-cols-[44px_minmax(0,1fr)_24px] items-center gap-4 border-l-[3px] border-t border-l-transparent border-t-[#eef0e2] px-6 py-3 hover:border-l-[var(--c)] hover:bg-[#f7f9ee] md:grid-cols-[48px_minmax(0,1fr)_9.5rem_24px] md:gap-[18px]"
    >
      <span
        aria-hidden="true"
        style={{ background: meta.tint, color: meta.color }}
        className="flex h-10 w-11 items-center justify-center rounded-lg font-mono text-xs font-bold md:w-12"
      >
        {meta.label}
      </span>
      <span className="min-w-0">
        <span className="block font-heading text-lg font-bold leading-tight text-[var(--d-ink)]">{item.title}</span>
        <span className="line-clamp-1 block text-[13.5px] text-[var(--d-muted)]">{item.description}</span>
      </span>
      <span className={`${mono} hidden truncate text-right text-xs text-[#3d4a28] md:block`}>{String(item.category || meta.label).toLowerCase()}</span>
      <ArrowUpRight className="h-4 w-4 text-[#8b917a] group-hover:text-[var(--c)]" aria-hidden="true" />
    </Link>
  );
}

function GroupHead({ type, count, viewAll }) {
  const meta = TYPE_META[type];
  return (
    <div className="flex items-center border-t border-[var(--d-line)] bg-[var(--d-editor)] px-6 pb-2.5 pt-4 first:border-t-0">
      <span className="mr-2.5 inline-block h-[9px] w-[9px] rounded-full" style={{ background: meta.color }} aria-hidden="true" />
      <h3 className="font-heading text-xl font-extrabold text-[var(--d-ink)]">{meta.plural}</h3>
      <span className={`${mono} ml-auto flex items-center gap-3 text-xs text-[var(--d-muted)]`}>
        {viewAll ? (
          <Link href={meta.all} className="inline-flex min-h-11 items-center gap-1.5 hover:text-[var(--d-ink)]">
            view all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
        {count}
      </span>
    </div>
  );
}

export default function SearchClient({ items, discover, initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState("all");
  const searching = query.trim().length > 0;

  const counts = useMemo(
    () => items.reduce((result, item) => ({ ...result, [item.type]: (result[item.type] || 0) + 1 }), {}),
    [items],
  );

  /* keyword chips: your suggestions + the most common categories */
  const topics = useMemo(() => {
    const map = {};
    items.forEach((item) => { if (item.category) map[item.category] = (map[item.category] || 0) + 1; });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name)
      .filter((name) => !SUGGESTIONS.some((s) => s.toLowerCase() === name.toLowerCase()))
      .slice(0, 6);
  }, [items]);

  /* results only exist once there is a query */
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return items
      .filter((item) => filter === "all" || item.type === filter)
      .filter((item) =>
        [item.title, item.description, item.category, item.keywords?.join(" ")]
          .filter(Boolean).join(" ").toLowerCase().includes(needle));
  }, [filter, items, query]);

  const groupedResults = TYPE_ORDER
    .map((type) => ({ type, rows: results.filter((item) => item.type === type) }))
    .filter((group) => group.rows.length > 0);

  const discoverTypes = TYPE_ORDER.filter((type) => (filter === "all" || filter === type) && (discover[type] || []).length > 0);

  const reset = () => { setQuery(""); setFilter("all"); };

  const keyword = (text) => (
    <button
      key={text}
      type="button"
      onClick={() => setQuery(text)}
      className={`${mono} inline-flex min-h-11 items-center rounded-full border border-[var(--d-line)] bg-[var(--d-editor)] px-4 text-xs text-[#3d4a28] transition-colors hover:border-[var(--d-accent-line)] hover:bg-[var(--d-accent-soft)]`}
    >
      {text}
    </button>
  );

  return (
    <div className="relative">
      {/* command bar */}
      <div className="sticky top-20 z-20 md:top-24">
        <label className="flex min-h-[68px] items-center gap-3 rounded-xl border border-[#cfd4bb] bg-white px-[18px] font-mono text-[17px] text-[var(--d-muted)] shadow-[0_18px_40px_-28px_rgba(40,45,25,0.4)] focus-within:border-[var(--d-accent-line)]">
          <span className="text-[var(--d-accent)]" aria-hidden="true">&gt;</span>
          <span className="sr-only">Search PixHolm</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoFocus
            type="search"
            placeholder="what do you want to do?"
            className="min-h-11 min-w-0 flex-1 bg-transparent text-[var(--d-text)] outline-none placeholder:text-[var(--d-muted)]"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} className="grid h-11 w-11 shrink-0 place-items-center text-[var(--d-muted)] hover:text-[var(--d-ink)]" aria-label="Clear search">
              <X className="h-4 w-4" />
            </button>
          ) : null}
          {searching ? <span className="hidden rounded-full bg-[var(--d-accent)] px-3 py-1 text-xs text-white sm:block">{results.length} found</span> : null}
        </label>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-12">
        {/* type filter */}
        <aside className="lg:sticky lg:top-48">
          <p className={`${label} mb-3`}>$ ls types/</p>
          <div className="flex gap-2 overflow-x-auto lg:block lg:overflow-visible">
            {FILTERS.map((item) => {
              const count = item.value === "all" ? items.length : counts[item.value] || 0;
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  aria-pressed={active}
                  className={`${mono} flex min-h-10 shrink-0 items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] lg:mb-0.5 lg:w-full ${
                    active ? "bg-[var(--d-ink)] text-[#f6f4ee]" : "text-[var(--d-muted)] hover:bg-[#eef0e2] hover:text-[var(--d-ink)]"
                  }`}
                >
                  <span className="flex items-center">
                    {item.value !== "all" ? <i className="mr-2.5 inline-block h-[9px] w-[9px] rounded-full" style={{ background: TYPE_META[item.value].color }} /> : null}
                    {item.label}
                  </span>
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="min-w-0">
          {searching ? (
            /* ------------------------------------------------ results */
            <>
              <div className="mb-4 flex items-end justify-between gap-5">
                <div>
                  <p className={`${label} mb-1.5`}>{`// results for “${query.trim()}”`}</p>
                  <h2 className="font-heading text-4xl leading-[1.08] tracking-[-0.02em] text-[var(--d-ink)]">
                    {results.length} {results.length === 1 ? "result" : "results"}
                  </h2>
                </div>
                <button type="button" onClick={reset} className={`${mono} min-h-11 text-xs text-[var(--d-muted)] underline decoration-[#cfd4bb] underline-offset-4 hover:text-[var(--d-accent)]`}>
                  reset search
                </button>
              </div>

              {results.length > 0 ? (
                <DevWindow title="search/results" className="bg-white" aside="sorted by type">
                  {groupedResults.map(({ type, rows }) => (
                    <div key={type}>
                      <GroupHead type={type} count={rows.length} />
                      {rows.map((item) => <Row key={`${item.type}-${item.href}-${item.title}`} item={item} />)}
                    </div>
                  ))}
                </DevWindow>
              ) : (
                <DevWindow title="search/results" className="bg-white">
                  <div className="px-6 py-14 text-center">
                    <p className={`${mono} text-sm text-[var(--d-accent)]`}>0 matches</p>
                    <h3 className="mt-3 font-heading text-3xl font-extrabold text-[var(--d-ink)]">Nothing matched that search.</h3>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--d-muted)]">
                      Try a simpler task or search for optimizer, WebP, password, palette, FileDrops, SEO, or performance.
                    </p>
                    <button type="button" onClick={reset} className={`${mono} mt-6 min-h-11 rounded-lg bg-[var(--d-ink)] px-5 text-xs text-[#f6f4ee] hover:bg-[var(--d-accent)]`}>
                      show suggestions
                    </button>
                  </div>
                </DevWindow>
              )}
            </>
          ) : (
            /* ------------------------------------------------ before searching */
            <div className="space-y-10">
              <div>
                <p className={`${label} mb-3`}>// popular searches</p>
                <div className="flex flex-wrap gap-2">{SUGGESTIONS.map(keyword)}</div>
                {topics.length > 0 ? (
                  <>
                    <p className={`${label} mb-3 mt-6`}>// browse by topic</p>
                    <div className="flex flex-wrap gap-2">{topics.map(keyword)}</div>
                  </>
                ) : null}
              </div>

              {discoverTypes.map((type) => (
                <div key={type}>
                  <DevWindow title={`search/${TYPE_META[type].plural.replace(" ", "-")}`} className="bg-white">
                    <GroupHead type={type} count={discover[type].length} viewAll />
                    {discover[type].map((item) => <Row key={`${item.type}-${item.href}-${item.title}`} item={item} />)}
                  </DevWindow>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}