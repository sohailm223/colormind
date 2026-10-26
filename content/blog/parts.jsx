/*
 * Shared building blocks for the articles kept in this repo.
 *
 * The pieces below are the ones every article uses — a dark call to action, a
 * numbered step list, a comparison table and a single-figure callout — so the
 * five articles stay consistent with each other and with the one article that
 * predates them (content/blog/png-to-webp-how-much-smaller.jsx), which spells
 * the same markup out inline.
 */
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function ArticleCta({ eyebrow, title, body, href, label }) {
  return (
    <div className="article-stat-callout relative my-14 overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] !text-[#f6f3ee]">
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl" />
      <div className="relative px-6 py-9 md:px-10 md:py-11">
        <span className="inline-flex items-center gap-2 font-highlight text-xs uppercase tracking-[0.2em] !text-[#b6c5a4]">
          <CheckCircle2 className="h-4 w-4" /> {eyebrow}
        </span>
        <h3 className="mt-5 max-w-xl font-heading text-[clamp(1.8rem,4.4vw,2.7rem)] font-normal leading-[1.05] !text-[#f6f3ee]">
          {title}
        </h3>
        <p className="mt-4 max-w-lg text-base leading-7 !text-[#f6f3ee]/75">{body}</p>
        <Link
          href={href}
          className="group mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#f6f3ee] px-6 py-3 text-sm font-bold !text-[#151310] !no-underline transition hover:bg-[#b6c5a4]"
        >
          {label}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

export function StepList({ steps }) {
  return (
    <ol className="mt-10 grid !list-none gap-8 !pl-0 sm:grid-cols-2">
      {steps.map((step, index) => (
        <li key={step.title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
          <span className="font-heading text-2xl leading-none text-[var(--nk-primary-ink,#56604c)]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0">
            <span className="block font-heading text-[25px] font-normal leading-tight text-slate-950">
              {step.title}
            </span>
            <span className="mt-3 block text-base leading-7 text-slate-600">{step.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function CompareTable({ head, rows, highlightColumn = 0 }) {
  return (
    <div className="my-8 overflow-x-auto">
      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
        <thead>
          <tr className="font-highlight text-xs uppercase tracking-wide text-slate-950">
            {head.map((cell, index) => (
              <th key={cell} className={`py-4 ${index === 0 ? "pr-5" : "px-5"}`}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) => (
                <td
                  key={`${row[0]}-${index}`}
                  className={
                    index === 0
                      ? "py-4 pr-5 font-semibold text-slate-950"
                      : index === highlightColumn
                        ? "px-5 py-4 text-slate-700"
                        : "px-5 py-4 text-slate-500"
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatCallout({ eyebrow, figure, note }) {
  return (
    <div className="article-stat-callout relative my-10 overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] px-6 py-8 !text-[#f6f3ee] md:px-9 md:py-10">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
      />
      <span className="relative font-highlight text-xs uppercase tracking-[0.24em] !text-[#b6c5a4]">
        {eyebrow}
      </span>
      <p className="relative mt-4 max-w-xl font-highlight text-xl leading-relaxed !text-[#f6f3ee] md:text-2xl">
        {figure}
      </p>
      {note ? (
        <p className="relative mt-3 max-w-xl text-sm leading-6 !text-[#f6f3ee]/75">{note}</p>
      ) : null}
    </div>
  );
}

export function ToolCard({ name, href, what, detail }) {
  return (
    <li className="rounded-2xl bg-[color-mix(in_srgb,var(--nk-ink,#151310)_4%,transparent)] p-5">
      <Link
        href={href}
        className="font-heading text-[22px] leading-tight text-slate-950 underline-offset-4 hover:underline"
      >
        {name}
      </Link>
      <p className="mt-2 text-sm font-semibold text-[var(--nk-primary-ink,#56604c)]">{what}</p>
      <p className="mt-2 text-base leading-7 text-slate-600">{detail}</p>
    </li>
  );
}
