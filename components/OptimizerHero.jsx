"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Eye,
  FileImage,
  Link2,
  Loader2,
  Settings2,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";

/*
 * Image Optimizer entry screen, modelled on the supplied reference design:
 * a slim toolbar (brand left, actions right), then one centered window
 * card holding the dropzone, the image-URL row, and the everyday
 * settings (auto-optimize, quality preset, output format). Flat by
 * request — borders and rings only, no box-shadows anywhere.
 */

const QUALITY_PRESETS = [
  { label: "Aggressive", value: 0.75 },
  { label: "Balanced", value: 0.82 },
  { label: "High quality", value: 0.9 },
];

const FORMAT_OPTIONS = [
  { label: "Auto", value: "same" },
  { label: "JPG", value: "jpg" },
  { label: "PNG", value: "png" },
  { label: "WEBP", value: "webp" },
  { label: "AVIF", value: "avif" },
];

/* Interlocked-rings mark from the reference toolbar. */
function BrandMark() {
  return (
    <svg viewBox="0 0 34 24" className="h-7 w-10 shrink-0 text-primary" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="22" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" />
    </svg>
  );
}

export default function OptimizerHero({
  onFilesSelected,
  quality = 0.75,
  onQualityChange,
  autoOptimizeOnUpload = true,
  onAutoOptimizeChange,
  outputFormat = "same",
  onOutputFormatChange,
  onUrlImport,
  urlImporting = false,
  recentFiles = [],
  onClearRecentFiles,
}) {
  const fileInputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [dragActive, setDragActive] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [shared, setShared] = useState(false);

  const activePreset =
    QUALITY_PRESETS.reduce((best, preset) =>
      Math.abs(preset.value - quality) < Math.abs(best.value - quality) ? preset : best,
    QUALITY_PRESETS[1]);

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    setDragActive(true);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setDragActive(false);
    onFilesSelected(Array.from(event.dataTransfer.files || []));
  };

  const handleFileSelect = (event) => {
    onFilesSelected(Array.from(event.target.files || []));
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

  return (
    <section
      className="relative overflow-hidden bg-[#f6f3ee] px-4 pb-16 pt-6 text-slate-950 sm:px-6 md:pt-8"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="mx-auto w-full max-w-5xl">
        {/* ── toolbar ───────────────────────────────────────────────── */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark />
            <div className="min-w-0 border-l border-slate-900/10 pl-3">
              <h1 className="font-heading text-2xl leading-tight text-slate-950 sm:text-3xl">
                Image Optimizer
              </h1>
              <p className="truncate text-xs font-semibold text-slate-500 sm:text-sm">
                Free tool · JPG, PNG, WebP · Max 10 MB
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
              <Sparkles className="h-4 w-4" />
              Optimize Now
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
              <span className="font-heading text-lg text-slate-950">Image Optimizer</span>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/[0.07] px-4 py-2 text-xs font-bold text-slate-700 ring-1 ring-primary/15">
              <Eye className="h-4 w-4 text-primary" />
              Preview before download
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
                id="optimizer-file-input"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.avif"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label htmlFor="optimizer-file-input" className="flex cursor-pointer flex-col items-center">
                <Image
                  src="/optimizer-drop.png"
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
                  JPG, PNG, WebP and AVIF — max 10 MB each
                </span>
              </label>
            </div>

            {/* image URL row */}
            <form onSubmit={handleUrlSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <label className="flex h-14 min-w-0 flex-1 items-center gap-3 rounded-full bg-white px-5 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-primary/40">
                <Link2 className="h-5 w-5 shrink-0 text-slate-700" />
                <span className="sr-only">Paste direct image URL</span>
                <input
                  id="optimizer-image-url"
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
                Optimize URL
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* auto-optimize + quality row */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoOptimizeOnUpload}
                  aria-label="Optimize my images automatically"
                  onClick={() => onAutoOptimizeChange?.(!autoOptimizeOnUpload)}
                  className={`relative h-8 w-14 shrink-0 rounded-full transition ${autoOptimizeOnUpload ? "bg-primary" : "bg-slate-300"}`}
                >
                  <span
                    className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${autoOptimizeOnUpload ? "left-7" : "left-1"}`}
                  />
                </button>
                <span className="text-sm font-bold text-slate-800">Optimize my images automatically</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Settings2 className="h-4 w-4 text-slate-500" />
                  Quality control
                </span>
                <label className="relative inline-flex items-center">
                  <span className="sr-only">Quality preset</span>
                  <select
                    value={activePreset.value}
                    onChange={(event) => onQualityChange?.(Number(event.target.value))}
                    className="h-11 appearance-none rounded-full bg-white pl-5 pr-10 text-sm font-bold text-slate-800 outline-none ring-1 ring-slate-200 transition hover:ring-primary/40 focus:ring-2 focus:ring-primary/40"
                  >
                    {QUALITY_PRESETS.map((preset) => (
                      <option key={preset.label} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 h-4 w-4 text-slate-500" />
                </label>
              </div>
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
          Batch-optimize up to 20 images at once. Files are processed in your browser
          whenever possible and never stored.
        </p>

        {/* ── recent files (this session's optimized results) ─────── */}
        {recentFiles.length > 0 && (
          <section className="mt-12" aria-label="Recent files">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl text-slate-950">Recent files</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Optimized images from this session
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
                      // Blob URL of the optimized image itself.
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
                      {file.optimizedLabel ? (
                        <>
                          {"  →  "}
                          <span className="text-primary">{file.optimizedLabel}</span>
                        </>
                      ) : null}
                    </span>
                  </span>
                  <a
                    href={file.url}
                    download={file.downloadName || file.name}
                    aria-label={`Download optimized ${file.name}`}
                    title="Download optimized image"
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
