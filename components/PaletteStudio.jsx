"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Link as LinkIcon,
  Lock,
  RefreshCw,
  Shuffle,
  Unlock,
} from "lucide-react";

import { ToolHeroShell, ToolMockWindow } from "@/components/tools/ToolHeroShell";
import { bestTextColour, cleanHex, contrastRatio } from "@/lib/colorLens";
import { trackEvent } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import { rememberToolHistory } from "@/lib/toolActivity";

const STARTER_PALETTE = ["#4f46e5", "#7c3aed", "#f97316", "#fef3c7", "#111827"];
const HUES = [250, 268, 22, 158, 196, 332, 48, 104, 286, 12, 214, 74];
const EXPORTS = ["CSS", "Tailwind", "SCSS"];

const randomColor = (index = 0) => {
  const hue = HUES[Math.floor(Math.random() * HUES.length)];
  const sat = 52 + Math.floor(Math.random() * 32);
  const light = [18, 34, 52, 72, 90][index % 5] + Math.floor(Math.random() * 10) - 5;
  return hslToHex(hue + Math.floor(Math.random() * 26) - 13, sat, Math.max(10, Math.min(94, light)));
};

function hslToHex(h, s, l) {
  const safeHue = ((h % 360) + 360) % 360;
  const safeS = s / 100;
  const safeL = l / 100;
  const c = (1 - Math.abs(2 * safeL - 1)) * safeS;
  const x = c * (1 - Math.abs(((safeHue / 60) % 2) - 1));
  const m = safeL - c / 2;
  const [r, g, b] =
    safeHue < 60 ? [c, x, 0] :
    safeHue < 120 ? [x, c, 0] :
    safeHue < 180 ? [0, c, x] :
    safeHue < 240 ? [0, x, c] :
    safeHue < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, g, b].map((value) => Math.round((value + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}

const parseColorsFromUrl = () => {
  if (typeof window === "undefined") return STARTER_PALETTE;
  const params = new URLSearchParams(window.location.search);
  const value = params.get("colors");
  if (!value) return STARTER_PALETTE;
  const colors = value
    .split(",")
    .map((item) => cleanHex(item))
    .filter(Boolean)
    .slice(0, 8);
  return colors.length >= 2 ? colors : STARTER_PALETTE;
};

const formatExport = (colors, mode) => {
  if (mode === "Tailwind") {
    return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n${colors.map((color, index) => `        palette${index + 1}: "${color}",`).join("\n")}\n      }\n    }\n  }\n};`;
  }
  if (mode === "SCSS") {
    return colors.map((color, index) => `$palette-${index + 1}: ${color};`).join("\n");
  }
  return `:root {\n${colors.map((color, index) => `  --palette-${index + 1}: ${color};`).join("\n")}\n}`;
};

function ContrastBadge({ a, b }) {
  const ratio = contrastRatio(a, b);
  const label = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "Large" : "Fail";
  const pass = ratio >= 4.5;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black ${pass ? "bg-primary/10 text-primary" : "bg-amber-100 text-amber-800"}`}>
      {label}
      <span className="font-semibold opacity-75">{ratio}:1</span>
    </span>
  );
}

export default function PaletteStudio() {
  const [colors, setColors] = useState(STARTER_PALETTE);
  const [locks, setLocks] = useState(() => STARTER_PALETTE.map(() => false));
  const [exportMode, setExportMode] = useState("CSS");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const initialColors = parseColorsFromUrl();
    setColors(initialColors);
    setLocks(initialColors.map(() => false));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const query = colors.map((color) => color.replace("#", "").toUpperCase()).join(",");
    const nextUrl = `${window.location.pathname}?colors=${query}`;
    window.history.replaceState(null, "", nextUrl);
  }, [colors]);

  const exportValue = useMemo(() => formatExport(colors, exportMode), [colors, exportMode]);

  const reroll = () => {
    setColors((prev) => prev.map((color, index) => (locks[index] ? color : randomColor(index))));
    trackEvent("palette_studio_reroll", {
      locked_count: locks.filter(Boolean).length,
    });
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName);
      if (event.code === "Space" && !isTyping) {
        event.preventDefault();
        reroll();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const copy = async (value, label) => {
    await copyText(value, label === "link" ? "Palette link copied" : label === "export" ? `${exportMode} copied` : "Palette colour copied", {
      tool_slug: "palette-studio",
      copy_type: label === "link" ? "share_url" : label === "export" ? exportMode.toLowerCase() : "hex",
    });
    setCopied(label);
    setTimeout(() => setCopied(""), 1300);
  };

  const updateColor = (index, value) => {
    const safe = cleanHex(value);
    if (!safe) return;
    setColors((prev) => prev.map((color, itemIndex) => (itemIndex === index ? safe : color)));
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify({ colors }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "colormind-palette.json";
    link.click();
    URL.revokeObjectURL(link.href);
    rememberToolHistory("palette-studio", {
      label: "Exported palette",
      colors,
      format: "json",
    });
    trackEvent("palette_studio_download", {
      format: "json",
    });
  };

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-slate-950">
      <ToolHeroShell
        eyebrow="Palette Studio"
        title="Generate palettes people can actually use."
        description="Lock colours, reroll the rest with spacebar, check WCAG contrast, and export production-ready CSS variables, Tailwind config, or SCSS."
        icon={Shuffle}
        badges={[
          [Lock, "Lock swatches"],
          [RefreshCw, "Reroll unlocked"],
          [Download, "Export JSON"],
        ]}
        stats={[
          ["Swatches", colors.length],
          ["Exports", "3"],
          ["Contrast", "WCAG"],
        ]}
      >
        <ToolMockWindow icon={Shuffle} title="Palette Studio" status="Ready to export">
          <div className="p-6">
            <div className="flex flex-wrap gap-2">
              <button onClick={reroll} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-slate-950 px-4 text-sm font-black text-white transition hover:bg-primary">
                <RefreshCw className="h-4 w-4" />
                Reroll
              </button>
              <button onClick={() => copy(window.location.href, "link")} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary/10 px-4 text-sm font-black text-primary transition hover:bg-primary hover:text-white">
                <LinkIcon className="h-4 w-4" />
                {copied === "link" ? "Copied" : "Share URL"}
              </button>
            </div>
            <p className="mt-3 text-center text-xs font-semibold text-slate-500">Shortcut: press Space to reroll unlocked swatches.</p>
          </div>
        </ToolMockWindow>
      </ToolHeroShell>

      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-8 lg:px-12">
        <section className="overflow-hidden rounded-[2rem] bg-white/90">
          <div className="grid min-h-[470px] lg:grid-cols-5">
            {colors.map((color, index) => {
              const text = bestTextColour(color);
              return (
                <div key={`${color}-${index}`} className="group relative min-h-[280px] p-5 transition duration-500 hover:flex-[1.25]" style={{ background: color, color: text }}>
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between gap-3">
                      <input
                        value={color.toUpperCase()}
                        onChange={(event) => updateColor(index, event.target.value)}
                        className="h-10 w-28 rounded-full bg-white/20 px-3 text-sm font-black uppercase outline-none backdrop-blur placeholder:text-current"
                        maxLength={7}
                        spellCheck={false}
                        autoComplete="off"
                        aria-label={`Palette colour ${index + 1}`}
                      />
                      <button
                        onClick={() => setLocks((prev) => prev.map((locked, itemIndex) => (itemIndex === index ? !locked : locked)))}
                        className="grid h-10 w-10 place-items-center rounded-full bg-white/20 backdrop-blur transition hover:scale-105"
                        aria-label={locks[index] ? "Unlock swatch" : "Lock swatch"}
                      >
                        {locks[index] ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                      </button>
                    </div>

                    <div>
                      <button
                        onClick={() => copy(color.toUpperCase(), color)}
                        className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-2 text-xs font-black backdrop-blur transition hover:bg-white/30"
                      >
                        {copied === color ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {copied === color ? "Copied" : "Copy HEX"}
                      </button>
                      <p className="mt-5 font-heading text-3xl leading-none">Swatch {index + 1}</p>
                      <p className="mt-2 text-sm font-semibold opacity-80">Best text: {text.toUpperCase()}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div className="rounded-[1.6rem] bg-white/75 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-3xl">Export palette</h2>
              <div className="flex rounded-full bg-slate-100 p-1">
                {EXPORTS.map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setExportMode(mode)}
                    className={`rounded-full px-4 py-2 text-xs font-black transition ${exportMode === mode ? "bg-slate-950 text-white" : "text-slate-500 hover:text-slate-950"}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
            <pre className="mt-5 max-h-72 overflow-auto rounded-[1.2rem] bg-slate-950 p-5 text-sm leading-7 text-slate-100 thin-scroll">{exportValue}</pre>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={() => copy(exportValue, "export")} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-black text-white">
                <Copy className="h-4 w-4" />
                {copied === "export" ? "Copied" : `Copy ${exportMode}`}
              </button>
              <button onClick={downloadJson} className="inline-flex h-11 items-center gap-2 rounded-full bg-slate-100 px-5 text-sm font-black text-slate-700 transition hover:bg-slate-200">
                <Download className="h-4 w-4" />
                Download JSON
              </button>
            </div>
          </div>

          <aside className="rounded-[1.6rem] bg-white/75 p-5">
            <h2 className="font-heading text-3xl">Contrast checks</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">Adjacent swatches are checked with real WCAG contrast ratios.</p>
            <div className="mt-5 space-y-3">
              {colors.slice(0, -1).map((color, index) => (
                <div key={`${color}-${colors[index + 1]}`} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3">
                  <div className="flex items-center gap-2">
                    <span className="h-9 w-9 rounded-full ring-2 ring-white" style={{ background: color }} />
                    <span className="-ml-4 h-9 w-9 rounded-full ring-2 ring-white" style={{ background: colors[index + 1] }} />
                    <span className="text-sm font-black text-slate-700">{index + 1} / {index + 2}</span>
                  </div>
                  <ContrastBadge a={color} b={colors[index + 1]} />
                </div>
              ))}
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}
