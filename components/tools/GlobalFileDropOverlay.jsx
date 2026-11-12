"use client";

import { FileArchive, Files, Upload } from "lucide-react";
import { ToolProgress } from "@/components/tools/ToolWorkspacePrimitives";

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
              <p className="text-[15px] font-semibold uppercase tracking-[0.22em] text-[#c8d7ba]">Processing</p>
              <h2 className="mt-2 font-heading text-3xl">{uploadTitle}</h2>
            </div>
            <FileArchive className="h-10 w-10 text-white/50" />
          </div>
          <ToolProgress className="mt-6 border-0 bg-white/[0.08] text-white ring-0 [&_span]:text-white [&_p]:text-white/65" value={progress} label={uploadTitle} detail={uploadSubtitle} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-4 top-1/2 z-50 -translate-y-1/2 sm:inset-x-6"
      role="status"
      aria-live="polite"
    >
      <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-[1.75rem] bg-[#20241c]/95 p-3 text-[#f6f3ee] shadow-[0_28px_90px_-24px_rgba(10,14,8,0.72)] ring-1 ring-white/15 backdrop-blur-xl">
        <span aria-hidden="true" className="absolute -right-16 -top-20 h-48 w-48 animate-pulse rounded-full bg-[#7d8b68]/35 blur-3xl motion-reduce:animate-none" />
        <div className="relative flex items-center gap-5 rounded-[1.25rem] border border-dashed border-[#aab493]/45 bg-white/[0.045] p-5 sm:gap-6 sm:p-7">
          <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#aab493] text-[#20241c] shadow-[0_0_0_8px_rgba(170,180,147,0.1)] sm:h-20 sm:w-20">
            <Upload className="h-7 w-7 animate-bounce motion-reduce:animate-none sm:h-8 sm:w-8" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-2 font-highlight text-[10px] uppercase tracking-[0.22em] text-[#aab493]">
              <Files className="h-3.5 w-3.5" aria-hidden="true" />
              Ready to receive
            </span>
            <h2 className="mt-2 font-heading text-[clamp(1.65rem,4vw,2.35rem)] font-normal leading-none tracking-[-0.03em]">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-white/60">{subtitle}</p>
          </div>
          <span aria-hidden="true" className="hidden font-highlight text-[10px] uppercase tracking-[0.16em] text-white/35 sm:block">Release</span>
        </div>
      </div>
    </div>
  );
}
