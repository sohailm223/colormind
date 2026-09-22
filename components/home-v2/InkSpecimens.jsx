"use client";

import { Numeral } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * Set the ink — five specimens and a full-bleed band spread.
 *
 * Each specimen grades its own accent pair with live WCAG 2.1 maths, and the
 * bands copy their hex through the shared clipboard helper. No borders: the
 * active specimen is marked by an accent bar and a "set" label instead of an
 * outline.
 * ------------------------------------------------------------------ */

export default function InkSpecimens({
  themes,
  themeIndex,
  activeTheme,
  contrastRatio,
  onSelectTheme,
  copied,
  onCopyBand,
}) {
  return (
    <>
      <div className="grid gap-x-8 gap-y-12 pb-20 pt-14 sm:grid-cols-2 lg:grid-cols-5">
        {themes.map((item, index) => {
          const bodyRatio = contrastRatio(item.ink, item.paper);
          const accentRatio = contrastRatio(item.accent, item.paper);
          const grade = accentRatio >= 7 ? "AAA" : accentRatio >= 4.5 ? "AA" : "AA Large";
          const isActive = index === themeIndex;

          return (
            <button
              key={`specimen-${item.id}`}
              type="button"
              onClick={() => onSelectTheme(index)}
              aria-pressed={isActive}
              className={`v2-specimen${isActive ? " is-set" : ""}`}
              style={{ backgroundColor: item.paper, color: item.ink }}
            >
              <span className="flex items-baseline gap-2">
                <span className="font-heading text-[3.2rem] leading-none">Aa</span>
                <span className="font-heading text-[3.2rem] italic leading-none" style={{ color: item.accent }}>
                  Aa
                </span>
              </span>
              <span className="mt-6 block font-highlight text-[10px] uppercase leading-4 tracking-[0.22em] opacity-70">
                {item.name}
              </span>
              <span className="mt-1 block font-highlight text-[10px] uppercase tracking-[0.16em] opacity-55">
                accent {accentRatio.toFixed(2)}:1 · {grade}
              </span>
              <span
                aria-hidden="true"
                className="v2-specimen-bar mt-5 block h-[3px] rounded-full"
                style={{ backgroundColor: item.accent }}
              />
              <span className="mt-4 block font-highlight text-[9.5px] uppercase leading-4 tracking-[0.16em] opacity-45">
                paper {item.paper} · ink {item.ink}
              </span>
              <span className="sr-only">
                {item.note}. Paper {item.paper}, ink {item.ink}: body text {bodyRatio.toFixed(1)} to 1, accent{" "}
                {accentRatio.toFixed(2)} to 1. {isActive ? "Currently set on this page." : "Press to set this ink."}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 pb-6">
        <Numeral>
          {activeTheme.name} is set · ink {contrastRatio(activeTheme.ink, activeTheme.paper).toFixed(1)}:1 · accent{" "}
          {contrastRatio(activeTheme.accent, activeTheme.paper).toFixed(2)}:1
        </Numeral>
        <Numeral>Click any band to copy its hex</Numeral>
      </div>

      {/* the spread runs the full width of the page */}
      <div
        className="v2-bands relative left-1/2 w-screen -translate-x-1/2"
        role="group"
        aria-label="Copy a colour band"
      >
        {activeTheme.bands.map((band) => (
          <button
            key={`band-${activeTheme.id}-${band}`}
            type="button"
            className="v2-band"
            style={{ backgroundColor: band }}
            onClick={() => onCopyBand(band)}
            aria-label={`Copy ${band}`}
          >
            <span className="v2-band-hex">{copied === band ? "Copied" : band}</span>
          </button>
        ))}
      </div>
    </>
  );
}
