"use client";

import { useRef, useState } from "react";
import { ImageDown, Link2, Loader2 } from "lucide-react";
import { ToolSegmentedControl, ToolSettingRow } from "@/components/tools/ToolWorkspacePrimitives";

const QUALITY_PRESETS = [
  { label: "Aggressive", value: 0.75 },
  { label: "Balanced", value: 0.82 },
  { label: "High", value: 0.9 },
];

const OUTPUT_FORMATS = [["Auto", "same"], ["JPG", "jpg"], ["PNG", "png"], ["WebP", "webp"], ["AVIF", "avif"]];

export default function OptimizerHero({ onFilesSelected, quality = 0.82, onQualityChange, outputFormat = "same", onOutputFormatChange, autoOptimizeOnUpload = true, onAutoOptimizeChange, onUrlImport, urlImporting = false }) {
  const fileInputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [dragActive, setDragActive] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const selectedQuality = Number.isFinite(quality) ? quality : 0.82;

  const handleDragEnter = (event) => { event.preventDefault(); event.stopPropagation(); dragDepthRef.current += 1; setDragActive(true); };
  const handleDragOver = (event) => { event.preventDefault(); event.stopPropagation(); };
  const handleDragLeave = (event) => { event.preventDefault(); event.stopPropagation(); dragDepthRef.current = Math.max(0, dragDepthRef.current - 1); if (dragDepthRef.current === 0) setDragActive(false); };
  const handleDrop = (event) => { event.preventDefault(); event.stopPropagation(); dragDepthRef.current = 0; setDragActive(false); onFilesSelected(Array.from(event.dataTransfer?.files || [])); };
  const handleFileSelect = (event) => { onFilesSelected(Array.from(event.target.files || [])); event.target.value = ""; };
  const handleUrlSubmit = async (event) => { event.preventDefault(); const value = imageUrl.trim(); if (!value || urlImporting) return; const imported = await onUrlImport?.(value); if (imported) setImageUrl(""); };

  return (
    <section className="relative min-h-[calc(100svh-4rem)] overflow-hidden bg-[#f3f0e8] px-4 py-8 text-slate-950 md:px-8 md:py-12" onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop}>
      <div className="mx-auto w-full max-w-[1180px]">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.18fr)_minmax(22rem,0.82fr)] lg:items-start">
          <div>
            <div className={`relative flex min-h-[360px] flex-col items-center justify-center rounded-[1.65rem] border border-dashed px-6 py-10 text-center transition duration-300 ${dragActive ? "scale-[1.01] border-primary bg-primary/10" : "border-slate-950/65 bg-white/50 hover:border-primary hover:bg-white/75"}`}>
              <input ref={fileInputRef} id="optimizer-file-input" type="file" multiple accept=".jpg,.jpeg,.png,.webp,.avif" onChange={handleFileSelect} className="hidden" />
              <label htmlFor="optimizer-file-input" className="flex cursor-pointer flex-col items-center">
                <span className="grid h-16 w-16 place-items-center rounded-[1.15rem] border border-slate-950 bg-primary text-white shadow-[4px_5px_0_#111]"><ImageDown className="h-7 w-7" strokeWidth={1.8} /></span>
                <span className="mt-6 text-3xl font-semibold tracking-[-0.035em] text-slate-950">Drop images here</span>
                <span className="mt-2 text-sm text-slate-600">or <span className="font-semibold underline underline-offset-4">browse files</span> · paste with <kbd className="rounded border border-slate-300 bg-white/70 px-1.5 py-0.5 text-xs">Ctrl/⌘ V</kbd></span>
                <span className="mt-5 inline-flex items-center rounded-full bg-[#ece9e1] px-4 py-2 text-xs text-slate-500">JPG, PNG, WebP, AVIF · up to 10 MB each</span>
              </label>
            </div>

            <form onSubmit={handleUrlSubmit} className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
              <label className="sr-only" htmlFor="optimizer-image-url">Paste direct image URL</label>
              <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-950 bg-white/75 px-4"><Link2 className="h-4 w-4 shrink-0 text-primary" /><input id="optimizer-image-url" type="url" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="Paste a direct image URL" className="h-12 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400" /></div>
              <button type="submit" disabled={!imageUrl.trim() || urlImporting} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-[#dedbd3] disabled:text-slate-400">{urlImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageDown className="h-4 w-4" />} Optimize URL</button>
            </form>
          </div>

          <aside className="rounded-[1.65rem] border border-slate-950 bg-white p-5 text-left shadow-[6px_7px_0_#181818] sm:p-6">
            <div className="flex items-end justify-between gap-4"><label htmlFor="optimizer-hero-quality" className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Compression quality</label><output htmlFor="optimizer-hero-quality" className="text-4xl font-semibold leading-none tabular-nums text-slate-950">{Math.round(selectedQuality * 100)}<span className="text-lg text-slate-500">%</span></output></div>
            <input id="optimizer-hero-quality" type="range" min="0.5" max="0.95" step="0.01" value={selectedQuality} onChange={(event) => onQualityChange?.(Number(event.target.value))} aria-valuetext={`${Math.round(selectedQuality * 100)} percent`} className="mt-3 h-2 w-full cursor-pointer accent-primary" />
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Quality presets">
              {QUALITY_PRESETS.map((preset) => { const selected = Math.abs(selectedQuality - preset.value) < 0.005; return <button key={preset.label} type="button" aria-pressed={selected} onClick={() => onQualityChange?.(preset.value)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${selected ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/40 hover:bg-white"}`}>{preset.label}</button>; })}
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="mb-3 flex items-center justify-between gap-3"><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Output format</p><span className="text-[10px] text-slate-400">Auto chooses the best format</span></div>
              <ToolSegmentedControl label="Output format" value={outputFormat} options={OUTPUT_FORMATS.map(([label, value]) => ({ label, value }))} onChange={onOutputFormatChange} />
            </div>

            <ToolSettingRow className="mt-6" title="Auto-optimize" description="Compress the moment images are added." control={<label htmlFor="optimizer-auto-optimize" className="block cursor-pointer"><input id="optimizer-auto-optimize" type="checkbox" checked={autoOptimizeOnUpload} onChange={(event) => onAutoOptimizeChange?.(event.target.checked)} className="peer sr-only" /><span aria-hidden="true" className="relative block h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-primary after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-5" /></label>} />
          </aside>
        </div>
      </div>
    </section>
  );
}
