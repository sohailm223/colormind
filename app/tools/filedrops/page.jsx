"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import {
  Upload,
  Link as LinkIcon,
  Shield,
  Send,
  Download,
  Trash2,
  Check,
  Clock3,
} from "lucide-react";

import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import InternalToolsLinks from "@/components/InternalToolsLinks";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 * 1024;

const FILEDROP_FEATURES = [
  ["Upload Batch", "Drop one file or a full folder of transfer assets.", Upload],
  ["Expiring Link", "Create a unique share URL that expires automatically.", Clock3],
  ["Secure Handoff", "Share temporary access without account setup.", Shield],
  ["Owner Cleanup", "Search and delete uploads from your dashboard.", Trash2],
];

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const v = bytes / Math.pow(1024, i);
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString(undefined, { year: "numeric", month: "short", day: "2-digit" });
}

function buildShareUrls(absoluteUrl) {
  const u = encodeURIComponent(absoluteUrl);
  const text = encodeURIComponent("Shared via FileDrops on ColorMind.space");
  return {
    whatsapp: `https://wa.me/?text=${text}%20${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${text}`,
    email: `mailto:?subject=${encodeURIComponent("FileDrops download")}&body=${encodeURIComponent(
      `Hi! Here's your download link: ${absoluteUrl}`
    )}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent("FileDrops on ColorMind.space")}&url=${u}`,
  };
}

export default function FileDropsToolPage() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progressByIndex, setProgressByIndex] = useState({});
  const [error, setError] = useState("");
  const [drop, setDrop] = useState(null);

  const [ownerReady, setOwnerReady] = useState(false);
  const [dashboard, setDashboard] = useState({
    search: "",
    activeUploads: 0,
    storageUsed: 0,
    expiredFiles: 0,
    recentUploads: [],
  });
  const hasStarted = uploading || files.length > 0 || Boolean(drop?.publicUrl);

  const shareUrls = useMemo(() => {
    if (!drop?.publicUrl) return null;
    return buildShareUrls(drop.publicUrl);
  }, [drop?.publicUrl]);

  const onPickFiles = (picked) => {
    const next = Array.from(picked || []).slice(0, 50);
    setError("");

    const normalized = next.map((f) => ({
      file: f,
      name: f.name,
      size: f.size,
      type: f.type || "application/octet-stream",
    }));

    const tooBig = normalized.find((x) => x.size > MAX_FILE_SIZE_BYTES);
    if (tooBig) {
      setError(`"${tooBig.name}" is larger than 5GB.`);
      setFiles([]);
      return;
    }

    setFiles(normalized);
    setProgressByIndex({});
    setDrop(null);
  };

  const removeAt = (i) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setProgressByIndex((prev) => {
      const copy = { ...prev };
      delete copy[i];
      return copy;
    });
  };

  const generateUpload = async () => {
    setError("");
    if (!files.length) {
      setError("Select at least one file to upload.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(({ file }) => formData.append("files", file, file.name));

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/filedrops/upload", true);

      xhr.upload.onprogress = (evt) => {
        if (!evt.lengthComputable) return;
        const pct = Math.round((evt.loaded / evt.total) * 100);
        setProgressByIndex(() => {
          const next = {};
          files.forEach((_, i) => (next[i] = { pct }));
          return next;
        });
      };

      const res = await new Promise((resolve, reject) => {
        xhr.onreadystatechange = () => {
          if (xhr.readyState !== 4) return;
          try {
            const json = JSON.parse(xhr.responseText || "{}");
            if (xhr.status >= 200 && xhr.status < 300) resolve(json);
            else reject(new Error(json?.error || `Upload failed (${xhr.status}).`));
          } catch (e) {
            reject(e);
          }
        };
        xhr.onerror = () => reject(new Error("Upload network error."));
        xhr.onabort = () => reject(new Error("Upload aborted."));
        xhr.send(formData);
      });

      setDrop(res);
      setOwnerReady(true);
    } catch (e) {
      setError(e?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const refreshDashboard = async () => {
    try {
      const res = await fetch("/api/filedrops/owner/stats", { method: "GET" });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not load dashboard.");
      setDashboard((prev) => ({ ...prev, ...json }));
    } catch {
      // keep silent in v1
    }
  };

  useEffect(() => {
    if (ownerReady) refreshDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerReady]);

  const copyLink = async () => {
    if (!drop?.publicUrl) return;
    await navigator.clipboard.writeText(drop.publicUrl);
  };

  const deleteDrop = async (token) => {
    try {
      const res = await fetch(`/api/filedrops/owner/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Delete failed.");
      await refreshDashboard();
    } catch (e) {
      setError(e?.message || "Delete failed.");
    }
  };

  const handleSearchChange = async (value) => {
    const term = value || "";
    setDashboard((prev) => ({ ...prev, search: term }));
    try {
      const res = await fetch(`/api/filedrops/owner/search?query=${encodeURIComponent(term)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Search failed.");
      setDashboard((prev) => ({ ...prev, recentUploads: json?.results || [] }));
    } catch {
      // ignore in v1
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6f3ee] pt-12 text-slate-950 md:pt-16">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,78,59,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(6,78,59,0.055) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 md:px-6 md:pb-16">
        <div
          className={`grid items-start gap-5 ${
            hasStarted ? "lg:grid-cols-[minmax(0,0.68fr)_minmax(320px,0.32fr)]" : "lg:grid-cols-[40%_60%]"
          }`}
        >
          {!hasStarted && (
            <div>
              <div className="py-2 md:pr-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
                  <Shield className="h-3.5 w-3.5" />
                  FileDrops Beta
                </div>
                <h1 className="mt-6 max-w-2xl text-5xl font-medium leading-[0.92] text-slate-950 md:text-7xl">
                  Secure file sharing without the messy handoff.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
                  Upload files and instantly generate a unique expiring download link. This beta is best for temporary handoffs and testing workflows.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {["Beta upload flow", "Expires in 5 days", "Owner cleanup", "Share instantly"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="min-w-0 space-y-5">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.07)] sm:p-5 md:p-6">
              <div
                className={`group relative flex flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed border-primary/20 bg-[#fbfaf7] p-5 text-center transition hover:border-primary/40 hover:bg-primary/5 sm:p-6 ${
                  hasStarted ? "min-h-[190px] sm:min-h-[220px]" : "min-h-[300px] sm:min-h-[360px]"
                }`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const picked = e.dataTransfer?.files;
                  onPickFiles(picked);
                }}
              >
                <div className={`relative flex items-center justify-center ${hasStarted ? "mb-4 h-20 w-32" : "mb-6 h-32 w-44"}`}>
                  <span className={`absolute rounded-3xl border border-primary/15 bg-primary/5 ${hasStarted ? "h-14 w-24" : "h-24 w-36"}`} />
                  <span className="absolute left-2 top-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                    <Shield className="h-5 w-5" />
                  </span>
                  <span className={`relative flex rotate-3 items-center justify-center rounded-3xl border-white bg-emerald-50 text-primary shadow-sm ${hasStarted ? "h-16 w-20 border-[5px]" : "h-24 w-28 border-[7px]"}`}>
                    <Upload className={hasStarted ? "h-8 w-8" : "h-12 w-12"} />
                  </span>
                  <span className={`absolute bottom-2 right-2 flex items-center justify-center rounded-2xl bg-primary text-white shadow-sm ${hasStarted ? "h-9 w-9" : "h-12 w-12"}`}>
                    <LinkIcon className={hasStarted ? "h-4 w-4" : "h-5 w-5"} />
                  </span>
                </div>
                <h3 className={`${hasStarted ? "text-xl" : "text-2xl"} font-medium text-slate-950`}>Drop files to create a link</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Upload files, generate an expiring URL, and share it instantly.
                </p>

                <label
                  className={`mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 ${
                    uploading ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                >
                  <input
                    type="file"
                    multiple
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => onPickFiles(e.target.files)}
                  />
                  <Upload className="h-4 w-4" />
                  Choose files
                </label>
              </div>

              {error ? (
                <div className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
                  {error}
                </div>
              ) : null}

              {files.length ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-semibold text-slate-950">Selected</h4>
                    <button
                      onClick={() => setFiles([])}
                      disabled={uploading}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-950 transition disabled:opacity-60"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="mt-3 max-h-[260px] space-y-3 overflow-y-auto pr-1 thin-scroll">
                    {files.map((x, i) => {
                      const p = progressByIndex[i]?.pct;
                      return (
                        <div key={`${x.name}-${i}`} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-slate-950">{x.name}</div>
                              <div className="mt-1 text-xs text-slate-500">{formatBytes(x.size)} · {x.type || "unknown"}</div>
                            </div>
                            <button
                              onClick={() => removeAt(i)}
                              disabled={uploading}
                              className="shrink-0 text-slate-500 hover:text-red-200 transition disabled:opacity-60"
                              title="Remove"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {typeof p === "number" ? (
                            <div className="mt-3">
                              <div className="flex items-center justify-between text-xs text-slate-500">
                                <span>Uploading</span>
                                <span className="font-semibold text-primary">{p}%</span>
                              </div>
                              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                <div className="h-full bg-primary" style={{ width: `${p}%` }} />
                              </div>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-slate-500">
                  Max file size: <span className="text-slate-700 font-semibold">{formatBytes(MAX_FILE_SIZE_BYTES)}</span>
                </div>

                <button
                  onClick={generateUpload}
                  disabled={uploading || !files.length}
                  className="rounded-2xl bg-primary px-6 py-4 text-sm font-bold text-white shadow-lg hover:opacity-90 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {uploading ? "Uploading..." : "Generate Secure Link"}
                </button>
              </div>
            </div>

            {drop?.publicUrl ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 backdrop-blur-xl sm:p-5 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">Your Secure Download Link</h3>
                    <p className="mt-2 text-sm text-slate-500">Anyone with this link can download for 5 days.</p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-primary">
                    <LinkIcon className="h-4 w-4 text-primary" />
                    Active: {new Date(drop.expiresAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
                  <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="break-all text-sm font-default text-slate-700">{drop.publicUrl}</div>

                    <div className="mt-3">
                      <button
                        onClick={copyLink}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-100 transition"
                      >
                        Copy Link
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                      <Send className="h-4 w-4 text-primary" />
                      Share via
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
                      <a href={shareUrls.whatsapp} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 transition" target="_blank" rel="noreferrer">WhatsApp</a>
                      <a href={shareUrls.telegram} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 transition" target="_blank" rel="noreferrer">Telegram</a>
                      <a href={shareUrls.email} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 transition" target="_blank" rel="noreferrer">Email</a>
                      <a href={shareUrls.x} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 transition" target="_blank" rel="noreferrer">X</a>
                    </div>

                    <div className="mt-4">
                      <Link
                        href={`/tools/filedrops/${drop.token}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/25 bg-primary/10 px-6 py-3 text-sm font-bold text-primary transition hover:bg-primary/15"
                      >
                        <Download className="h-4 w-4" />
                        Open Download Page
                      </Link>
                    </div>

                    <div className="mt-4 text-xs text-zinc-500">
                      <span className="font-semibold text-slate-600">Security:</span> Random unguessable links.
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {Boolean(drop?.publicUrl) && (
          <aside className="min-w-0 lg:sticky lg:top-20">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 backdrop-blur-xl sm:p-5 md:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">Dashboard</h3>
                  <p className="mt-1 text-xs text-slate-500">Delete/search your uploads via an owner token.</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 border border-slate-200">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Active uploads</div>
                  <div className="mt-1 text-xl font-bold text-slate-950">{dashboard.activeUploads}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Storage used</div>
                  <div className="mt-1 text-xl font-bold text-slate-950">{formatBytes(dashboard.storageUsed)}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Expired files</div>
                  <div className="mt-1 text-xl font-bold text-slate-950">{dashboard.expiredFiles}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Recent uploads</div>
                  <div className="mt-1 text-xl font-bold text-slate-950">{dashboard.recentUploads.length}</div>
                </div>
              </div>

              <div className="mt-4">
                <label className="text-xs font-semibold text-slate-600">Search uploads</label>
                <input
                  value={dashboard.search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search by filename..."
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-950 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div className="mt-4 max-h-[320px] space-y-3 overflow-y-auto pr-1 thin-scroll">
                {dashboard.recentUploads?.length ? (
                  dashboard.recentUploads.map((x) => (
                    <div key={x.token} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-950">{x.displayName}</div>
                          <div className="mt-1 text-xs text-slate-500">
                            {formatBytes(x.totalBytes)} · Expires {formatDate(x.expiresAt)}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteDrop(x.token)}
                          className="text-slate-500 hover:text-red-200 transition"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-zinc-500">
                    Upload something to see it here.
                  </div>
                )}
              </div>
            </div>

          </aside>
          )}
        </div>

        {!hasStarted && (
          <div className="relative mt-8 overflow-hidden rounded-[1.5rem] bg-white/70 p-5">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                  FileDrops workflow
                </p>
                <h2 className="mt-2 text-2xl font-medium text-slate-950">
                  Upload, share, expire, clean up.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-600">
                Built for temporary transfers, client assets, review files, and private handoffs.
              </p>
            </div>
            <Swiper
              modules={[Autoplay, FreeMode]}
              slidesPerView="auto"
              spaceBetween={18}
              loop
              speed={4200}
              allowTouchMove={false}
              freeMode={{ enabled: true, momentum: false }}
              autoplay={{ delay: 0, disableOnInteraction: false }}
              className="filedrop-feature-swiper !max-w-full !overflow-hidden"
            >
              {[...FILEDROP_FEATURES, ...FILEDROP_FEATURES].map(([title, copy, Icon], index) => (
                <SwiperSlide key={`${title}-${index}`} className="filedrop-feature-slide">
                  <div className="flex h-full min-h-36 flex-col justify-between rounded-2xl bg-[#f6f3ee] px-4 py-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="mt-4 text-base font-medium text-slate-950">{title}</h3>
                      <p className="mt-2 text-sm leading-5 text-slate-600">{copy}</p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}

      </div>
      <div className="relative z-10 bg-white">
        <ToolSeoContent {...TOOL_SEO["filedrops"]} />
      </div>
      <style jsx global>{`
        .filedrop-feature-swiper .swiper-wrapper {
          align-items: stretch;
          display: flex;
          transition-timing-function: linear !important;
        }

        .filedrop-feature-swiper .swiper-slide {
          flex-shrink: 0;
          height: auto;
        }

        .filedrop-feature-swiper .filedrop-feature-slide {
          width: calc((100% - 18px) / 2) !important;
        }

        @media (min-width: 640px) {
          .filedrop-feature-swiper .filedrop-feature-slide {
            width: calc((100% - 36px) / 3) !important;
          }
        }

        @media (min-width: 1024px) {
          .filedrop-feature-swiper .filedrop-feature-slide {
            width: calc((100% - 54px) / 4) !important;
          }
        }
      `}</style>
    </div>
  );
}

