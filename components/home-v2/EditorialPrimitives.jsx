/* ------------------------------------------------------------------ *
 * Editorial primitives
 *
 * Shared typographic furniture for the second-edition homepage
 * (/home-v2): paper tones, hairline rules, small-caps kickers and the
 * numbered section marks that give the page its print rhythm.
 *
 * Colour-bound furniture deliberately lives in the page's own CSS so the
 * whole cover can be re-inked at runtime (see components/home-v2/EditorialCover.jsx).
 * ------------------------------------------------------------------ */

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

export function SwatchStrip({
  colors = ["#263328", "#536554", "#8EA390", "#D3DDD2", "#F4F7F3"],
  className = "",
}) {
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
