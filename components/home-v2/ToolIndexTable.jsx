"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Numeral, Rule } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * The Index — an editorial table of the live tools.
 *
 * Client component only so the reader can filter the listing by workflow;
 * every row is still server-rendered on first paint (and visible without
 * JavaScript), so nothing is hidden from crawlers or from a slow first load.
 * ------------------------------------------------------------------ */

const CATEGORY_ORDER = ["Image", "Color", "Security", "Developer"];

function sortByCategory(tools) {
  return [...tools].sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.category);
    const bi = CATEGORY_ORDER.indexOf(b.category);
    const aRank = ai === -1 ? CATEGORY_ORDER.length : ai;
    const bRank = bi === -1 ? CATEGORY_ORDER.length : bi;
    if (aRank !== bRank) return aRank - bRank;
    return 0;
  });
}

export default function ToolIndexTable({ tools = [], variant = "index", title }) {
  const ordered = useMemo(() => sortByCategory(tools), [tools]);
  const [filter, setFilter] = useState("All");

  const categories = useMemo(() => {
    const present = CATEGORY_ORDER.filter((category) => tools.some((tool) => tool.category === category));
    const extras = [...new Set(tools.map((tool) => tool.category))].filter((category) => !CATEGORY_ORDER.includes(category));
    return [...present, ...extras];
  }, [tools]);

  const visible = filter === "All" ? ordered : ordered.filter((tool) => tool.category === filter);

  if (!tools.length) {
    return (
      <p className="text-[15px] leading-7 text-[#4a453d]">
        No tools are listed yet. Add entries to <code className="font-highlight text-[13px]">data/tools.js</code> to build
        this index.
      </p>
    );
  }

  /* ---------------- compact variant: a plain list, no controls ---------------- */
  if (variant === "compact") {
    return (
      <ol className="mt-2">
        {ordered.map((tool, index) => (
          <li key={tool.slug} className="border-b border-[#151310]/10">
            <Link href={tool.href} className="group flex items-center justify-between gap-4 py-3.5">
              <span className="flex min-w-0 items-baseline gap-4">
                <Numeral className="shrink-0 text-[#5d6a4a]">{String(index + 1).padStart(2, "0")}</Numeral>
                <span className="truncate font-heading text-[18px] text-[#151310] transition-colors group-hover:text-[#5d6a4a]">
                  {tool.name.trim()}
                </span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-[#6b6459] transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    );
  }

  /* ---------------- full index variant ---------------- */
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 pb-5">
        <button
          type="button"
          onClick={() => setFilter("All")}
          aria-pressed={filter === "All"}
          className={`rounded-full border px-3.5 py-1.5 font-highlight text-[11px] uppercase tracking-[0.18em] transition-colors ${
            filter === "All"
              ? "border-[#151310] bg-[#151310] text-[#f6f3ee]"
              : "border-[#151310]/20 text-[#4a453d] hover:border-[#151310]/50"
          }`}
        >
          All · {tools.length}
        </button>
        {categories.map((category) => {
          const count = tools.filter((tool) => tool.category === category).length;
          const active = filter === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setFilter(category)}
              aria-pressed={active}
              className={`rounded-full border px-3.5 py-1.5 font-highlight text-[11px] uppercase tracking-[0.18em] transition-colors ${
                active
                  ? "border-[#151310] bg-[#151310] text-[#f6f3ee]"
                  : "border-[#151310]/20 text-[#4a453d] hover:border-[#151310]/50"
              }`}
            >
              {category} · {count}
            </button>
          );
        })}
        {title ? <span className="ml-auto font-highlight text-[11px] uppercase tracking-[0.18em] text-[#6b6459]">{title}</span> : null}
      </div>

      <Rule tone="strong" />

      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Index of live ColorMind.space tools by workflow</caption>
        <thead>
          <tr className="border-b border-[#151310]/12">
            <th scope="col" className="w-14 py-3 font-highlight text-[11px] font-normal uppercase tracking-[0.2em] text-[#6b6459]">
              No.
            </th>
            <th scope="col" className="py-3 font-highlight text-[11px] font-normal uppercase tracking-[0.2em] text-[#6b6459]">
              Tool
            </th>
            <th
              scope="col"
              className="hidden w-[130px] py-3 font-highlight text-[11px] font-normal uppercase tracking-[0.2em] text-[#6b6459] md:table-cell"
            >
              Workflow
            </th>
            <th
              scope="col"
              className="hidden w-[92px] py-3 text-right font-highlight text-[11px] font-normal uppercase tracking-[0.2em] text-[#6b6459] sm:table-cell"
            >
              Open
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map((tool, index) => (
            <tr
              key={tool.slug}
              className="group border-b border-[#151310]/10 align-top transition-colors hover:bg-[#151310]/[0.025]"
            >
              <td className="py-5">
                <Numeral>{String(ordered.indexOf(tool) + 1).padStart(2, "0")}</Numeral>
              </td>
              <td className="py-5 pr-4">
                <Link href={tool.href} className="block">
                  <span className="font-heading text-[21px] leading-tight text-[#151310] transition-colors group-hover:text-[#5d6a4a]">
                    {tool.name.trim()}
                  </span>
                  <span className="mt-1.5 block max-w-[52ch] text-[13.5px] leading-6 text-[#4a453d]">{tool.summary}</span>
                </Link>
              </td>
              <td className="hidden py-5 md:table-cell">
                <span className="font-highlight text-[11px] uppercase tracking-[0.16em] text-[#6b6459]">{tool.category}</span>
              </td>
              <td className="hidden py-5 text-right sm:table-cell">
                <Link
                  href={tool.href}
                  className="inline-flex items-center gap-1.5 font-highlight text-[11px] uppercase tracking-[0.18em] text-[#151310] underline decoration-[#151310]/25 underline-offset-4 transition hover:text-[#5d6a4a]"
                  aria-label={`Open ${tool.name.trim()}`}
                >
                  Open
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!visible.length ? (
        <p className="py-10 text-center text-[14px] text-[#6b6459]">Nothing filed under that workflow yet.</p>
      ) : null}
    </div>
  );
}
