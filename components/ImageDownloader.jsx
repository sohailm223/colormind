"use client";

import { useMemo, useState } from "react";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  FileText,
  Download,
  ExternalLink,
  Filter,
  Globe2,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
  ScanSearch,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

const SCAN_TIMEOUT_MS = 60_000;

const DOWNLOADER_FEATURES = [
  ["Scan Pages", "Paste a public URL and discover accessible image files.", ScanSearch],
  ["Preview First", "Review found images before saving anything locally.", ImageIcon],
  ["Selective Save", "Pick one image, selected images, or a full group.", Check],
  ["Original Files", "Download source assets without recompressing them.", Download],
];

const formatBytes = (bytes) => {
  if (!bytes) return "Unknown size";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let index = 0;

  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }

  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
};

const fileType = (image) => {
  const fromType = image.contentType?.split("/")?.[1]?.split(";")?.[0];
  if (fromType) return fromType.toUpperCase();

  const ext = image.filename?.split(".").pop();
  return ext ? ext.toUpperCase() : "IMG";
};

const downloadBlob = async (images) => {
  const response = await fetch("/api/image-downloader/download", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ images }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || "Download failed.");
  }

  const blob = await response.blob();
  const disposition = response.headers.get("content-disposition") || "";
  const filename =
    disposition.match(/filename="([^"]+)"/)?.[1] ||
    (images.length === 1 ? images[0].filename : "colormind-images.zip");
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
};

export default function ImageDownloader() {
  const [url, setUrl] = useState("");
  const [images, setImages] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [onlyDownloadable, setOnlyDownloadable] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeDownloadId, setActiveDownloadId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pageUrl, setPageUrl] = useState("");

  const filteredImages = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return images.filter((image) => {
      const matchesQuery =
        !needle ||
        image.filename.toLowerCase().includes(needle) ||
        image.url.toLowerCase().includes(needle) ||
        image.alt?.toLowerCase().includes(needle);
      const matchesType = type === "all" || fileType(image).toLowerCase() === type;
      const matchesDownloadable = !onlyDownloadable || image.downloadable;
      return matchesQuery && matchesType && matchesDownloadable;
    });
  }, [images, onlyDownloadable, query, type]);

  const selectedImages = useMemo(
    () => images.filter((image) => selected.has(image.id)),
    [images, selected],
  );
  const hasStarted = isScanning || images.length > 0 || Boolean(pageUrl);

  const typeOptions = useMemo(() => {
    const values = new Set(images.map((image) => fileType(image).toLowerCase()));
    return ["all", ...[...values].sort()];
  }, [images]);

  const scanWebsite = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsScanning(true);
    setImages([]);
    setSelected(new Set());
    setPageUrl("");
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), SCAN_TIMEOUT_MS);

    try {
      const response = await fetch("/api/image-downloader", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });
      const payload = await response.json();

      if (!response.ok) throw new Error(payload.error || "Could not scan that website.");

      setImages(payload.images || []);
      setPageUrl(payload.pageUrl || url);
      setNotice(payload.warning || "");
      setSelected(new Set((payload.images || []).filter((image) => image.downloadable).map((image) => image.id)));
    } catch (scanError) {
      setError(
        scanError.name === "AbortError"
          ? "That website took too long to scan. Try again, or use a more specific page URL."
          : scanError.message,
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsScanning(false);
    }
  };

  const toggleImage = (id) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectFiltered = () => {
    setSelected(new Set(filteredImages.filter((image) => image.downloadable).map((image) => image.id)));
  };

  const clearSelection = () => setSelected(new Set());

  const handleDownload = async (downloadImages, id = "bulk") => {
    setError("");
    setIsDownloading(true);
    setActiveDownloadId(id);

    try {
      await downloadBlob(downloadImages);
    } catch (downloadError) {
      setError(downloadError.message);
    } finally {
      setIsDownloading(false);
      setActiveDownloadId(null);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f6f3ee] pt-12 text-slate-950 md:pt-16">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,78,59,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(6,78,59,0.055) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <section className="relative mx-auto max-w-7xl px-4 md:px-6">
        <div className={hasStarted ? "" : "grid items-start gap-6 lg:grid-cols-[40%_60%]"}>
        {!hasStarted && (
          <div className="relative mb-6 grid items-center gap-8 p-0 md:pr-8">
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
                <ImageIcon className="h-3.5 w-3.5" />
                Browser-first downloader
              </div>
              <h1 className="mt-6 max-w-2xl text-5xl font-medium leading-[0.92] text-slate-950 md:text-7xl">
                Download images without digging through source.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
                Paste a public URL, preview discovered images, then download selected original files.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {["Original files", "Preview first", "Selective downloads", "ZIP export"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

       
          </div>
        )}

        <div className={hasStarted ? "" : "space-y-5"}>
        {notice && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            {notice}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-[0_28px_90px_rgba(15,23,42,0.08)] sm:p-6 md:p-7">
          {!hasStarted && (
            <div className="mb-7 rounded-[1.35rem] border-2 border-dashed border-primary/20 bg-[#fbfaf7] p-7 text-center">
              <div className="relative mx-auto mb-5 flex h-32 w-44 items-center justify-center">
                <span className="absolute h-24 w-36 rounded-3xl border border-primary/15 bg-primary/5" />
                <span className="relative flex h-20 w-24 rotate-3 items-center justify-center rounded-3xl border-[7px] border-white bg-emerald-50 text-primary shadow-sm">
                  <ImageIcon className="h-10 w-10" />
                </span>
                <span className="relative -ml-5 mt-16 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
                  <ScanSearch className="h-5 w-5" />
                </span>
              </div>
              <h2 className="text-2xl font-medium text-slate-950">Scan a webpage for images</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
                Enter a public page URL. ColorMind lists discovered images so you can preview and download only what you need.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex min-w-0 items-start gap-3 sm:gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-medium text-white shadow-[0_14px_35px_rgba(108,121,96,0.22)] sm:h-14 sm:w-14 sm:text-xl">
                {hasStarted ? "1" : <Globe2 className="h-6 w-6" />}
              </span>
              <div className="min-w-0">
                <h2 className="text-2xl font-medium text-slate-950">{hasStarted ? "Start a new scan" : "Paste page URL"}</h2>
                <p className="mt-2 text-sm text-slate-500">
                  {images.length ? `${filteredImages.length} of ${images.length} images shown` : "Enter a public webpage URL to begin."}
                </p>
                {pageUrl && <p className="mt-1 max-w-xl truncate text-xs text-slate-400">{pageUrl}</p>}
              </div>
            </div>

            {hasStarted && (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center xl:justify-end">
              <button
                type="button"
                onClick={clearSelection}
                disabled={!selected.size}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 sm:w-auto"
              >
                <Trash2 className="h-4 w-4" />
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDownload(selectedImages, "selected")}
                disabled={!selectedImages.length || isDownloading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
              >
                {activeDownloadId === "selected" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                Download selected ({selectedImages.length})
              </button>
            </div>
            )}
          </div>

          <form onSubmit={scanWebsite} className={`mt-6 grid gap-3 ${hasStarted ? "md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_210px_auto]" : "lg:grid-cols-[1fr_240px_auto]"}`}>
            <label className="relative block min-w-0">
              <LinkIcon className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://example.com/page"
                className="h-16 w-full rounded-xl border border-slate-200 bg-white pl-14 pr-4 text-base text-slate-950 outline-none placeholder:text-slate-400 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                type="url"
                required
              />
            </label>

            {hasStarted && (
            <label className="relative block min-w-0">
              <Filter className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="h-16 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-14 pr-10 text-sm text-slate-950 outline-none focus:border-emerald-300"
              >
                {typeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option === "all" ? "All types" : option.toUpperCase()}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </label>
            )}

            <label className="flex h-16 min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={onlyDownloadable}
                onChange={(event) => setOnlyDownloadable(event.target.checked)}
                className="h-5 w-5 accent-primary"
              />
              Downloadable only
            </label>

            <button
              type="submit"
              disabled={isScanning}
              className="inline-flex h-16 min-w-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2 xl:col-span-1"
            >
              {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {isScanning ? "Scanning..." : "Scan Images"}
            </button>
          </form>

          {hasStarted && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="relative block min-w-0 flex-1 basis-full sm:basis-[260px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search filename, alt text, or URL"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-emerald-300"
              />
            </label>
            <button
              type="button"
              onClick={selectFiltered}
              disabled={!filteredImages.length}
              className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 sm:w-auto"
            >
              Select shown
            </button>
          </div>
          )}
          {!hasStarted && (
            <div className="mt-5 flex items-start gap-3 rounded-xl bg-primary/10 p-4 text-sm leading-6 text-slate-600">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              Download only images you own, have permission to use, or are licensed for your intended purpose.
            </div>
          )}
        </div>
        </div>
        </div>
      </section>

      <section className="mx-auto mt-6 max-w-7xl px-4 md:px-6">
        {hasStarted && !images.length && !isScanning ? (
          <div className="rounded-[1.5rem] border border-dashed border-emerald-200 bg-white p-10 shadow-[0_18px_55px_rgba(15,23,42,0.04)]">
            <div className="mx-auto flex max-w-xl items-center justify-center gap-8 text-left">
              <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
                <ScanSearch className="h-12 w-12" />
              </span>
              <div>
                <h2 className="text-xl font-medium text-slate-950">No scan yet</h2>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Scan a page to see available images here.
                </p>
                <p className="mt-3 text-sm font-medium text-emerald-700">
                  Enter a URL above and click Scan Images
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredImages.map((image) => {
            const checked = selected.has(image.id);
            const disabled = !image.downloadable;

            return (
              <article
                key={image.url}
                className={`group overflow-hidden rounded-2xl border bg-white transition ${
                  checked ? "border-emerald-300" : "border-slate-200 hover:border-emerald-200"
                }`}
              >
                <div className="relative aspect-[4/3] bg-slate-100">
                  <img
                    src={image.url}
                    alt={image.alt || image.filename}
                    className="h-full w-full object-contain"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={() => !disabled && toggleImage(image.id)}
                    disabled={disabled}
                    className={`absolute left-3 top-3 flex size-9 items-center justify-center rounded-full border transition ${
                      checked
                        ? "border-emerald-200 bg-emerald-600 text-white"
                        : "border-slate-200 bg-white text-slate-950 hover:bg-slate-100"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                    aria-label={checked ? "Unselect image" : "Select image"}
                  >
                    {checked ? <Check className="h-4 w-4" /> : null}
                  </button>
                  <span className="absolute right-3 top-3 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-950 shadow-sm">
                    {fileType(image)}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="truncate text-sm font-medium text-slate-950">{image.filename}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatBytes(image.size)} · {image.source}
                  </p>
                  <p className="mt-3 line-clamp-2 break-all text-xs text-slate-500">{image.url}</p>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownload([image], image.id)}
                      disabled={disabled || isDownloading}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-40"
                    >
                      {activeDownloadId === image.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ArrowDownToLine className="h-3.5 w-3.5" />
                      )}
                      Download
                    </button>
                    <a
                      href={image.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-100"
                      aria-label="Open image in new tab"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {!hasStarted && (
        <section className="mx-auto mt-8 max-w-7xl px-4 md:px-6">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-white/70 p-5">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                  Download workflow
                </p>
                <h2 className="mt-2 text-2xl font-medium text-slate-950">
                  Scan, preview, select, download.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-600">
                Built for public pages, content audits, image collection, and quick asset handoff.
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
              autoplay={{
                delay: 0,
                disableOnInteraction: false,
              }}
              className="downloader-feature-swiper !max-w-full !overflow-hidden"
            >
              {[...DOWNLOADER_FEATURES, ...DOWNLOADER_FEATURES].map(([title, copy, Icon], index) => (
                <SwiperSlide key={`${title}-${index}`} className="downloader-feature-slide">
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
        </section>
      )}

     <section className="bg-white">
          <div>
        <ToolSeoContent {...TOOL_SEO["image-downloader"]} />
      </div>
      </section>
      <style jsx global>{`
        .downloader-feature-swiper .swiper-wrapper {
          align-items: stretch;
          display: flex;
          transition-timing-function: linear !important;
        }

        .downloader-feature-swiper .swiper-slide {
          flex-shrink: 0;
          height: auto;
        }

        .downloader-feature-swiper .downloader-feature-slide {
          width: calc((100% - 18px) / 2) !important;
        }

        @media (min-width: 640px) {
          .downloader-feature-swiper .downloader-feature-slide {
            width: calc((100% - 36px) / 3) !important;
          }
        }

        @media (min-width: 1024px) {
          .downloader-feature-swiper .downloader-feature-slide {
            width: calc((100% - 54px) / 4) !important;
          }
        }
      `}</style>
    </main>
  );
}
