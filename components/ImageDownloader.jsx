"use client";

import { useMemo, useState } from "react";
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
  Sparkles,
  Trash2,
} from "lucide-react";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";

const SCAN_TIMEOUT_MS = 60_000;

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
    trackEvent("image_downloader_scan_started", {
      tool_slug: "image-downloader",
      has_url: Boolean(url.trim()),
    });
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
      trackEvent("image_downloader_scan_completed", {
        tool_slug: "image-downloader",
        image_count: payload.images?.length || 0,
        downloadable_count: (payload.images || []).filter((image) => image.downloadable).length,
      });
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
      rememberToolHistory("image-downloader", {
        label: downloadImages.length === 1 ? downloadImages[0]?.filename : "Downloaded image batch",
        fileCount: downloadImages.length,
        sourceUrl: pageUrl,
      });
      trackEvent("tool_result_downloaded", {
        tool_slug: "image-downloader",
        file_count: downloadImages.length,
        source: id,
      });
    } catch (downloadError) {
      setError(downloadError.message);
    } finally {
      setIsDownloading(false);
      setActiveDownloadId(null);
    }
  };

  return (
    <main className="relative bg-[#f6f3ee] min-h-screen overflow-hidden text-slate-950">
      <section className={`relative mx-auto ${hasStarted ? "max-w-7xl px-4 pt-12 md:px-6 md:pt-16" : "max-w-[1540px] px-5 py-12 md:px-10 lg:px-16 xl:px-20"}`}>
        {!hasStarted && (
          <div className="relative flex min-h-[calc(100vh-6rem)] flex-col justify-center gap-14 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl lg:w-[41%]">
              <div className="inline-flex items-center gap-3 rounded-full bg-white/72 px-5 py-3 text-[12px] font-black uppercase tracking-[0.24em] text-primary ring-1 ring-primary/20">
                <ImageIcon className="h-4 w-4" />
                Browser-first downloader
              </div>
              <h1 className="tool-startup-title mt-10 max-w-3xl text-slate-950">
                Download images without digging through source.
              </h1>
              <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-600">
                Paste a public page URL, preview every discovered image, then download exactly what you need.
              </p>
              <div className="mt-10 flex flex-wrap gap-3 text-sm font-black text-slate-700">
                {[
                  [Sparkles, "Original quality"],
                  [ImageIcon, "Preview first"],
                  [Check, "Selective downloads"],
                  [FileText, "ZIP export"],
                ].map(([Icon, label]) => (
                  <span key={label} className="inline-flex h-14 items-center gap-3 rounded-xl bg-white/76 px-4 ring-1 ring-slate-200/80">
                    <Icon className="h-5 w-5 text-primary" />
                    {label}
                  </span>
                ))}
              </div>
              <div className="mt-14 flex flex-col gap-6 border-t border-primary/20 pt-8 sm:flex-row">
                {[
                  [Globe2, "Public pages only"],
                  [Search, "Preview before download"],
                  [ShieldCheck, "No account needed"],
                ].map(([Icon, label], index) => (
                  <div key={label} className={`min-w-[160px] ${index > 0 ? "sm:border-l sm:border-primary/20 sm:pl-9" : ""}`}>
                    <Icon className="mb-3 h-7 w-7 text-primary" strokeWidth={1.7} />
                    <p className="text-base font-black text-slate-800">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative lg:w-[56%]">
              <div className="overflow-hidden rounded-[1.65rem] bg-white/72 ring-1 ring-slate-200/90 backdrop-blur-xl">
                <div className="flex h-20 items-center justify-between border-b border-slate-200/80 px-7">
                  <span className="hidden items-center gap-3 sm:flex">
                    <span className="h-3 w-3 rounded-full bg-rose-400" />
                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400" />
                  </span>
                  <div className="flex items-center gap-4">
                    <ScanSearch className="h-8 w-8 text-primary" />
                    <span className="text-xl font-black text-slate-950">Image Downloader</span>
                  </div>
                  <span className="rounded-full bg-primary/10 px-5 py-2 text-sm font-black text-primary ring-1 ring-primary/15">
                    Ready to scan
                  </span>
                </div>

                <div className="px-7 py-16 text-center">
                  <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/15">
                    <ScanSearch className="h-12 w-12" strokeWidth={1.55} />
                  </span>
                  <h2 className="mt-8 text-3xl text-slate-950">Find images on any public page</h2>
                  <p className="mt-4 text-lg font-semibold text-slate-500">
                    Paste a webpage link and we&apos;ll collect the visible images for you.
                  </p>

                  {notice && (
                    <div className="mx-auto mt-8 max-w-3xl rounded-2xl bg-amber-50 p-4 text-left text-sm text-amber-800 ring-1 ring-amber-200">
                      {notice}
                    </div>
                  )}

                  {error && (
                    <div className="mx-auto mt-8 max-w-3xl rounded-2xl bg-red-50 p-4 text-left text-sm text-red-700 ring-1 ring-red-200">
                      {error}
                    </div>
                  )}

                  <form onSubmit={scanWebsite} className="mx-auto mt-10 flex max-w-4xl flex-col gap-4 xl:flex-row">
                    <label className="relative block min-w-0 flex-1">
                      <LinkIcon className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" />
                      <input
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                        placeholder="https://example.com/article"
                        aria-label="Page URL"
                        autoComplete="url"
                        className="h-20 w-full rounded-xl bg-white pl-16 pr-4 text-lg font-semibold text-slate-950 outline-none ring-1 ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary/25"
                        type="url"
                        required
                      />
                    </label>
                    <label className="flex h-20 items-center justify-center gap-3 rounded-xl bg-white px-5 text-sm font-black text-slate-700 ring-1 ring-slate-200">
                      <input
                        type="checkbox"
                        checked={onlyDownloadable}
                        onChange={(event) => setOnlyDownloadable(event.target.checked)}
                        className="h-5 w-5 accent-primary"
                      />
                      Images only
                    </label>
                    <button
                      type="submit"
                      disabled={isScanning}
                      className="inline-flex h-20 min-w-[200px] items-center justify-center gap-3 rounded-xl bg-primary px-7 text-base font-black text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isScanning ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
                      {isScanning ? "Scanning..." : "Scan images"}
                    </button>
                  </form>

                  <div className="mx-auto mt-10 flex max-w-4xl items-start gap-3 border-t border-primary/15 pt-6 text-left text-sm font-semibold leading-6 text-slate-600">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    Only download images you own, have permission to use, or are licensed for your purpose.
                  </div>
                </div>
              </div>

              <div className="pointer-events-none mx-auto -mt-24 hidden max-w-[620px] rounded-[1.35rem] bg-white/88 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.10)] ring-1 ring-slate-200/80 backdrop-blur md:block">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
                  <div className="flex-1">
                    <div className="mb-4 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-rose-400" />
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>
                    <img src="/1.webp" alt="" className="h-24 w-full rounded-xl object-cover" />
                    <div className="mt-4 h-2 w-4/5 rounded-full bg-slate-200" />
                    <div className="mt-3 flex gap-3">
                      <img src="/2.webp" alt="" className="h-24 flex-1 rounded-xl object-cover" />
                      <img src="/3.webp" alt="" className="h-24 flex-1 rounded-xl object-cover" />
                      <img src="/4.webp" alt="" className="h-24 flex-1 rounded-xl object-cover" />
                    </div>
                  </div>
                  <div className="w-full border-primary/15 lg:w-56 lg:border-l lg:pl-7">
                    <p className="font-heading text-3xl text-slate-950">12 images found</p>
                    <p className="mt-3 text-base font-semibold text-slate-500">Preview before downloading</p>
                    <span className="mt-9 inline-flex h-14 items-center gap-3 rounded-xl bg-white px-5 text-sm font-black text-primary ring-1 ring-primary/25">
                      View results
                      <ChevronDown className="h-4 w-4 -rotate-90" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {hasStarted && (
        <div>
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

        <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-4 sm:p-6 md:p-7">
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
              <h2 className="text-2xl text-slate-950">Scan a webpage for images</h2>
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
                <h2 className="text-2xl text-slate-950">{hasStarted ? "Start a new scan" : "Paste page URL"}</h2>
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
                aria-label="Page URL"
                autoComplete="url"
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
                aria-label="Filter by file type"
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
        )}
      </section>

      <section className="mx-auto mt-6 max-w-7xl px-4 md:px-6">
        {hasStarted && !images.length && !isScanning ? (
          <div className="rounded-[1.5rem] border border-dashed border-emerald-200 bg-white p-10 shadow-[0_18px_55px_rgba(15,23,42,0.04)]">
            <div className="mx-auto flex max-w-xl items-center justify-center gap-8 text-left">
              <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
                <ScanSearch className="h-12 w-12" />
              </span>
              <div>
                <h2 className="text-xl text-slate-950">No scan yet</h2>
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
                  <h3 className="truncate text-sm text-slate-950">{image.filename}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatBytes(image.size)} - {image.source}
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

     <section className="bg-white">
          <div>
        <ToolSeoContent {...TOOL_SEO["image-downloader"]} />
      </div>
      </section>
    </main>
  );
}
