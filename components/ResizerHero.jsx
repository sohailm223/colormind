"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  FileImage,
  Link2,
  Loader2,
  Scaling,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";

/*
 * Image Resizer entry screen, modelled on the Image Optimizer hero:
 * a slim toolbar (brand left, actions right), then one centered window
 * card holding the dropzone, the image-URL row, the target size
 * (custom dimensions or any of the size presets) and the output
 * format. Adding a file swaps this screen for the canvas workspace.
 * Flat by design — borders and rings only, no box-shadows anywhere.
 */

const FORMAT_OPTIONS = [
  { label: "JPG", value: "jpg" },
  { label: "PNG", value: "png" },
  { label: "WEBP", value: "webp" },
  { label: "AVIF", value: "avif" },
];

/* Interlocked-rings mark, shared with the optimizer toolbar. */
function BrandMark() {
  return (
    <svg viewBox="0 0 34 24" className="h-7 w-10 shrink-0 text-primary" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="22" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" />
    </svg>
  );
}

export default function ResizerHero({
  onFilesSelected,
  dragActive = false,
  size = { width: 1080, height: 1080 },
  sizeInputs = { width: "1080", height: "1080" },
  onSizeInputChange,
  onApplySizeInputs,
  presets = [],
  onApplyPreset,
  outputFormat = "png",
  onOutputFormatChange,
  onUrlImport,
  urlImporting = false,
  recentFiles = [],
  onClearRecentFiles,
}) {
  const fileInputRef = useRef(null);
  const [imageUrl, setImageUrl] = useState("");
  const [shared, setShared] = useState(false);

  const sizeKey = (entry) => `${entry.width}x${entry.height}`;
  const activePreset = presets.find((preset) => sizeKey(preset) === sizeKey(size)) || null;

  const handleFileSelect = (event) => {
    onFilesSelected?.(Array.from(event.target.files || []));
    event.target.value = "";
  };

  const handleUrlSubmit = async (event) => {
    event.preventDefault();
    const value = imageUrl.trim();
    if (!value || urlImporting) return;
    const imported = await onUrlImport?.(value);
    if (imported) setImageUrl("");
  };

  const openPicker = () => fileInputRef.current?.click();

  const shareTool = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      window.setTimeout(() => setShared(false), 1600);
    } catch {
      /* clipboard unavailable (permissions) — the button simply does nothing */
    }
  };

  const toolbarButton =
    "inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-slate-800 ring-1 ring-slate-200 transition hover:ring-primary/40 sm:px-5";

  const dimensionInput =
    "h-11 w-24 rounded-full bg-white px-4 text-center text-sm font-bold text-slate-800 outline-none ring-1 ring-slate-200 transition hover:ring-primary/40 focus:ring-2 focus:ring-primary/40";

  return (
    <section className="relative px-4 pb-4 pt-6 text-slate-950 sm:px-6 md:pt-8">
      <div className="mx-auto w-full max-w-5xl">
        {/* ── toolbar ───────────────────────────────────────────────── */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark />
            <div className="min-w-0 border-l border-slate-900/10 pl-3">
              <h1 className="font-heading text-2xl leading-tight text-slate-950 sm:text-3xl">
                Image Resizer
              </h1>
              <p className="truncate text-xs font-semibold text-slate-500 sm:text-sm">
                Free tool · JPG, PNG, WebP, AVIF · {presets.length} size presets
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={shareTool} className={toolbarButton}>
              {shared ? <Check className="h-4 w-4 text-primary" /> : <Share2 className="h-4 w-4 text-primary" />}
              {shared ? "Link copied" : "Share"}
            </button>
            <button
              type="button"
              onClick={openPicker}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary/90"
            >
              <Scaling className="h-4 w-4" />
              Resize Images
            </button>
          </div>
        </header>

        {/* ── centered window card ──────────────────────────────────── */}
        <div className="mt-8 overflow-hidden rounded-[1.65rem] bg-white ring-1 ring-slate-200">
          <div className="flex h-16 items-center justify-between gap-3 border-b border-slate-100 px-5 sm:px-7">
            <div className="flex items-center gap-4">
              <span className="hidden items-center gap-2 sm:flex" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </span>
              <span className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden="true" />
              <span className="font-heading text-lg text-slate-950">Image Resizer</span>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/[0.07] px-4 py-2 text-xs font-bold text-slate-700 ring-1 ring-primary/15">
              <Scaling className="h-4 w-4 text-primary" />
              {size.width} × {size.height}px
            </span>
          </div>

          <div className="px-5 py-6 sm:px-7 sm:py-7">
            {/* dropzone */}
            <div
              className={`flex flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed px-6 py-9 text-center transition ${
                dragActive ? "border-primary bg-primary/[0.06]" : "border-slate-300 bg-[#fbfaf7] hover:border-primary/50"
              }`}
            >
              <input
                ref={fileInputRef}
                id="resizer-file-input"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.avif"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label htmlFor="resizer-file-input" className="flex cursor-pointer flex-col items-center">
                <Image
                  src="/resizer-drop.png"
                  alt=""
                  width={320}
                  height={200}
                  priority
                  className="h-36 w-auto sm:h-44"
                />
                <span className="mt-5 font-heading text-3xl leading-tight text-slate-950 sm:text-4xl">
                  Drop your <em className="italic text-primary">images</em> here
                </span>
                <span className="mt-2.5 text-sm font-semibold text-slate-500 sm:text-base">
                  or click to browse, paste, or use an image URL
                </span>
                <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                  <FileImage className="h-4 w-4 text-primary" />
                  Every image opens on its own canvas at {size.width} × {size.height}px
                </span>
              </label>
            </div>

            {/* image URL row */}
            <form onSubmit={handleUrlSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <label className="flex h-14 min-w-0 flex-1 items-center gap-3 rounded-full bg-white px-5 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-primary/40">
                <Link2 className="h-5 w-5 shrink-0 text-slate-700" />
                <span className="sr-only">Paste direct image URL</span>
                <input
                  id="resizer-image-url"
                  type="url"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="Paste direct image URL here..."
                  className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 outline-none placeholder:text-slate-400"
                />
              </label>
              <button
                type="submit"
                disabled={!imageUrl.trim() || urlImporting}
                className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {urlImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Resize URL
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* target size: custom dimensions + preset picker */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Scaling className="h-4 w-4 text-slate-500" />
                  Target size
                </span>
                <span className="inline-flex items-center gap-2">
                  <label className="sr-only" htmlFor="resizer-width">Width in pixels</label>
                  <input
                    id="resizer-width"
                    type="text"
                    inputMode="numeric"
                    value={sizeInputs.width}
                    onChange={(event) => onSizeInputChange?.("width", event.target.value)}
                    onBlur={() => onApplySizeInputs?.()}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    className={dimensionInput}
                  />
                  <span aria-hidden="true" className="text-sm font-bold text-slate-400">×</span>
                  <label className="sr-only" htmlFor="resizer-height">Height in pixels</label>
                  <input
                    id="resizer-height"
                    type="text"
                    inputMode="numeric"
                    value={sizeInputs.height}
                    onChange={(event) => onSizeInputChange?.("height", event.target.value)}
                    onBlur={() => onApplySizeInputs?.()}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    className={dimensionInput}
                  />
                  <span className="text-sm font-bold text-slate-400">px</span>
                </span>
              </div>
              <label className="relative inline-flex items-center">
                <span className="sr-only">Size preset</span>
                <select
                  value={activePreset ? sizeKey(activePreset) : "custom"}
                  onChange={(event) => {
                    const preset = presets.find((item) => sizeKey(item) === event.target.value);
                    if (preset) onApplyPreset?.(preset);
                  }}
                  className="h-11 max-w-[16rem] appearance-none truncate rounded-full bg-white pl-5 pr-10 text-sm font-bold text-slate-800 outline-none ring-1 ring-slate-200 transition hover:ring-primary/40 focus:ring-2 focus:ring-primary/40"
                >
                  {!activePreset && (
                    <option value="custom">
                      Custom · {size.width}×{size.height}
                    </option>
                  )}
                  {presets.map((preset) => (
                    <option key={`${preset.label}-${sizeKey(preset)}`} value={sizeKey(preset)}>
                      {preset.label} · {preset.width}×{preset.height}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 h-4 w-4 text-slate-500" />
              </label>
            </div>

            {/* output format chips */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5" role="group" aria-label="Output format">
              {FORMAT_OPTIONS.map((format) => {
                const selected = outputFormat === format.value;
                return (
                  <button
                    key={format.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onOutputFormatChange?.(format.value)}
                    className={`inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-bold transition ${
                      selected
                        ? "bg-primary text-white"
                        : "bg-white text-slate-800 ring-1 ring-slate-200 hover:ring-primary/40"
                    }`}
                  >
                    {selected ? <Check className="h-4 w-4" /> : <FileImage className="h-4 w-4 text-primary" />}
                    {format.label}
                  </button>
                );
              })}
              <span className="ml-1 hidden text-xs font-semibold text-slate-400 sm:block">
                Applies to every image you add
              </span>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-xl text-center text-xs font-semibold leading-5 text-slate-400">
          Resizing happens on a canvas in your browser — drag inside each canvas to
          reposition, then download one image or the whole batch as a ZIP.
        </p>

        {/* ── recent exports (this session's resized results) ─────── */}
        {recentFiles.length > 0 && (
          <section className="mt-12" aria-label="Recent exports">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl text-slate-950">Recent exports</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Resized images from this session
                </p>
              </div>
              <button
                type="button"
                onClick={onClearRecentFiles}
                className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
                Clear all
              </button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {recentFiles.map((file) => (
                <div
                  key={file.key}
                  className="flex items-center gap-3 rounded-[1.15rem] bg-white p-3 ring-1 ring-slate-200"
                >
                  <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f6f3ee] text-primary ring-1 ring-slate-100">
                    {file.url ? (
                      // Blob URL of the resized image itself.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={file.url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <FileImage className="h-5 w-5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-slate-950" title={file.name}>
                      {file.name}
                    </span>
                    <span className="mt-0.5 block font-highlight text-[11px] font-bold text-slate-500">
                      {file.sizeLabel}
                    </span>
                  </span>
                  <a
                    href={file.url}
                    download={file.downloadName || file.name}
                    aria-label={`Download resized ${file.name}`}
                    title="Download resized image"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-white transition hover:bg-primary/90"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
