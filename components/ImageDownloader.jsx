"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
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
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";
import { ToolMobileActionBar, ToolProgress } from "@/components/tools/ToolWorkspacePrimitives";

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
    (images.length === 1 ? images[0].filename : "pixholm-images.zip");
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
  const [sortBy, setSortBy] = useState("discovered");
  const [dimensions, setDimensions] = useState({});
  const [scanProgress, setScanProgress] = useState(0);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    if (notice) toast.warning(notice);
  }, [notice]);
  const [pageUrl, setPageUrl] = useState("");

  const filteredImages = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const filtered = images.filter((image) => {
      const matchesQuery =
        !needle ||
        image.filename.toLowerCase().includes(needle) ||
        image.url.toLowerCase().includes(needle) ||
        image.alt?.toLowerCase().includes(needle);
      const matchesType = type === "all" || fileType(image).toLowerCase() === type;
      const matchesDownloadable = !onlyDownloadable || image.downloadable;
      return matchesQuery && matchesType && matchesDownloadable;
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === "size-desc") return (b.size || 0) - (a.size || 0);
      if (sortBy === "size-asc") return (a.size || 0) - (b.size || 0);
      if (sortBy === "dimensions") return ((dimensions[b.id]?.width || 0) * (dimensions[b.id]?.height || 0)) - ((dimensions[a.id]?.width || 0) * (dimensions[a.id]?.height || 0));
      if (sortBy === "name") return a.filename.localeCompare(b.filename);
      return Number(a.id) - Number(b.id);
    });
  }, [dimensions, images, onlyDownloadable, query, sortBy, type]);

  const duplicateNames = useMemo(() => images.reduce((map, image) => { const key = image.filename.toLowerCase(); map[key] = (map[key] || 0) + 1; return map; }, {}), [images]);

  useEffect(() => {
    if (!isScanning) { setScanProgress(0); return undefined; }
    setScanProgress(8);
    const timer = window.setInterval(() => setScanProgress((value) => Math.min(92, value + Math.max(2, Math.round((92 - value) / 7)))), 450);
    return () => window.clearInterval(timer);
  }, [isScanning]);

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
    // Preserve the last valid result while the replacement scan runs.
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
      setScanProgress(100);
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
      <section className={`relative mx-auto ${hasStarted ? "max-w-7xl px-4 pt-4 md:px-6 md:pt-5" : "max-w-[1300px] px-4 py-5 md:px-8"}`}>
        <h1 className="sr-only">Download images from a public webpage</h1>
        {!hasStarted && (
          <div className="relative">
            <div className="overflow-hidden rounded-[1.75rem] bg-white/80 shadow-[0_28px_90px_rgba(15,23,42,0.09)] ring-1 ring-slate-200/90 backdrop-blur-xl">
              <div className="flex h-20 items-center justify-between border-b border-slate-200/80 px-5 sm:px-7">
                <span className="hidden items-center gap-3 sm:flex" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-5 py-2 text-[15px] font-semibold text-primary ring-1 ring-primary/15">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  Ready to scan
                </span>
              </div>

              <div className="grid items-center gap-9 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] lg:gap-10 lg:px-10 lg:py-12">
                <div className="min-w-0 text-center lg:text-left">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 lg:mx-0">
                    <ScanSearch className="h-8 w-8" strokeWidth={1.55} />
                  </span>
                  <p className="mt-6 text-[15px] font-semibold uppercase tracking-[0.2em] text-primary">Image Downloader</p>
                  <h2 className="mt-3 font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.02] tracking-[-0.035em] text-slate-950">
                    Find images on any public page
                  </h2>
                  <p className="mt-4 max-w-2xl text-lg font-semibold leading-7 text-slate-500 lg:mx-0">
                    Paste a webpage link to collect its images, preview the results, and download only what you need.
                  </p>

                  <form onSubmit={scanWebsite} className="mx-auto mt-8 flex max-w-4xl flex-col gap-3 lg:mx-0 lg:flex-row">
                    <label className="relative block min-w-0 flex-1">
                      <LinkIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                      <input
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                        placeholder="https://example.com/article"
                        aria-label="Page URL"
                        autoComplete="url"
                        className="h-16 w-full rounded-xl bg-white pl-12 pr-4 text-[15px] font-semibold text-slate-950 outline-none ring-1 ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-primary/25"
                        type="url"
                        required
                      />
                    </label>
                    <label className="flex h-16 shrink-0 items-center justify-center gap-3 rounded-xl bg-white px-4 text-[15px] font-semibold text-slate-700 ring-1 ring-slate-200">
                      <input
                        type="checkbox"
                        aria-label="Show downloadable images only"
                        checked={onlyDownloadable}
                        onChange={(event) => setOnlyDownloadable(event.target.checked)}
                        className="h-5 w-5 accent-primary"
                      />
                      Downloadable only
                    </label>
                    <button
                      type="submit"
                      disabled={isScanning}
                      className="inline-flex h-16 min-w-[170px] items-center justify-center gap-3 rounded-xl bg-primary px-6 text-[15px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isScanning ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
                      {isScanning ? "Scanning..." : "Scan images"}
                    </button>
                  </form>

                  <div className="mx-auto mt-7 flex max-w-4xl items-start gap-3 border-t border-primary/15 pt-5 text-left text-[15px] font-semibold leading-6 text-slate-600 lg:mx-0">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    Download only images you own, have permission to use, or are licensed for your purpose.
                  </div>
                </div>

                <figure className="relative mx-auto w-full max-w-[340px] lg:max-w-none">
                  <span aria-hidden="true" className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary/20 via-amber-100/60 to-transparent blur-xl" />
                  <div className="relative aspect-[1060/1484] overflow-hidden rounded-[1.5rem] border border-slate-200 bg-[#f6f3ee] shadow-[0_24px_70px_rgba(15,23,42,0.16)]">
                    <Image
                      src="/2.webp"
                      alt="Illustrated Image Downloader preview showing a webpage scan, image results, and download controls"
                      fill
                      priority
                      sizes="(max-width: 1024px) 80vw, 340px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-4 text-center text-[15px] font-semibold text-slate-500">
                    Scan a page, preview the images, choose what to save.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        )}

        {hasStarted && (
        <div>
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
              <p className="mx-auto mt-2 max-w-xl text-[15px] leading-6 text-slate-500">
                Enter a public page URL. PixHolm lists discovered images so you can preview and download only what you need.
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
                <p className="mt-2 text-[15px] text-slate-500">
                  {images.length ? `${filteredImages.length} of ${images.length} images shown` : "Enter a public webpage URL to begin."}
                </p>
                {pageUrl && <p className="mt-1 max-w-xl truncate text-[15px] text-slate-400">{pageUrl}</p>}
              </div>
            </div>

            {hasStarted && (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center xl:justify-end">
              <button
                type="button"
                onClick={clearSelection}
                disabled={!selected.size}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[15px] font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 sm:w-auto"
              >
                <Trash2 className="h-4 w-4" />
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDownload(selectedImages, "selected")}
                disabled={!selectedImages.length || isDownloading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-[15px] font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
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
                className="h-16 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-14 pr-10 text-[15px] text-slate-950 outline-none focus:border-emerald-300"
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

            <label className="flex h-16 min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 text-[15px] text-slate-700">
              <input
                type="checkbox"
                aria-label="Show downloadable images only"
                checked={onlyDownloadable}
                onChange={(event) => setOnlyDownloadable(event.target.checked)}
                className="h-5 w-5 accent-primary"
              />
              Downloadable only
            </label>

            <button
              type="submit"
              disabled={isScanning}
              className="inline-flex h-16 min-w-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2 xl:col-span-1"
            >
              {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {isScanning ? "Scanning..." : "Scan Images"}
            </button>
          </form>

          {isScanning ? (
            <ToolProgress className="mt-4" value={scanProgress} label="Scanning webpage" detail="Discovering HTML, CSS, metadata, and React assets. Existing results stay available until this scan succeeds." />
          ) : null}

          {hasStarted && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="relative block min-w-0 flex-1 basis-full sm:basis-[260px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search filename, alt text, or URL"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-3 text-[15px] text-slate-950 outline-none placeholder:text-slate-400 focus:border-emerald-300"
              />
            </label>
            <button
              type="button"
              onClick={selectFiltered}
              disabled={!filteredImages.length}
              className="h-12 w-full rounded-xl border border-slate-200 px-4 text-[15px] font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 sm:w-auto"
            >
              Select shown
            </button>
            <label className="relative min-w-[190px] flex-1 sm:flex-none">
              <span className="sr-only">Sort images</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-9 text-[15px] text-slate-700 outline-none focus:border-primary">
                <option value="discovered">Discovered order</option>
                <option value="dimensions">Largest dimensions</option>
                <option value="size-desc">Largest file</option>
                <option value="size-asc">Smallest file</option>
                <option value="name">File name</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </label>
          </div>
          )}
          {!hasStarted && (
            <div className="mt-5 flex items-start gap-3 rounded-xl bg-primary/10 p-4 text-[15px] leading-6 text-slate-600">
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
                <p className="mt-3 text-[15px] leading-6 text-slate-500">
                  Scan a page to see available images here.
                </p>
                <p className="mt-3 text-[15px] font-medium text-emerald-700">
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
                  <Image
                    src={image.url}
                    alt={image.alt || image.filename}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
                    unoptimized
                    className="h-full w-full object-contain"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onLoadingComplete={(element) => setDimensions((current) => ({ ...current, [image.id]: { width: element.naturalWidth, height: element.naturalHeight } }))}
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
                  <span className="absolute right-3 top-3 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[15px] font-medium text-slate-950 shadow-sm">
                    {fileType(image)}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="truncate text-[15px] text-slate-950">{image.filename}</h3>
                  <p className="mt-1 text-[15px] text-slate-500">
                    {formatBytes(image.size)} - {image.source}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-400">
                    {dimensions[image.id] ? `${dimensions[image.id].width} × ${dimensions[image.id].height}px` : "Dimensions load with preview"}
                    {duplicateNames[image.filename.toLowerCase()] > 1 ? ` · ${duplicateNames[image.filename.toLowerCase()]} similarly named` : ""}
                  </p>
                  {!image.downloadable ? <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">Preview only: the source blocked direct download or did not return a supported image response.</p> : null}
                  <p className="mt-3 line-clamp-2 break-all text-[15px] text-slate-500">{image.url}</p>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownload([image], image.id)}
                      disabled={disabled || isDownloading}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-[15px] font-medium text-white transition hover:bg-emerald-700 disabled:opacity-40"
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

      {hasStarted ? <ToolMobileActionBar><button type="button" onClick={selectFiltered} disabled={!filteredImages.length} className="h-11 flex-1 rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-700 disabled:opacity-40">Select shown</button><button type="button" onClick={() => handleDownload(selectedImages, "mobile-selected")} disabled={!selectedImages.length || isDownloading} className="inline-flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-xl bg-primary px-3 text-xs font-semibold text-white disabled:opacity-40">{isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}Download {selectedImages.length || ""}</button></ToolMobileActionBar> : null}

      {!hasStarted ? (
        <section className="bg-white">
          <ToolSeoContent {...TOOL_SEO["image-downloader"]} />
        </section>
      ) : null}
    </main>
  );
}
