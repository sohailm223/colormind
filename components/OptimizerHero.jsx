"use client";

import { useRef, useState } from "react";
import { ImageDown, Link2, Loader2 } from "lucide-react";

export default function OptimizerHero({
  onFilesSelected,
  quality = 0.82,
  onQualityChange,
  autoOptimizeOnUpload = true,
  onAutoOptimizeChange,
  onUrlImport,
  urlImporting = false,
}) {
  const fileInputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [dragActive, setDragActive] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const selectedQuality = Number.isFinite(quality) ? quality : 0.82;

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
    onFilesSelected(Array.from(event.dataTransfer?.files || []));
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

  return (
    <section
      className="relative min-h-[calc(100svh-4rem)] overflow-hidden bg-[#f6f3ee] px-4 py-5 text-slate-950 md:px-8 md:py-6"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="mx-auto w-full max-w-[1300px]">
        <div className="overflow-hidden rounded-[1.65rem] bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/90">
          <div
            className={`relative m-4 flex min-h-[360px] flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed px-6 py-8 text-center transition duration-300 sm:m-6 ${
              dragActive
                ? "scale-[1.01] border-primary bg-primary/10"
                : "border-primary/40 bg-[#FBF7F2] hover:border-primary hover:bg-white/35"
            }`}
          >
            <input
              ref={fileInputRef}
              id="optimizer-file-input"
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleFileSelect}
              className="hidden"
            />

            <label
              htmlFor="optimizer-file-input"
              className="flex cursor-pointer flex-col items-center"
            >
              <ImageDown className="h-20 w-20 text-primary" strokeWidth={1.45} />
              <span className="mt-7 text-3xl font-black tracking-[-0.02em] text-slate-950">
                Drop images here
              </span>
              <span className="mt-3 text-lg font-semibold text-slate-500">
                or click to browse, paste, or use an image URL
              </span>
              <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/78 px-5 py-3 text-sm font-semibold text-slate-600 ring-1 ring-slate-200/80">
                JPG, PNG, WebP and AVIF - max 10 MB each
              </span>
            </label>

            <form
              onSubmit={handleUrlSubmit}
              className="mt-7 grid w-full max-w-2xl gap-3 rounded-[1.1rem] bg-white/86 p-3 sm:grid-cols-[1fr_auto]"
            >
              <label className="sr-only" htmlFor="optimizer-image-url">
                Paste direct image URL
              </label>
              <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border bg-white px-4">
                <Link2 className="h-5 w-5 shrink-0 text-primary" />
                <input
                  id="optimizer-image-url"
                  type="url"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="Paste direct image URL"
                  className="h-12 min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                disabled={!imageUrl.trim() || urlImporting}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-black text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {urlImporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImageDown className="h-4 w-4" />
                )}
                Optimize URL
              </button>
            </form>

            <div className="mt-4 grid w-full max-w-2xl gap-4 rounded-[1.1rem] border border-slate-200/90 bg-white/92 p-4 text-left shadow-sm sm:grid-cols-[minmax(0,1fr)_minmax(15rem,0.8fr)] sm:items-center">
              <div className="min-w-0">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <label htmlFor="optimizer-hero-quality" className="text-base font-bold text-slate-950">
                    Compression quality
                  </label>
                  <output htmlFor="optimizer-hero-quality" className="text-base font-bold tabular-nums text-primary">
                    {Math.round(selectedQuality * 100)}%
                  </output>
                </div>
                <input
                  id="optimizer-hero-quality"
                  type="range"
                  min="0.5"
                  max="0.95"
                  step="0.01"
                  value={selectedQuality}
                  onChange={(event) => onQualityChange?.(Number(event.target.value))}
                  aria-valuetext={`${Math.round(selectedQuality * 100)} percent`}
                  className="w-full accent-primary"
                />
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quality presets">
                  {[
                    { label: "Aggressive", value: 0.75 },
                    { label: "Balanced", value: 0.82 },
                    { label: "High", value: 0.9 },
                  ].map((preset) => {
                    const isSelected = Math.abs(selectedQuality - preset.value) < 0.005;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onQualityChange?.(preset.value)}
                        className={`rounded-full border px-3 py-2 text-sm font-semibold transition ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/40 hover:bg-white"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-200 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <input
                  id="optimizer-auto-optimize"
                  type="checkbox"
                  checked={autoOptimizeOnUpload}
                  onChange={(event) => onAutoOptimizeChange?.(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-primary"
                />
                <div className="grid gap-1">
                  <label htmlFor="optimizer-auto-optimize" className="text-base font-bold text-slate-950">
                    Auto-optimize on upload
                  </label>
                  <p className="text-sm leading-relaxed text-slate-500">
                    Start compressing as soon as images are added.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
