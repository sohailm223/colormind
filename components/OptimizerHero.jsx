"use client";

import React, { useRef } from "react";
import {
  FileImage,
  ImageDown,
  Link2,
  Loader2,
  Lock,
  Settings2,
  Sparkles,
  Upload,
} from "lucide-react";
import PageTitleHeader, { PAGE_TITLE_DESCRIPTION_CLASS } from "@/components/PageTitleHeader";


const badges = [
  [Sparkles, "Batch upload"],
  [Settings2, "Quality control"],
  [Lock, "Private by default"],
];

/* Real limits of the shipped optimizer: a 10 MB per-file cap enforced before
   the file is read, four output formats, and encoding that happens in memory. */
const stats = [
  ["Max file size", "10 MB"],
  ["Output formats", "4"],
  ["Files stay private", "Locked"],
];

export default function OptimizerHero({
  onFilesSelected,
  quality = 0.75,
  onQualityChange,
  autoOptimizeOnUpload = true,
  onAutoOptimizeChange,
  onUrlImport,
  urlImporting = false,
}) {
  const fileInputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [dragActive, setDragActive] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState("");
  const qualityPercent = Math.round(quality * 100);
  const qualityTrack = `${Math.max(0, Math.min(100, ((quality - 0.5) / 0.45) * 100))}%`;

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

  return (
    <section
      className="relative bg-[#f6f3ee] min-h-screen overflow-hidden px-5 py-10 text-slate-950 md:px-10 lg:px-14 xl:px-16 md:pl-[100px]"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] container flex-col justify-center gap-10 lg:flex-row lg:items-center lg:justify-between">
        {/* Phones: heading, then the dropzone, then the supporting detail. The
            copy column opens up below lg so the order can change; at lg the
            children fall back into the two columns. */}
        <div className="contents max-w-3xl lg:block lg:w-[44%]">
          <div className="order-1 min-w-0">
            <PageTitleHeader
              eyebrow="Free browser-first optimizer"
              mainTitle=" Free image compressor online."
              title=" Compress JPG, PNG & WebP images {{online for free.}}"
            />
          </div>

          <div className="order-3 min-w-0">
          <p className={PAGE_TITLE_DESCRIPTION_CLASS}>
            Reduce image file sizes without noticeable quality loss. Upload JPG, PNG, JPEG, or WebP
            files, choose your quality, and download optimized images in seconds.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {badges.map(([Icon, label]) => (
              <span
                key={label}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/76 px-4 text-sm font-black text-slate-700 ring-1 ring-slate-200/80"
              >
                <Icon className="h-4 w-4 text-primary" />
                {label}
              </span>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-6 border-t border-primary/20 pt-7 sm:flex-row">
            {stats.map(([label, value], index) => (
              <div
                key={label}
                className={`min-w-[150px] ${index > 0 ? "sm:border-l sm:border-primary/20 sm:pl-9" : ""}`}
              >
                <p className="text-base font-semibold text-slate-600">
                  {label}
                </p>
                <p className="mt-4 text-4xl font-semibold text-slate-950">
                  {value === "Locked" ? (
                    <Lock className="h-10 w-10 text-slate-950" />
                  ) : (
                    value
                  )}
                </p>
              </div>
            ))}
          </div>
          </div>
        </div>

        <div className="order-2 relative lg:w-[54%]">
          <div className="overflow-hidden rounded-[1.65rem] ring-1 bg-[#FCF9F7] ring-slate-200/90 backdrop-blur">
            <div className="flex h-16 items-center justify-between  px-6">
              <div className="flex items-center gap-4">
                <FileImage className="h-7 w-7 text-primary" />
                <span className="text-lg font-black text-slate-950">
                  Image Optimizer
                </span>
              </div>
              <div className="flex items-center gap-5">
                <span className="hidden items-center gap-3 sm:flex">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </span>
                <span className="rounded-full bg-emerald-50 px-5 py-2 text-sm font-black text-primary ring-1 ring-emerald-100">
                  Preview before download
                </span>
              </div>
            </div>

            <div
              className={`relative m-6 mt-1 flex min-h-[360px] flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed px-6 py-8 text-center transition duration-300 ${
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
                <ImageDown
                  className="h-20 w-20 text-primary"
                  strokeWidth={1.45}
                />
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
                <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-[#fff] border px-4">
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
            </div>

          </div>
        </div>
      </div>
      <style jsx global>{`
        .optimizer-hero-quality::-webkit-slider-thumb {
          appearance: none;
          width: 28px;
          height: 28px;
          border-radius: 999px;
          background: #708060;
          border: 4px solid white;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
        }

        .optimizer-hero-quality::-moz-range-thumb {
          width: 28px;
          height: 28px;
          border-radius: 999px;
          background: #708060;
          border: 4px solid white;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
        }
      `}</style>
    </section>
  );
}
