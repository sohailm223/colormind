"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  GripVertical,
  Link as LinkIcon,
  Lock,
  RefreshCw,
  Redo2,
  Shuffle,
  Unlock,
  Undo2,
  WandSparkles,
} from "lucide-react";

import { bestTextColour, cleanHex, contrastRatio } from "@/lib/colorLens";
import { STARTER_PALETTE, paletteQueryString } from "@/lib/paletteParams";
import { trackEvent } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import { rememberToolHistory } from "@/lib/toolActivity";
import { useUndoStack } from "@/components/tools/ToolWorkspacePrimitives";

const HUES = [250, 268, 22, 158, 196, 332, 48, 104, 286, 12, 214, 74];
const EXPORTS = ["CSS", "Tailwind", "SCSS"];

/* Literal class names so Tailwind emits them for the shared-palette strip. */
const SHARE_COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
  7: "sm:grid-cols-7",
  8: "sm:grid-cols-8",
};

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
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[15px] font-semibold ${pass ? "bg-primary/10 text-primary" : "bg-amber-100 text-amber-800"}`}>
      {label}
      <span className="font-semibold opacity-75">{ratio}:1</span>
    </span>
  );
}

export default function PaletteStudio({ initialColors = STARTER_PALETTE, shared = false }) {
  const { value: colors, commit: setColors, undo, redo, canUndo, canRedo } = useUndoStack(initialColors);
  const [locks, setLocks] = useState(() => initialColors.map(() => false));
  const [roles, setRoles] = useState(() => initialColors.map((_, index) => ["Background", "Surface", "Primary", "Accent", "Text"][index] || `Color ${index + 1}`));
  const [dragIndex, setDragIndex] = useState(null);
  const [exportMode, setExportMode] = useState("CSS");
  const [copied, setCopied] = useState("");
  /* A shared link opens the palette on its own; the studio is one click away. */
  const [sharedView, setSharedView] = useState(shared);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextUrl = `${window.location.pathname}?colors=${paletteQueryString(colors)}`;
    window.history.replaceState(null, "", nextUrl);
  }, [colors]);

  const exportValue = useMemo(() => formatExport(colors, exportMode), [colors, exportMode]);
  const contrastPairs = useMemo(() => colors.flatMap((color, index) => colors.slice(index + 1).map((other, offset) => ({ a: color, b: other, aIndex: index, bIndex: index + offset + 1 }))), [colors]);

  const reroll = useCallback(() => {
    setColors((prev) => prev.map((color, index) => (locks[index] ? color : randomColor(index))));
    trackEvent("palette_studio_reroll", {
      locked_count: locks.filter(Boolean).length,
    });
  }, [locks, setColors]);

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
  }, [reroll]);

  const copy = async (value, label) => {
    const message =
      label === "link"
        ? "Palette link copied"
        : label === "export"
          ? `${exportMode} copied`
          : label === "all"
            ? "All HEX values copied"
            : "Palette colour copied";
    const copyType =
      label === "link" ? "share_url" : label === "export" ? exportMode.toLowerCase() : label === "all" ? "all_hex" : "hex";

    await copyText(value, message, {
      tool_slug: "palette-studio",
      copy_type: copyType,
    });
    setCopied(label);
    setTimeout(() => setCopied(""), 1300);
  };

  const openStudio = () => {
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setSharedView(false);
    trackEvent("palette_studio_open_studio", { source: "shared_link" });
  };

  const updateColor = (index, value) => {
    const safe = cleanHex(value);
    if (!safe) return;
    setColors((prev) => prev.map((color, itemIndex) => (itemIndex === index ? safe : color)));
  };

  const reorder = (from, to) => {
    if (from === null || from === to) return;
    setColors((current) => { const next = [...current]; const [item] = next.splice(from, 1); next.splice(to, 0, item); return next; });
    setLocks((current) => { const next = [...current]; const [item] = next.splice(from, 1); next.splice(to, 0, item); return next; });
    setRoles((current) => { const next = [...current]; const [item] = next.splice(from, 1); next.splice(to, 0, item); return next; });
  };

  const applyHarmony = () => {
    const base = cleanHex(colors[0]) || "#657450";
    const r = parseInt(base.slice(1, 3), 16) / 255;
    const g = parseInt(base.slice(3, 5), 16) / 255;
    const b = parseInt(base.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b); const min = Math.min(r, g, b); const delta = max - min;
    let hue = 0;
    if (delta) { if (max === r) hue = 60 * (((g - b) / delta) % 6); else if (max === g) hue = 60 * ((b - r) / delta + 2); else hue = 60 * ((r - g) / delta + 4); }
    const light = (max + min) / 2;
    const sat = delta ? delta / (1 - Math.abs(2 * light - 1)) : 0;
    setColors(colors.map((_, index) => hslToHex(hue + index * (360 / colors.length), Math.max(42, sat * 100), [18, 32, 48, 68, 86][index % 5])));
  };

  const downloadTokens = () => {
    const tokens = Object.fromEntries(colors.map((color, index) => [roles[index] || `Color ${index + 1}`, { value: color, type: "color" }]));
    const blob = new Blob([JSON.stringify({ color: tokens }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "pixholm-figma-tokens.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const downloadPng = () => {
    if (typeof window === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = colors.length;
    const colWidth = canvas.width / count;

    colors.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(i * colWidth, 0, colWidth, canvas.height);

      const textColor = bestTextColour(color);
      ctx.fillStyle = textColor;
      ctx.font = "bold 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(color.toUpperCase(), i * colWidth + colWidth / 2, canvas.height - 70);

      ctx.font = "16px sans-serif";
      ctx.fillText(`Swatch ${i + 1}`, i * colWidth + colWidth / 2, canvas.height - 38);
    });

    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(0, 0, canvas.width, 54);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("PixHolm · Color Palette Generator", 30, 34);

    ctx.textAlign = "right";
    ctx.font = "16px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fillText("pixholm.com/color/color-palette-generator", canvas.width - 30, 34);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `pixholm-palette-${Date.now()}.png`;
      link.click();
      URL.revokeObjectURL(link.href);
      rememberToolHistory("color-palette", {
        label: "Exported palette PNG",
        colors,
        format: "png",
      });
      trackEvent("palette_download_png", { count: colors.length });
    }, "image/png");
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify({ colors }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "pixholm-palette.json";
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

  if (sharedView) {
    const allHex = colors.map((color) => color.toUpperCase()).join(", ");
    const columnClass = SHARE_COLUMNS[Math.min(colors.length, 8)] || "sm:grid-cols-5";

    return (
      <main className="flex min-h-[100svh] flex-col bg-[#f6f3ee] text-slate-950">
        <header className="border-b border-slate-200/80 px-4 py-4 sm:px-6">
          <div className="flex w-full flex-wrap items-center justify-between gap-4 px-2 sm:px-3 lg:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Shuffle className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h1 className="text-base text-slate-950">
                  Shared palette · {colors.length} colours
                </h1>
                <p className="mt-0.5 text-xs font-semibold text-slate-500">
                  Every swatch is filled to the screen edge. Tap one to copy its HEX.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copy(allHex, "all")}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-white transition hover:bg-primary/90"
              >
                {copied === "all" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied === "all" ? "Copied" : "Copy all HEX"}
              </button>
              <button
                type="button"
                onClick={downloadPng}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                PNG
              </button>
              <button
                type="button"
                onClick={downloadJson}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                JSON
              </button>
              <button
                type="button"
                onClick={openStudio}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:border-primary/40 hover:text-primary"
              >
                <Shuffle className="h-4 w-4" />
                Open in Studio
              </button>
            </div>
          </div>
        </header>

        {/* The palette is the page: full-height columns on desktop, stacked
            viewport-filling bands on phones. */}
        <div className={`grid flex-1 grid-cols-1 ${columnClass}`}>
          {colors.map((color, index) => {
            const text = bestTextColour(color);
            return (
              <button
                key={`${color}-shared-${index}`}
                type="button"
                onClick={() => copy(color.toUpperCase(), color)}
                title={`Copy ${color.toUpperCase()}`}
                aria-label={`Copy ${color.toUpperCase()}`}
                className="group relative flex min-h-[17svh] flex-col justify-between gap-4 overflow-hidden p-4 text-left transition sm:min-h-0 sm:p-5"
                style={{ background: color, color: text }}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-black/10 px-2.5 py-1 text-[15px] font-semibold uppercase tracking-[0.14em] backdrop-blur">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-black/10 opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    {copied === color ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </span>
                </span>

                <span className="flex flex-wrap items-end justify-between gap-2">
                  <span className="text-sm font-semibold uppercase tracking-[0.08em] sm:text-base">
                    {color.toUpperCase()}
                  </span>
                  <span className="text-[15px] font-semibold opacity-70">
                    {copied === color ? "Copied" : "Tap to copy"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#f6f3ee] text-slate-950">
      <h1 className="sr-only">Generate palettes people can actually use</h1>
      <section className="w-full px-5 pb-16 pt-5 sm:px-6 md:px-8 lg:px-10 2xl:px-12">
        <section className="overflow-hidden rounded-[2rem] bg-white/90">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 sm:p-5">
            <p className="text-xs font-semibold text-slate-500">
              Press Space to reroll unlocked swatches.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={undo} disabled={!canUndo} className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-700 disabled:opacity-35" aria-label="Undo palette change"><Undo2 className="h-4 w-4" /></button>
              <button type="button" onClick={redo} disabled={!canRedo} className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-700 disabled:opacity-35" aria-label="Redo palette change"><Redo2 className="h-4 w-4" /></button>
              <button type="button" onClick={applyHarmony} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary/10 px-5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"><WandSparkles className="h-4 w-4" />Harmony</button>
              <button onClick={reroll} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-primary">
                <RefreshCw className="h-4 w-4" />
                Reroll
              </button>
              <button onClick={() => copy(window.location.href, "link")} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary/10 px-5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white">
                <LinkIcon className="h-4 w-4" />
                {copied === "link" ? "Copied" : "Share URL"}
              </button>
            </div>
          </div>
          <div className="grid min-h-[470px] lg:grid-cols-5">
            {colors.map((color, index) => {
              const text = bestTextColour(color);
              return (
                <div key={`${color}-${index}`} draggable onDragStart={() => setDragIndex(index)} onDragOver={(event) => event.preventDefault()} onDrop={() => { reorder(dragIndex, index); setDragIndex(null); }} className="group relative min-h-[280px] p-5 transition duration-500 hover:flex-[1.25]" style={{ background: color, color: text }}>
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid h-10 w-8 cursor-grab place-items-center rounded-full bg-white/20 backdrop-blur" title="Drag to reorder"><GripVertical className="h-4 w-4" /></span>
                      <input
                        value={color.toUpperCase()}
                        onChange={(event) => updateColor(index, event.target.value)}
                        className="h-10 w-28 rounded-full bg-white/20 px-3 text-sm font-semibold uppercase outline-none backdrop-blur placeholder:text-current"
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
                      <input value={roles[index]} onChange={(event) => setRoles((current) => current.map((role, roleIndex) => roleIndex === index ? event.target.value : role))} className="mb-3 w-full rounded-full bg-white/20 px-3 py-2 text-xs font-semibold outline-none backdrop-blur" aria-label={`Semantic role for ${color}`} />
                      <button
                        onClick={() => copy(color.toUpperCase(), color)}
                        className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-2 text-xs font-semibold backdrop-blur transition hover:bg-white/30"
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
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${exportMode === mode ? "bg-slate-950 text-white" : "text-slate-500 hover:text-slate-950"}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
            <pre className="mt-5 max-h-72 overflow-auto rounded-[1.2rem] bg-slate-950 p-5 text-sm leading-7 text-slate-100 thin-scroll">{exportValue}</pre>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={() => copy(exportValue, "export")} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white">
                <Copy className="h-4 w-4" />
                {copied === "export" ? "Copied" : `Copy ${exportMode}`}
              </button>
              <button onClick={downloadPng} className="inline-flex h-11 items-center gap-2 rounded-full bg-slate-100 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
                <Download className="h-4 w-4" />
                Download PNG
              </button>
              <button onClick={downloadJson} className="inline-flex h-11 items-center gap-2 rounded-full bg-slate-100 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
                <Download className="h-4 w-4" />
                Download JSON
              </button>
              <button onClick={downloadTokens} className="inline-flex h-11 items-center gap-2 rounded-full bg-slate-100 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
                <Download className="h-4 w-4" />
                Figma tokens
              </button>
            </div>
          </div>

          <aside className="rounded-[1.6rem] bg-white/75 p-5">
            <h2 className="font-heading text-3xl">Contrast checks</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">Adjacent swatches are checked with real WCAG contrast ratios.</p>
            <div className="mt-5 space-y-3">
              {contrastPairs.map(({ a, b, aIndex, bIndex }) => (
                <div key={`${a}-${b}-${aIndex}`} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3">
                  <div className="flex items-center gap-2">
                    <span className="h-9 w-9 rounded-full ring-2 ring-white" style={{ background: a }} />
                    <span className="-ml-4 h-9 w-9 rounded-full ring-2 ring-white" style={{ background: b }} />
                    <span className="text-sm font-semibold text-slate-700">{roles[aIndex]} / {roles[bIndex]}</span>
                  </div>
                  <ContrastBadge a={a} b={b} />
                </div>
              ))}
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}
