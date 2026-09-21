"use client";

import { FileArchive, Upload } from "lucide-react";

export default function GlobalFileDropOverlay({
  active = false,
  uploading = false,
  progress = 0,
  title = "Drop files anywhere",
  subtitle = "Release to add files to this tool.",
  uploadTitle = "Uploading",
  uploadSubtitle = "Keep this tab open while your files are processed.",
}) {
  if (!active && !uploading) return null;

  if (uploading) {
    return (
      <div className="fixed inset-0 z-50 grid place-items-center bg-[#f6f3ee]/82 px-6 backdrop-blur-md">
        <div className="w-full max-w-md rounded-[2rem] bg-slate-950 p-7 text-white">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-lime-300">Processing</p>
              <h2 className="mt-2 font-heading text-3xl">{uploadTitle}</h2>
            </div>
            <FileArchive className="h-10 w-10 text-white/50" />
          </div>
          <div className="mt-6 text-5xl font-black">{Math.round(progress)}%</div>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-lime-300 to-amber-300 transition-[width] duration-500"
              style={{ width: `${Math.max(Math.min(progress, 100), 6)}%` }}
            />
          </div>
          <p className="mt-4 text-sm font-semibold text-white/70">{uploadSubtitle}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-primary/95 px-6 text-white">
      <div className="text-center">
        <div className="mx-auto grid h-28 w-28 place-items-center rounded-[2rem] bg-white/15 backdrop-blur">
          <Upload className="h-14 w-14" />
        </div>
        <h2 className="mt-7 text-4xl font-black tracking-tight md:text-5xl">{title}</h2>
        <p className="mt-3 text-base font-semibold text-white/85">{subtitle}</p>
      </div>
    </div>
  );
}
