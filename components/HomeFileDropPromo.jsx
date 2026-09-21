"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock3, Copy, FileArchive, Link2, Send, ShieldCheck, Upload } from "lucide-react";
import { saveFileDropHandoff } from "@/lib/filedropHandoff";

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export default function HomeFileDropPromo() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [expiryDays, setExpiryDays] = useState(5);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handoffFiles = async (pickedFiles) => {
    const files = Array.from(pickedFiles || []);
    if (!files.length || saving) return;

    setError("");
    setSaving(true);
    try {
      await saveFileDropHandoff(files, expiryDays);
      router.push("/tools/filedrops?handoff=1");
    } catch (handoffError) {
      setError(handoffError?.message || "Could not prepare files for FileDrops.");
      setSaving(false);
    }
  };

  const sampleFile = {
    name: "client-assets.zip",
    size: 864 * 1024 * 1024,
  };

  return (
    <section className="relative overflow-hidden bg-[#fbfaf7] px-4 py-14 md:px-6 md:py-20">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(109,121,88,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(109,121,88,0.055) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          maskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 78%, transparent 100%)",
        }}
      />
      <div className="pointer-events-none absolute left-0 top-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#ead8c8]/35 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">FileDrops</p>
          <h2 className="mt-4 max-w-xl font-heading text-4xl leading-[0.96] text-slate-950 md:text-6xl">
            Share files without the inbox chase.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-8 text-slate-600">
            Start a private 5GB FileDrop from the homepage. Choose an expiry, attach files, and continue with your queue ready on the FileDrops page.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-sm font-bold text-slate-700">
            {[
              [ShieldCheck, "No signup"],
              [Clock3, "1-7 day expiry"],
              [CheckCircle2, "Download tracking"],
            ].map(([Icon, label]) => (
              <span key={label} className="inline-flex h-11 items-center gap-2 rounded-full bg-white/75 px-4 ring-1 ring-slate-200">
                <Icon className="h-4 w-4 text-primary" />
                {label}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-primary px-6 text-sm font-black text-white shadow-[0_16px_35px_rgba(108,121,88,0.2)] transition hover:-translate-y-0.5 hover:bg-slate-950"
          >
            Try FileDrops
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-[1.75rem] bg-slate-950 p-3 text-white shadow-[0_30px_90px_rgba(15,23,42,0.18)]">
          <div className="rounded-[1.3rem] border border-white/10 bg-[linear-gradient(145deg,#07111f,#0f1d2e)] p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-black">
                <Upload className="h-4 w-4 text-[#b8e07d]" />
                FileDrops
              </span>
              <span className="rounded-full bg-[#b8e07d]/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#b8e07d]">
                Secure handoff
              </span>
            </div>

            <div
              className={`relative min-h-[150px] rounded-2xl border border-dashed p-5 text-center transition ${
                dragging ? "border-[#b8e07d] bg-[#b8e07d]/10" : "border-white/20 bg-white/5"
              }`}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                handoffFiles(event.dataTransfer?.files);
              }}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
            >
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(event) => {
                  handoffFiles(event.target.files);
                  event.target.value = "";
                }}
              />
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-primary">
                <Upload className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-heading text-2xl">Drop files here</h3>
              <p className="mt-2 text-sm text-white/58">or click to attach and continue</p>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/38">
                Max 5GB per drop
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/40">Expiry</p>
                <div className="grid grid-cols-3 overflow-hidden rounded-xl bg-white/8 ring-1 ring-white/10">
                  {[1, 5, 7].map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setExpiryDays(day)}
                      className={`h-11 text-xs font-black transition ${
                        expiryDays === day ? "bg-[#b8e07d] text-slate-950" : "text-white/70 hover:bg-white/10"
                      }`}
                    >
                      {day}d
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/40">Preview queue</p>
                <div className="flex h-11 items-center gap-2 rounded-xl bg-white/8 px-3 text-xs ring-1 ring-white/10">
                  <FileArchive className="h-4 w-4 text-[#b8e07d]" />
                  <span className="min-w-0 flex-1 truncate">{sampleFile.name}</span>
                  <span className="text-white/45">{formatBytes(sampleFile.size)}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-white/8 p-3 ring-1 ring-white/10">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#b8e07d]">
                <Link2 className="h-4 w-4" />
                Link ready after upload
              </div>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <div className="truncate rounded-xl bg-slate-950/70 px-3 py-3 text-xs text-white/48">
                  filedrops.colormind.space/d/...
                </div>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-black text-slate-950 transition hover:bg-[#b8e07d] disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Send className="h-4 w-4 animate-pulse" />
                      Preparing
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Attach
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && <p className="mt-3 rounded-xl bg-red-500/12 px-3 py-2 text-xs font-bold text-red-100">{error}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
