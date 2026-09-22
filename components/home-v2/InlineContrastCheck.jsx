"use client";

import { useMemo, useState } from "react";
import { Numeral } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * A live artefact for the "why it works this way" column.
 *
 * Demonstrates the accessibility side of the toolbox with a real contrast
 * calculation (WCAG 2.1 relative luminance) rather than a marketing claim.
 * ------------------------------------------------------------------ */

const PAIRS = [
  {
    name: "Sage & Stone",
    foreground: "#263328",
    background: "#D3DDD2",
    note: "Editorial body copy on a tinted card stock.",
  },
  {
    name: "Ink on Paper",
    foreground: "#151310",
    background: "#F6F3EE",
    note: "The default reading pair used across ColorMind.space.",
  },
  {
    name: "Deep Moss on Bone",
    foreground: "#3D4A32",
    background: "#EFEAE1",
    note: "Quiet headings that still clear AAA at body sizes.",
  },
  {
    name: "Slate on Mist",
    foreground: "#334155",
    background: "#CBD5E1",
    note: "Interface chrome for secondary labels and metadata.",
  },
  {
    name: "Ember on Shell",
    foreground: "#7C2D12",
    background: "#FBEDE4",
    note: "Warning states that remain readable in bright rooms.",
  },
];

const channel = (value) => {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex) => {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const ratioFor = (foreground, background) => {
  const a = luminance(foreground);
  const b = luminance(background);
  const light = Math.max(a, b);
  const dark = Math.min(a, b);
  return (light + 0.05) / (dark + 0.05);
};

export default function InlineContrastCheck() {
  const [active, setActive] = useState(1);
  const [copied, setCopied] = useState(false);

  const pair = PAIRS[active];
  const ratio = useMemo(() => ratioFor(pair.foreground, pair.background), [pair]);

  const verdict = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Below AA";

  const copyPair = async () => {
    try {
      await navigator.clipboard.writeText(`${pair.name} — ${pair.foreground} on ${pair.background} (${ratio.toFixed(2)}:1)`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <figure className="border border-[#151310]/12 bg-[#efeae1]">
      <div className="flex items-center justify-between border-b border-[#151310]/12 px-5 py-3">
        <span className="font-highlight text-[11px] uppercase tracking-[0.22em] text-[#6b6459]">Fig. 1 — Contrast</span>
        <Numeral>
          {ratio.toFixed(2)}
          :1
        </Numeral>
      </div>

      <div
        className="px-6 py-10 transition-colors duration-500"
        style={{ backgroundColor: pair.background, color: pair.foreground }}
      >
        <p className="min-h-[2.5em] font-heading text-[clamp(1.55rem,2.8vw,1.95rem)] leading-[1.2]">
          A palette is only finished once it is legible.
        </p>
        <p className="mt-4 max-w-[46ch] text-[14px] leading-7 opacity-90">
          This block is rendering the actual pair below in your browser, at the real ratio. Adjust either colour and the
          number moves with it.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#151310]/12 px-5 py-4">
        <span className="flex items-center gap-2">
          <span className="block h-4 w-4 rounded-[2px] ring-1 ring-inset ring-black/15" style={{ backgroundColor: pair.foreground }} />
          <span className="font-highlight text-[12px] uppercase tracking-[0.12em] text-[#4a453d]">{pair.foreground}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="block h-4 w-4 rounded-[2px] ring-1 ring-inset ring-black/15" style={{ backgroundColor: pair.background }} />
          <span className="font-highlight text-[12px] uppercase tracking-[0.12em] text-[#4a453d]">{pair.background}</span>
        </span>
        <span className="font-highlight text-[12px] uppercase tracking-[0.12em] text-[#5d6a4a]">
          WCAG {verdict}
        </span>

        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={copyPair}
            className="font-highlight text-[11px] uppercase tracking-[0.18em] text-[#151310] underline decoration-[#151310]/25 underline-offset-4 transition hover:text-[#5d6a4a]"
          >
            {copied ? "Copied" : "Copy pair"}
          </button>
          <button
            type="button"
            onClick={() => setActive((current) => (current + 1) % PAIRS.length)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#151310]/20 px-3.5 py-1.5 font-highlight text-[11px] uppercase tracking-[0.18em] text-[#151310] transition hover:border-[#151310]/50"
          >
            Next pair
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <figcaption className="border-t border-[#151310]/12 px-5 py-4">
        <span className="block font-heading text-[15px] text-[#151310]">{pair.name}</span>
        <span className="mt-1 block text-[13px] leading-6 text-[#4a453d]">{pair.note}</span>
        <span className="mt-3 flex flex-wrap gap-1.5">
          {PAIRS.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Preview ${item.name}`}
              aria-pressed={index === active}
              className={`h-2.5 w-6 rounded-[2px] transition-opacity ${
                index === active ? "opacity-100 ring-1 ring-[#151310]/40 ring-offset-1" : "opacity-45 hover:opacity-80"
              }`}
              style={{ background: `linear-gradient(90deg, ${item.foreground} 50%, ${item.background} 50%)` }}
            />
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
