"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

/* ------------------------------------------------------------------ *
 * TipTerminal.
 *
 * The pro-tips code display, printed as a terminal: a bar with traffic lights
 * and the file name, then a numbered gutter against an accent rule, lines that
 * type themselves in, and a caret that keeps blinking.
 *
 * Two tones. `dark` is the page's one important box — ink shaded with the
 * primary — and `light` is the paper terminal the index uses. No CSS borders
 * anywhere: the gutter rule is a painted span so it stays pinned while the
 * code scrolls.
 * ------------------------------------------------------------------ */

/* ink shaded with the primary, so the dark boxes are the same colour family
   as the accent rather than plain black */
export const DARK_BOX =
  "bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))]";

const TONES = {
  /* dark header, normal paper body — the note page's terminal */
  paper: {
    surface: "bg-transparent",
    bar: "bg-[#151310]",
    label: "text-white/55",
    code: "text-slate-800",
    gutter: "text-slate-500",
    rule: "bg-primary/45",
    caret: "bg-primary",
  },
  light: {
    surface: "bg-white",
    bar: "bg-[#151310]",
    label: "text-white/55",
    code: "text-slate-800",
    gutter: "text-slate-400",
    rule: "bg-primary/45",
    caret: "bg-primary",
  },
  dark: {
    surface: "bg-[#0d110d]",
    bar: "bg-[#171d16]",
    label: "text-[#dbe6cf]/70",
    code: "text-[#eef5e8]",
    gutter: "text-[#91a184]/55",
    rule: "bg-[#b6c5a4]",
    caret: "bg-[#b6c5a4]",
  },
};

export default function TipTerminal({
  code,
  label = "snippet",
  action = null,
  compact = false,
  maxHeight,
  tone = "light",
  className = "",
}) {
  const [expanded, setExpanded] = useState(false);
  const lines = String(code ?? "").split("\n");
  const pre = compact ? "text-[15px] leading-[1.65]" : "text-[15px] leading-[1.8]";
  const canExpand = !maxHeight && lines.length > (compact ? 10 : 18);
  const cap = expanded ? "none" : maxHeight || (compact ? "220px" : "440px");
  const skin = TONES[tone] || TONES.light;
  const language = String(label).split(".").pop()?.toUpperCase();

  return (
    <div className={`relative overflow-hidden rounded-2xl ${skin.surface} ${className}`}>
      <div className={`flex items-center gap-3 px-4 py-2.5 ${skin.bar}`}>
        <span className="inline-flex flex-none gap-1.5" aria-hidden="true">
          <i className="h-2 w-2 rounded-full bg-[#b6c5a4]" />
          <i className="h-2 w-2 rounded-full bg-white/25" />
          <i className="h-2 w-2 rounded-full bg-white/25" />
        </span>
        <span className={`min-w-0 truncate font-highlight text-[15px] uppercase tracking-[0.2em] ${skin.label}`}>
          {label}
        </span>
        {language && language !== String(label).toUpperCase() ? <span className={`rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold ${skin.label}`}>{language}</span> : null}
        {action ? <span className="ml-auto flex-none">{action}</span> : null}
      </div>

      <div className="relative">
        <pre
          className={`thin-scroll m-0 overflow-auto font-highlight ${pre} ${skin.code}`}
          style={{ maxHeight: cap }}
        >
          <code className="block whitespace-pre py-4">
            {lines.map((line, index) => (
              <span
                key={`${index}-${line}`}
                className="flex motion-safe:animate-type-in"
                style={{ animationDelay: `${Math.min(index, 22) * 60 + 80}ms` }}
              >
                <span
                  aria-hidden="true"
                  className={`w-[2.8rem] flex-none select-none pr-3 text-right ${skin.gutter}`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 whitespace-pre pr-6">{line || " "}</span>
              </span>
            ))}
            <span
              aria-hidden="true"
              className={`ml-[2.8rem] mt-1 inline-block h-[0.85rem] w-2 motion-safe:animate-caret ${skin.caret}`}
            />
          </code>
        </pre>

        {/* painted, not a border, so it stays pinned while the code scrolls */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-[2px] ${skin.rule}`}
        />
      </div>
      {canExpand ? <button type="button" onClick={() => setExpanded((value) => !value)} className={`flex min-h-10 w-full items-center justify-center gap-2 text-xs font-semibold transition ${tone === "dark" ? "bg-[#171d16] text-[#dbe6cf]/75 hover:text-white" : "bg-slate-50 text-slate-500 hover:text-primary"}`} aria-expanded={expanded}>{expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}{expanded ? "Collapse code" : `Show all ${lines.length} lines`}</button> : null}
    </div>
  );
}
