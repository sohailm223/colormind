import Link from "next/link";

/* ------------------------------------------------------------------ *
 * Editorial primitives
 *
 * Shared typographic furniture for the second-edition homepage
 * (/home-v2): paper tones, hairline rules, small-caps kickers and the
 * numbered section marks that give the page its print rhythm.
 * ------------------------------------------------------------------ */

export const PAPER = "#f6f3ee";
export const PAPER_DEEP = "#efeae1";
export const INK = "#151310";
export const MUTED = "#4a453d";
export const QUIET = "#6b6459";
export const SAGE = "#5d6a4a";

export const SHELL = "mx-auto w-full max-w-[1180px] px-5 sm:px-8";

export function Rule({ className = "", tone = "soft" }) {
  return (
    <div
      aria-hidden="true"
      className={`h-px w-full ${tone === "strong" ? "bg-[#151310]/35" : "bg-[#151310]/12"} ${className}`}
    />
  );
}

export function DoubleRule({ className = "" }) {
  return (
    <div aria-hidden="true" className={`w-full space-y-[3px] ${className}`}>
      <div className="h-px w-full bg-[#151310]/35" />
      <div className="h-px w-full bg-[#151310]/12" />
    </div>
  );
}

export function Kicker({ children, className = "", tone = "quiet" }) {
  const tones = {
    quiet: "text-[#6b6459]",
    ink: "text-[#151310]",
    sage: "text-[#5d6a4a]",
  };

  return (
    <span
      className={`font-highlight text-[11px] uppercase leading-none tracking-[0.3em] ${tones[tone] || tones.quiet} ${className}`}
    >
      {children}
    </span>
  );
}

export function Numeral({ children, className = "" }) {
  return (
    <span className={`font-highlight text-[12px] tabular-nums tracking-[0.12em] text-[#6b6459] ${className}`}>
      {children}
    </span>
  );
}

export function SwatchStrip({ colors = ["#263328", "#536554", "#8EA390", "#D3DDD2", "#F4F7F3"], className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} aria-hidden="true">
      {colors.map((color) => (
        <span
          key={color}
          className="block h-3 w-3 rounded-[2px] ring-1 ring-inset ring-black/10"
          style={{ backgroundColor: color }}
        />
      ))}
    </span>
  );
}

/**
 * Numbered section masthead: hairline, index numeral, serif title, standfirst.
 */
export function SectionMark({ id, index, title, standfirst, aside, className = "" }) {
  return (
    <header id={id} className={`scroll-mt-28 ${className}`}>
      <Rule />
      <div className="grid gap-6 py-9 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-end md:gap-12">
        <div>
          <div className="flex items-center gap-4">
            <Numeral className="text-[#5d6a4a]">{index}</Numeral>
            <span aria-hidden="true" className="h-px w-8 bg-[#151310]/25" />
            <Kicker>{aside || "ColorMind.space"}</Kicker>
          </div>
          <h2 className="mt-4 font-heading text-[clamp(2.1rem,4.6vw,3.5rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#151310]">
            {title}
          </h2>
        </div>
        {standfirst ? (
          <p className="max-w-xl text-[15px] leading-[1.85] text-[#4a453d] md:pb-2">{standfirst}</p>
        ) : null}
      </div>
    </header>
  );
}

export function EditorialLink({ href, children, className = "" }) {
  return (
    <Link
      href={href}
      className={`group/link inline-flex items-center gap-2 font-medium text-[#151310] underline decoration-[#151310]/25 decoration-1 underline-offset-[6px] transition hover:decoration-[#5d6a4a] hover:text-[#5d6a4a] ${className}`}
    >
      <span>{children}</span>
      <span aria-hidden="true" className="transition-transform duration-300 group-hover/link:translate-x-1">
        →
      </span>
    </Link>
  );
}

export function InkButton({ href, children, className = "" }) {
  return (
    <Link
      href={href}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#151310] px-6 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#f6f3ee] transition-colors duration-300 hover:bg-[#5d6a4a] ${className}`}
    >
      {children}
    </Link>
  );
}

export function OutlineButton({ href, children, className = "" }) {
  return (
    <Link
      href={href}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#151310]/25 px-6 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#151310] transition-colors duration-300 hover:border-[#151310] hover:bg-[#151310]/[0.04] ${className}`}
    >
      {children}
    </Link>
  );
}
