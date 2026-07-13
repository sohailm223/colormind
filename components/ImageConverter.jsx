"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import {
  ArrowRightLeft,
  CheckCircle2,
  Download,
  FileImage,
  ImagePlus,
  Loader2,
  Maximize2,
  RotateCcw,
  Settings2,
  Sparkles,
  Upload,
  AlertCircle,
  X,
  FileDown,
} from "lucide-react";
import ToolPageHeader from "@/components/tools/ToolPageHeader";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { getImageConverterSeo } from "@/data/toolSeo";

const SUPPORTED_FORMATS = ["png", "jpg", "webp", "avif", "gif"];
const CONVERTER_FEATURES = [
  ["Format Switch", "Convert between PNG, JPG, WebP, AVIF, and GIF.", ArrowRightLeft],
  ["Batch Ready", "Drop multiple images and process them together.", ImagePlus],
  ["Quality Control", "Tune output compression for web-ready assets.", Settings2],
  ["ZIP Export", "Download converted batches together when ready.", FileDown],
];
const FORMAT_LABELS = {
  png: "PNG",
  jpg: "JPG",
  jpeg: "JPG",
  webp: "WebP",
  avif: "AVIF",
  gif: "GIF",
};

const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let index = 0;

  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }

  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
};

const parseConversion = (conversion) => {
  let [input = "png", output = "jpg"] = String(conversion || "png-to-jpg").split("-to-");
  input = input.toLowerCase();
  output = output.toLowerCase();

  // Normalize jpeg to jpg
  if (input === "jpeg") input = "jpg";
  if (output === "jpeg") output = "jpg";

  return {
    inputFormat: input,
    outputFormat: output,
  };
};

const detectImageFormat = (file) => {
  // Get MIME type
  const mimeType = file.type.toLowerCase();
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("jpeg") || mimeType.includes("jpg")) return "jpg";
  if (mimeType.includes("webp")) return "webp";
  if (mimeType.includes("avif")) return "avif";
  if (mimeType.includes("gif")) return "gif";
  if (mimeType.includes("heic")) return "jpg"; // Default to jpg for HEIC

  // Fallback to file extension
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (SUPPORTED_FORMATS.includes(ext)) return ext;
  if (ext === "jpeg") return "jpg";
  if (ext === "heic" || ext === "heif") return "jpg";

  return null;
};

const getOppositeFormat = (files) => {
  // Count format occurrences
  const formatCount = {};
  files.forEach((file) => {
    const fmt = file.detectedFormat;
    formatCount[fmt] = (formatCount[fmt] || 0) + 1;
  });

  // Find most common format
  const mostCommon = Object.keys(formatCount).reduce((a, b) =>
    formatCount[a] > formatCount[b] ? a : b
  );

  // Suggest opposite format
  const opposites = {
    png: "jpg",
    jpg: "png",
    webp: "png",
    avif: "png",
    gif: "png",
  };

  return opposites[mostCommon] || "jpg";
};

export default function ImageConverter({ conversion = "png-to-jpg" }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const { inputFormat: urlInputFormat, outputFormat: urlOutputFormat } = useMemo(
    () => parseConversion(conversion),
    [conversion],
  );

  const [files, setFiles] = useState([]);
  const [convertedFiles, setConvertedFiles] = useState([]);
  const [selectedOutputFormat, setSelectedOutputFormat] = useState(urlOutputFormat);
  const [quality, setQuality] = useState(86);
  const [resizeEnabled, setResizeEnabled] = useState(false);
  const [maxWidth, setMaxWidth] = useState("");
  const [maxHeight, setMaxHeight] = useState("");
  const [error, setError] = useState("");
  const [isConverting, setIsConverting] = useState(false);
  const [formatWarning, setFormatWarning] = useState("");
  const [conversionProgress, setConversionProgress] = useState(0);
  const [isBulkMode, setIsBulkMode] = useState(false);

  // Use URL-based format for input validation
  const inputFormat = urlInputFormat;
  const outputFormat = selectedOutputFormat;

  const inputLabel = FORMAT_LABELS[inputFormat] || inputFormat.toUpperCase();
  const outputLabel = FORMAT_LABELS[outputFormat] || outputFormat.toUpperCase();
  const seoContent = useMemo(
    () => getImageConverterSeo(inputLabel, outputLabel),
    [inputLabel, outputLabel],
  );
  const accepts = `image/${inputFormat === "jpg" ? "jpeg" : inputFormat},.${inputFormat}${inputFormat === "jpg" ? ",.jpeg" : ""},image/png,.png,image/jpeg,.jpg,.jpeg,image/webp,.webp,image/avif,.avif,image/gif,.gif,image/heic,.heic,image/heif,.heif`;
  const hasStarted = files.length > 0 || convertedFiles.length > 0 || isConverting;

  useEffect(() => {
    return () => {
      files.forEach((file) => {
        if (file.preview) URL.revokeObjectURL(file.preview);
      });
      convertedFiles.forEach((file) => {
        if (file.objectUrl) URL.revokeObjectURL(file.objectUrl);
      });
    };
  }, [files, convertedFiles]);

  const handleFiles = (fileList) => {
    setError("");
    setFormatWarning("");
    setConvertedFiles([]);
    setConversionProgress(0);

    const newFiles = Array.from(fileList).map((file) => {
      const detectedFormat = detectImageFormat(file);
      return {
        id: Math.random(),
        file,
        preview: URL.createObjectURL(file),
        detectedFormat: detectedFormat || urlInputFormat,
        status: "pending", // pending, converting, done, error
        errorMessage: "",
        convertedBlob: null,
        convertedName: "",
        stats: null,
      };
    });

    setFiles(newFiles);
    
    // Auto-detect opposite format when multiple files with mixed formats are uploaded
    if (newFiles.length > 0) {
      const suggestedFormat = getOppositeFormat(newFiles);
      setSelectedOutputFormat(suggestedFormat);
    }
    
    if (newFiles.length > 1) {
      setIsBulkMode(true);
    }
  };

  const removeFile = (fileId) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === fileId);
      if (file?.preview) URL.revokeObjectURL(file.preview);
      const updated = prev.filter((f) => f.id !== fileId);
      
      // Recalculate output format after removing file
      if (updated.length > 0) {
        const suggestedFormat = getOppositeFormat(updated);
        setSelectedOutputFormat(suggestedFormat);
      }
      
      return updated;
    });
    setConvertedFiles((prev) => {
      const idx = prev.findIndex((f) => f.id === fileId);
      if (idx !== -1 && prev[idx].objectUrl) URL.revokeObjectURL(prev[idx].objectUrl);
      return prev.filter((f) => f.id !== fileId);
    });
  };

  const updateFileFormat = (fileId, newFormat) => {
    if (SUPPORTED_FORMATS.includes(newFormat)) {
      setFiles((prev) => {
        const updated = prev.map((f) => (f.id === fileId ? { ...f, detectedFormat: newFormat } : f));
        // Auto-update output format based on new file formats
        if (updated.length > 0) {
          const suggestedFormat = getOppositeFormat(updated);
          setSelectedOutputFormat(suggestedFormat);
        }
        return updated;
      });
      setConvertedFiles([]);
    }
  };

  const handleOutputFormatChange = (newFormat) => {
    if (SUPPORTED_FORMATS.includes(newFormat)) {
      setSelectedOutputFormat(newFormat);
      setConvertedFiles([]);
      setError("");
    }
  };

  const convertSingleImage = async (fileObj) => {
    try {
      const form = new FormData();
      form.append("file", fileObj.file);
      form.append("inputFormat", fileObj.detectedFormat);
      form.append("outputFormat", outputFormat);
      form.append("quality", String(quality));
      if (resizeEnabled) {
        form.append("maxWidth", String(maxWidth || 0));
        form.append("maxHeight", String(maxHeight || 0));
      }

      const response = await fetch("/api/image-converter", {
        method: "POST",
        body: form,
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "Image conversion failed.");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") || "";
      const filename =
        disposition.match(/filename="([^"]+)"/)?.[1] ||
        `${fileObj.file.name.replace(/\.[^.]+$/, "")}.${outputFormat}`;

      return {
        id: fileObj.id,
        convertedBlob: blob,
        convertedName: filename,
        status: "done",
        stats: {
          originalSize: Number(response.headers.get("x-original-size")) || fileObj.file.size,
          convertedSize: blob.size,
          width: response.headers.get("x-width"),
          height: response.headers.get("x-height"),
          animatedInput: response.headers.get("x-animated-input") === "true",
          animationPreserved: response.headers.get("x-animation-preserved") === "true",
          transparencyRule: response.headers.get("x-transparency-rule"),
        },
      };
    } catch (error) {
      return {
        id: fileObj.id,
        status: "error",
        errorMessage: error.message,
      };
    }
  };

  const convertAllImages = async () => {
    if (files.length === 0) {
      setError("Upload at least one image to convert.");
      return;
    }

    if (!SUPPORTED_FORMATS.includes(outputFormat)) {
      setError("Invalid output format selected.");
      return;
    }

    setError("");
    setIsConverting(true);
    setConvertedFiles([]);
    setConversionProgress(0);

    const results = [];
    for (let i = 0; i < files.length; i++) {
      const result = await convertSingleImage(files[i]);
      results.push(result);
      setConversionProgress(Math.round(((i + 1) / files.length) * 100));
      
      // Update file status immediately
      setFiles((prev) =>
        prev.map((f) => (f.id === result.id ? { ...f, status: result.status } : f))
      );
    }

    setConvertedFiles(
      results.map((r) => ({
        ...r,
        objectUrl: r.convertedBlob ? URL.createObjectURL(r.convertedBlob) : null,
      }))
    );
    setConversionProgress(0);
    setIsConverting(false);
  };

  const downloadSingleFile = (convertedFile) => {
    if (!convertedFile.convertedBlob) return;
    const link = document.createElement("a");
    link.href = convertedFile.objectUrl;
    link.download = convertedFile.convertedName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const downloadAllFiles = async () => {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();

    convertedFiles.forEach((file) => {
      if (file.convertedBlob) {
        zip.file(file.convertedName, file.convertedBlob);
      }
    });

    const blob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `converted-images-${Date.now()}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const resetAll = () => {
    files.forEach((file) => {
      if (file.preview) URL.revokeObjectURL(file.preview);
    });
    convertedFiles.forEach((file) => {
      if (file.objectUrl) URL.revokeObjectURL(file.objectUrl);
    });
    setFiles([]);
    setConvertedFiles([]);
    setError("");
    setFormatWarning("");
    setConversionProgress(0);
    setIsBulkMode(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add("border-primary/40", "bg-primary/5");
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("border-primary/40", "bg-primary/5");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("border-primary/40", "bg-primary/5");
    handleFiles(e.dataTransfer.files || new FileList());
  };

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-slate-950">
      {false && !hasStarted && (
      <ToolPageHeader
        icon={ArrowRightLeft}
        label="Image Converter"
        title={`Convert ${inputLabel} to ${outputLabel}`}
        description="High-quality format conversion with smart web optimization."
        meta={
          <>
            <span className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600">
              Original resolution
            </span>
            <span className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600">
              Bulk ready
            </span>
          </>
        }
        action={
          <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-slate-200 p-1">
                <span className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-950">
                  {inputLabel}
                </span>
                <ArrowRightLeft className="mx-2 h-4 w-4 text-blue-600" />
                <span className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                  {outputLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Upload className="h-4 w-4" />
                Upload
              </button>
            </div>
        }
      >
        {formatWarning && (
          <div className="border-t border-amber-200/15 py-3 text-sm text-amber-100">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{formatWarning}</span>
            </div>
          </div>
        )}
      </ToolPageHeader>
      )}

      <section className={`mx-auto grid max-w-7xl gap-5 px-4 md:px-6 ${hasStarted ? "pt-10 md:pt-12 xl:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]" : "pt-12 md:pt-16 lg:grid-cols-[40%_60%]"}`}>
        {!hasStarted && (
          <div className="relative py-2 md:pr-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Browser-first converter
            </div>
            <h1 className="mt-6 max-w-2xl text-5xl font-medium leading-[0.92] text-slate-950 md:text-7xl">
              Convert images without export chaos.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              Convert {inputLabel} to {outputLabel}, tune web quality, preserve practical resolution, and download clean files.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {[inputLabel, outputLabel, "Bulk ready", "Quality control", "Web output"].map((item) => (
                <span key={item} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 backdrop-blur-xl sm:p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">Upload Images</h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload one or multiple images. Auto-detects format. Output will be {outputLabel}.
              </p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`group flex w-full flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed border-primary/20 bg-[#fbfaf7] p-6 text-center transition hover:border-primary/40 hover:bg-primary/5 ${hasStarted ? "min-h-72" : "min-h-[360px]"}`}
          >
            <span className="flex size-20 items-center justify-center rounded-3xl bg-primary/15 text-primary">
              <ImagePlus className="h-10 w-10" />
            </span>
            <span className="mt-5 text-2xl font-medium text-slate-950">Drop images to convert</span>
            <span className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Upload one or multiple files. Output will be {outputLabel}, with quality controls after upload.
            </span>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
              <Upload className="h-4 w-4" />
              Choose images
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={accepts}
            className="hidden"
            onChange={(event) => handleFiles(event.target.files || new FileList())}
          />

          {files.length > 0 && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-slate-700">
                  {files.length} file{files.length !== 1 ? "s" : ""} selected
                </h3>
                <span className="text-xs text-slate-500">
                  Total: {formatBytes(files.reduce((sum, f) => sum + f.file.size, 0))}
                </span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {files.map((fileObj) => (
                  <div
                    key={fileObj.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-100 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileImage className="h-4 w-4 flex-shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-950 truncate">{fileObj.file.name}</p>
                        <p className="text-xs text-slate-500">
                          {formatBytes(fileObj.file.size)}
                        </p>
                      </div>
                    </div>
                    <select
                      value={fileObj.detectedFormat}
                      onChange={(e) => updateFileFormat(fileObj.id, e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-950 outline-none transition focus:border-primary/40 sm:w-auto"
                      title="Change input format"
                    >
                      {SUPPORTED_FORMATS.map((fmt) => (
                        <option key={fmt} value={fmt}>
                          {FORMAT_LABELS[fmt] || fmt.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <div className="flex flex-shrink-0 items-center justify-end gap-2">
                      {fileObj.status === "done" && (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      )}
                      {fileObj.status === "converting" && (
                        <Loader2 className="h-5 w-5 text-cyan-400 animate-spin" />
                      )}
                      {fileObj.status === "error" && (
                        <AlertCircle className="h-5 w-5 text-red-400" />
                      )}
                      <button
                        onClick={() => removeFile(fileObj.id)}
                        className="p-1 hover:bg-slate-100 rounded transition"
                        title="Remove file"
                      >
                        <X className="h-4 w-4 text-slate-500 hover:text-red-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {hasStarted && (
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 backdrop-blur-xl sm:p-5">
          <div className="mb-5 flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-slate-950">Conversion Settings</h2>
          </div>

          <div className="space-y-5">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Output Format</span>
              <select
                value={outputFormat}
                onChange={(e) => handleOutputFormatChange(e.target.value)}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-950 outline-none transition focus:border-primary/40"
              >
                {SUPPORTED_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {FORMAT_LABELS[fmt] || fmt.toUpperCase()}
                  </option>
                ))}
              </select>
              <span className="mt-2 block text-xs text-slate-500">
                Choose your desired output format (PNG, JPG, WebP, AVIF, GIF)
              </span>
            </label>

            <label className="block">
              <span className="flex items-center justify-between text-sm font-medium text-slate-700">
                Web quality
                <span className="text-primary">{quality}%</span>
              </span>
              <input
                type="range"
                min="40"
                max="100"
                value={quality}
                onChange={(event) => setQuality(Number(event.target.value))}
                className="mt-3 w-full accent-primary"
              />
              <span className="mt-2 block text-xs text-slate-500">
                Higher keeps more detail. Default is balanced for fast loading.
              </span>
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-100 p-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={resizeEnabled}
                onChange={(event) => setResizeEnabled(event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Keep original resolution unless max size is enabled
            </label>

            {resizeEnabled && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-slate-600">
                  Max width
                  <input
                    type="number"
                    min="1"
                    value={maxWidth}
                    onChange={(event) => setMaxWidth(event.target.value)}
                    placeholder="Original"
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-slate-950 outline-none focus:border-primary/40"
                  />
                </label>
                <label className="block text-sm text-slate-600">
                  Max height
                  <input
                    type="number"
                    min="1"
                    value={maxHeight}
                    onChange={(event) => setMaxHeight(event.target.value)}
                    placeholder="Original"
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-slate-950 outline-none focus:border-primary/40"
                  />
                </label>
              </div>
            )}

            {outputFormat === "jpg" && (
              <div className="rounded-xl border border-amber-300/20 bg-amber-400/10 p-3 text-sm text-amber-100">
                JPG does not support transparency, so transparent pixels become a clean white background.
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-300/25 bg-red-500/10 p-3 text-sm text-red-100">
                {error}
              </div>
            )}

            {isConverting && (
              <div className="rounded-xl border border-primary/25 bg-primary/10 p-3 text-sm">
                <div className="mb-2 text-primary">Converting {conversionProgress}%</div>
                <div className="h-2 w-full rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${conversionProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={convertAllImages}
              disabled={files.length === 0 || isConverting}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isConverting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {isConverting ? `Converting (${conversionProgress}%)` : `Convert All to ${outputLabel}`}
            </button>
          </div>
        </div>
        )}
      </section>

      {!hasStarted && (
        <section className="mx-auto mt-8 max-w-7xl px-4 md:px-6">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-white/70 p-5">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                  Conversion workflow
                </p>
                <h2 className="mt-2 text-2xl font-medium text-slate-950">
                  Upload, choose format, convert, download.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-600">
                Built for web assets, product images, thumbnails, CMS uploads, and quick format cleanup.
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
              className="converter-feature-swiper !max-w-full !overflow-hidden"
            >
              {[...CONVERTER_FEATURES, ...CONVERTER_FEATURES].map(([title, copy, Icon], index) => (
                <SwiperSlide key={`${title}-${index}`} className="converter-feature-slide">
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

      {convertedFiles.length > 0 && (
        <section className="mx-auto mt-5 max-w-7xl px-4 md:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 backdrop-blur-xl">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Converted Results</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {convertedFiles.filter((f) => f.status === "done").length} of {convertedFiles.length} files converted
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                {convertedFiles.filter((f) => f.status === "done").length > 1 && (
                  <button
                    type="button"
                    onClick={downloadAllFiles}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    <FileDown className="h-4 w-4" />
                    Download All (ZIP)
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {convertedFiles.map((convertedFile) => {
                const file = files.find((f) => f.id === convertedFile.id);
                return (
                  <div
                    key={convertedFile.id}
                    className="flex flex-col rounded-xl border border-slate-200 bg-slate-100 overflow-hidden"
                  >
                    {convertedFile.status === "error" ? (
                      <div className="flex h-40 items-center justify-center bg-red-950/30 p-4 text-center">
                        <div>
                          <AlertCircle className="mx-auto mb-2 h-6 w-6 text-red-400" />
                          <p className="text-sm text-red-200">{convertedFile.errorMessage}</p>
                        </div>
                      </div>
                    ) : convertedFile.objectUrl ? (
                      <img
                        src={convertedFile.objectUrl}
                        alt={convertedFile.convertedName}
                        className="h-40 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-40 items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    )}

                    <div className="p-3">
                      <p className="truncate text-sm font-medium text-slate-950">{file?.file.name}</p>
                      {convertedFile.stats && (
                        <div className="mt-2 space-y-1 text-xs text-slate-500">
                          <div>
                            Original: {formatBytes(convertedFile.stats.originalSize)} →{" "}
                            {formatBytes(convertedFile.stats.convertedSize)}
                          </div>
                          {convertedFile.stats.width && (
                            <div>
                              Size: {convertedFile.stats.width} × {convertedFile.stats.height}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="mt-3 flex gap-2">
                        {convertedFile.status === "done" && (
                          <>
                            <button
                              onClick={() => downloadSingleFile(convertedFile)}
                              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </button>
                          </>
                        )}
                        {convertedFile.status === "error" && (
                          <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-500/20 px-3 py-2 text-xs font-semibold text-red-200 flex-1">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Failed
                          </span>
                        )}
                        {convertedFile.status === "converting" && (
                          <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Converting
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
      <div className="bg-white">
        <ToolSeoContent {...seoContent} />
      </div>
      <style jsx global>{`
        .converter-feature-swiper .swiper-wrapper {
          align-items: stretch;
          display: flex;
          transition-timing-function: linear !important;
        }

        .converter-feature-swiper .swiper-slide {
          flex-shrink: 0;
          height: auto;
        }

        .converter-feature-swiper .converter-feature-slide {
          width: calc((100% - 18px) / 2) !important;
        }

        @media (min-width: 640px) {
          .converter-feature-swiper .converter-feature-slide {
            width: calc((100% - 36px) / 3) !important;
          }
        }

        @media (min-width: 1024px) {
          .converter-feature-swiper .converter-feature-slide {
            width: calc((100% - 54px) / 4) !important;
          }
        }
      `}</style>
    </main>
  );
}
