import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

/* ------------------------------------------------------------------ *
 * Shared shell for the pages that are pages rather than tools: about,
 * contact, privacy, terms.
 *
 * They used to be four unrelated layouts — cream panels, ring borders and
 * drop shadows, none of which matched the paper/ink language the tool pages
 * settled into. This is that language, in four parts: a readout strip, a
 * masthead, numbered rows with no borders, and at most one dark compartment
 * carrying the thing that matters most.
 * ------------------------------------------------------------------ */

export const PAGE_VARS = {
  "--nk-ink": "#151310",
  "--nk-primary": "#6c7960",
  "--nk-primary-ink": "color-mix(in_srgb,var(--nk-primary)_80%,var(--nk-ink))",
};

export const pad = (value) => String(value).padStart(2, "0");

export function Readout({ backHref = "/", backLabel = "Home", label }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 md:px-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-[var(--nk-primary-ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {backLabel}
      </Link>
      {label ? (
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[var(--nk-primary-ink)]">
          {label}
        </p>
      ) : null}
    </div>
  );
}

export function Masthead({ eyebrow, title, lead, meta, actions }) {
  return (
    <header className="mx-auto w-full max-w-6xl px-4 md:px-6">
      {eyebrow ? (
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.28em] text-[var(--nk-primary-ink)]">
          {eyebrow}
        </p>
      ) : null}

      <h1 className="mt-5 max-w-[26ch] font-heading text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.0] tracking-[-0.03em] text-slate-950">
        {title}
      </h1>

      {lead ? (
        <p className="mt-6 max-w-3xl text-base leading-8 text-slate-600">{lead}</p>
      ) : null}

      {meta ? (
        <p className="mt-6 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
          {meta}
        </p>
      ) : null}

      {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}

/** The one dark surface a page is allowed. */
export function DarkBox({ eyebrow, title, children, className = "" }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink)_84%,var(--nk-primary))] p-6 text-[#f6f3ee] md:p-8 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
      />
      <div className="relative">
        {eyebrow ? (
          <p className="font-highlight text-[10.5px] uppercase tracking-[0.24em] text-[#b6c5a4]">
            {eyebrow}
          </p>
        ) : null}
        {title ? (
          <h2 className="mt-4 font-heading text-2xl font-normal leading-tight text-[#f6f3ee] md:text-3xl">
            {title}
          </h2>
        ) : null}
        <div className={title || eyebrow ? "mt-5" : ""}>{children}</div>
      </div>
    </div>
  );
}

/** 01 / 02 / 03 rows: a numeral, a title, a paragraph. No borders. */
export function NumberedRows({ items, className = "" }) {
  return (
    <ol className={`space-y-9 ${className}`}>
      {items.map((item, index) => (
        <li key={item.title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
          <span
            aria-hidden="true"
            className="font-heading text-2xl leading-none text-[var(--nk-primary-ink)]"
          >
            {pad(item.number ?? index + 1)}
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-xl leading-tight text-slate-950 md:text-2xl">
              {item.title}
            </h2>
            {item.text ? (
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 md:text-base md:leading-8">
                {item.text}
              </p>
            ) : null}
            {item.extra ? <div className="mt-4">{item.extra}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Soft pill links, used for the "go and do this" footers. */
export function PillLinks({ links }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="group inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--nk-primary)_10%,#fbfaf7)] px-4 py-2.5 font-highlight text-[10.5px] uppercase tracking-[0.14em] text-[var(--nk-primary-ink)] transition-colors hover:bg-[color-mix(in_srgb,var(--nk-primary)_20%,#fbfaf7)]"
          >
            {link.label}
            <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Long documents: numbered index on the left, prose on the right. */
export function DocLayout({ sections, children }) {
  return (
    <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
      <nav aria-label="On this page" className="lg:sticky lg:top-[104px] lg:self-start">
        <p className="font-highlight text-[10px] uppercase tracking-[0.24em] text-slate-500">
          On this page
        </p>
        <ol className="mt-5 space-y-3">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="group grid grid-cols-[1.9rem_minmax(0,1fr)] items-baseline gap-2 text-sm text-slate-600 transition hover:text-[var(--nk-primary-ink)]"
              >
                <span className="font-highlight text-[10px] text-slate-400 group-hover:text-[var(--nk-primary-ink)]">
                  {pad(index + 1)}
                </span>
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** One numbered section of a long document. */
export function DocSection({ id, number, title, children }) {
  return (
    <section id={id} className="scroll-mt-32 py-8">
      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
        <span
          aria-hidden="true"
          className="font-heading text-2xl leading-none text-[var(--nk-primary-ink)]"
        >
          {pad(number)}
        </span>
        <div className="min-w-0">
          <h2 className="font-heading text-[clamp(1.4rem,2.4vw,1.9rem)] font-normal leading-tight text-slate-950">
            {title}
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 md:text-[15px] md:leading-8">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
