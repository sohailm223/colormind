"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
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
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import GlobalFileDropOverlay from "@/components/tools/GlobalFileDropOverlay";
import { getImageConverterSeo } from "@/data/toolSeo";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";
import FeatureWorkflow from "@/components/FeatureWorkflow";
import {toolWorkflows} from "@/data/toolWorkflows";


const SUPPORTED_FORMATS = ["png", "jpg", "webp", "avif", "gif"];
const SUPPORTED_INPUT_FORMATS = [...SUPPORTED_FORMATS, "heic", "heif"];
const CONVERTER_FEATURES = [
  ["Format Switch", "Convert HEIC and HEIF inputs to PNG, JPG, WebP, AVIF, or GIF.", ArrowRightLeft],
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
  heic: "HEIC",
  heif: "HEIF",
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
  const mimeType = String(file?.type || "").toLowerCase();
  if (mimeType.includes("heic")) return "heic";
  if (mimeType.includes("heif")) return "heif";
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("jpeg") || mimeType.includes("jpg")) return "jpg";
  if (mimeType.includes("webp")) return "webp";
  if (mimeType.includes("avif")) return "avif";
  if (mimeType.includes("gif")) return "gif";

  const ext = String(file?.name || "").split(".").pop()?.toLowerCase();
  if (SUPPORTED_INPUT_FORMATS.includes(ext)) return ext;
  if (ext === "jpeg") return "jpg";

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
    heic: "jpg",
    heif: "jpg",
  };

  return opposites[mostCommon] || "jpg";
};

export default function ImageConverter({ conversion = "png-to-jpg", children, lockConversion = false, showPageHeading = false }) {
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

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);
  const [isConverting, setIsConverting] = useState(false);
  const [formatWarning, setFormatWarning] = useState("");
  const [conversionProgress, setConversionProgress] = useState(0);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPreparingFiles, setIsPreparingFiles] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState(null);
  const filesRef = useRef([]);
  const convertedFilesRef = useRef([]);
  const dragDepthRef = useRef(0);

  // Use URL-based format for input validation
  const inputFormat = urlInputFormat;
  const outputFormat = selectedOutputFormat;

  const inputLabel = FORMAT_LABELS[inputFormat] || inputFormat.toUpperCase();
  const outputLabel = FORMAT_LABELS[outputFormat] || outputFormat.toUpperCase();
  const seoContent = useMemo(
    () => getImageConverterSeo(inputLabel, outputLabel, conversion),
    [conversion, inputLabel, outputLabel],
  );
  const accepts = lockConversion
    ? `image/${inputFormat === "jpg" ? "jpeg" : inputFormat},.${inputFormat}${inputFormat === "jpg" ? ",.jpeg" : ""}`
    : "image/png,.png,image/jpeg,.jpg,.jpeg,image/webp,.webp,image/avif,.avif,image/gif,.gif,image/heic,.heic,image/heif,.heif";
  const hasStarted = files.length > 0 || convertedFiles.length > 0 || isConverting || isPreparingFiles;
  const convertedDoneCount = convertedFiles.filter((file) => file.status === "done").length;
  const failedCount = convertedFiles.filter((file) => file.status === "error").length;
  const totalInputSize = files.reduce((sum, item) => sum + item.file.size, 0);
  const totalConvertedSize = convertedFiles.reduce(
    (sum, item) => sum + (item.convertedBlob?.size || 0),
    0,
  );
  const projectedOutputSize = Math.round(
    totalInputSize * (outputFormat === "png" ? 1.05 : outputFormat === "avif" ? 0.48 : outputFormat === "webp" ? 0.58 : 0.72) * (0.55 + quality / 200),
  );
  const selectedFile = files.find((file) => file.id === selectedFileId) || files[0] || null;
  const selectedConvertedFile = selectedFile
    ? convertedFiles.find((file) => file.id === selectedFile.id)
    : null;

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    convertedFilesRef.current = convertedFiles;
  }, [convertedFiles]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((file) => {
        if (file.preview) URL.revokeObjectURL(file.preview);
      });
      convertedFilesRef.current.forEach((file) => {
        if (file.objectUrl) URL.revokeObjectURL(file.objectUrl);
      });
    };
  }, []);

  const handleFiles = (fileList) => {
    setIsPreparingFiles(true);
    setError("");
    setFormatWarning("");
    setConvertedFiles((prev) => {
      prev.forEach((file) => {
        if (file.objectUrl) URL.revokeObjectURL(file.objectUrl);
      });
      return [];
    });
    setConversionProgress(0);

    const detectedFiles = Array.from(fileList || []).filter((file) => detectImageFormat(file));
    const pickedFiles = lockConversion
      ? detectedFiles.filter((file) => detectImageFormat(file) === inputFormat)
      : detectedFiles;

    if (!pickedFiles.length) {
      setError(lockConversion
        ? `Upload ${inputLabel} images on this ${inputLabel} to ${FORMAT_LABELS[urlOutputFormat]} page.`
        : "Upload PNG, JPG, WebP, AVIF, GIF, HEIC, or HEIF images.");
      setIsPreparingFiles(false);
      return;
    }

    trackEvent("file_upload_selected", {
      tool_slug: "image-converter",
      file_count: pickedFiles.length,
      total_bytes: pickedFiles.reduce((sum, file) => sum + file.size, 0),
      output_format: selectedOutputFormat,
    });

    const newFiles = pickedFiles.map((file) => {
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

    const mergedFiles = [...filesRef.current, ...newFiles];
    setFiles(mergedFiles);
    setSelectedFileId((current) => current || newFiles[0]?.id || mergedFiles[0]?.id || null);
    
    // The hub adapts to mixed uploads. Dedicated landing pages retain the
    // conversion named in their URL so their tool state matches their SEO intent.
    if (!lockConversion && mergedFiles.length > 0) {
      const suggestedFormat = getOppositeFormat(mergedFiles);
      setSelectedOutputFormat(suggestedFormat);
    }
    
    if (mergedFiles.length > 1) {
      setIsBulkMode(true);
    }
    window.setTimeout(() => setIsPreparingFiles(false), 350);
  };

  useEffect(() => {
    const hasDraggedFiles = (event) =>
      Array.from(event.dataTransfer?.types || []).includes("Files");

    const onWindowDragEnter = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepthRef.current += 1;
      setIsDragging(true);
    };

    const onWindowDragOver = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    };

    const onWindowDragLeave = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setIsDragging(false);
    };

    const onWindowDrop = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepthRef.current = 0;
      setIsDragging(false);
      if (event.dataTransfer?.files?.length) handleFiles(event.dataTransfer.files);
    };

    window.addEventListener("dragenter", onWindowDragEnter);
    window.addEventListener("dragover", onWindowDragOver);
    window.addEventListener("dragleave", onWindowDragLeave);
    window.addEventListener("drop", onWindowDrop);

    return () => {
      window.removeEventListener("dragenter", onWindowDragEnter);
      window.removeEventListener("dragover", onWindowDragOver);
      window.removeEventListener("dragleave", onWindowDragLeave);
      window.removeEventListener("drop", onWindowDrop);
    };
  }, []);

  const removeFile = (fileId) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === fileId);
      if (file?.preview) URL.revokeObjectURL(file.preview);
      const updated = prev.filter((f) => f.id !== fileId);
      setSelectedFileId((current) => {
        if (current !== fileId) return current;
        return updated[0]?.id || null;
      });
      
      // Recalculate output format after removing file
      if (!lockConversion && updated.length > 0) {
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
    if (SUPPORTED_INPUT_FORMATS.includes(newFormat)) {
      setFiles((prev) => {
        const updated = prev.map((f) => (f.id === fileId ? { ...f, detectedFormat: newFormat } : f));
        // Auto-update output format based on new file formats
        if (!lockConversion && updated.length > 0) {
          const suggestedFormat = getOppositeFormat(updated);
          setSelectedOutputFormat(suggestedFormat);
        }
        return updated;
      });
      setConvertedFiles((prev) => {
        prev.forEach((file) => {
          if (file.objectUrl) URL.revokeObjectURL(file.objectUrl);
        });
        return [];
      });
    }
  };

  const handleOutputFormatChange = (newFormat) => {
    if (SUPPORTED_FORMATS.includes(newFormat)) {
      setSelectedOutputFormat(newFormat);
      setConvertedFiles((prev) => {
        prev.forEach((file) => {
          if (file.objectUrl) URL.revokeObjectURL(file.objectUrl);
        });
        return [];
      });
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

  const retrySingleImage = async (fileObj) => {
    if (!fileObj) return;
    setConvertedFiles((current) => current.map((item) => (
      item.id === fileObj.id ? { id: fileObj.id, status: "converting" } : item
    )));
    const result = await convertSingleImage(fileObj);
    if (result.convertedBlob) result.objectUrl = URL.createObjectURL(result.convertedBlob);
    setConvertedFiles((current) => current.map((item) => (
      item.id === fileObj.id ? result : item
    )));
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
    setConvertedFiles((prev) => {
      prev.forEach((file) => {
        if (file.objectUrl) URL.revokeObjectURL(file.objectUrl);
      });
      return [];
    });
    setConversionProgress(0);

    const results = [];
    for (let i = 0; i < files.length; i++) {
      setFiles((prev) =>
        prev.map((f) => (f.id === files[i].id ? { ...f, status: "converting" } : f))
      );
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
    rememberToolHistory("image-converter", {
      label: convertedFile.convertedName,
      format: selectedOutputFormat,
      resultSize: convertedFile.convertedBlob.size,
    });
    trackEvent("tool_result_downloaded", {
      tool_slug: "image-converter",
      file_count: 1,
      result_bytes: convertedFile.convertedBlob.size,
      output_format: selectedOutputFormat,
    });
  };

  const downloadAllFiles = async () => {
    const readyFiles = convertedFiles.filter((file) => file.convertedBlob);
    if (!readyFiles.length) return;

    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();

    readyFiles.forEach((file) => {
      zip.file(file.convertedName, file.convertedBlob);
    });

    const blob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `converted-images-${Date.now()}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    rememberToolHistory("image-converter", {
      label: "Converted image batch",
      fileCount: readyFiles.length,
      format: "zip",
      resultSize: blob.size,
    });
    trackEvent("tool_result_downloaded", {
      tool_slug: "image-converter",
      file_count: readyFiles.length,
      result_bytes: blob.size,
      output_format: selectedOutputFormat,
    });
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
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <main className="relative bg-[#f6f3ee] min-h-screen text-slate-950">
      <GlobalFileDropOverlay
        active={isDragging && !isPreparingFiles && !isConverting}
        uploading={isPreparingFiles || isConverting}
        progress={isConverting ? conversionProgress : 72}
        title="Drop images anywhere"
        subtitle="Release to add images to the converter."
        uploadTitle={isConverting ? "Converting images" : "Preparing images"}
        uploadSubtitle={isConverting ? `Converting your batch to ${outputLabel}.` : "Reading image formats and adding them to your batch."}
      />
      <section
        className={`grid gap-5 px-4 md:px-6 ${
          hasStarted
            ? "max-w-none pb-28 pt-4 md:pt-5 lg:grid-cols-[300px_minmax(0,1fr)_360px] xl:grid-cols-[340px_minmax(0,1fr)_400px]"
            : "mx-auto max-w-[1300px] pb-8 pt-4 md:pt-6 lg:grid-cols-1"
        }`}
      >
        {!showPageHeading && <h1 className="sr-only">Convert {inputLabel} to {outputLabel}, free</h1>}
        {showPageHeading && (
          <div className="order-1 mx-auto w-full max-w-[1120px] pt-4 md:pt-8 lg:col-span-full">
            <p className="font-highlight text-xs uppercase tracking-[0.22em] text-primary">Free image conversion</p>
            <h1 className="mt-3 font-heading text-[clamp(2.25rem,5vw,4rem)] font-normal leading-[0.98] tracking-[-0.035em] text-slate-950">
              {inputLabel} to {FORMAT_LABELS[urlOutputFormat]} Converter
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Upload {inputLabel} files, convert them to {FORMAT_LABELS[urlOutputFormat]}, and download the finished images in one batch.
            </p>
          </div>
        )}
        <div className={`order-2 ${hasStarted ? "rounded-2xl border border-slate-200 bg-white/90 p-4 backdrop-blur-xl sm:p-5 lg:sticky lg:top-5 lg:col-start-1 lg:row-start-1 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto" : lockConversion ? "contents" : "overflow-hidden rounded-[1.65rem] border border-slate-950 bg-white p-0 shadow-[6px_7px_0_#181818]"}`}>
          {!hasStarted ? (
            <>
              {!lockConversion && <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    {lockConversion ? `${inputLabel} to ${FORMAT_LABELS[urlOutputFormat]} workspace` : "Image conversion workspace"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {lockConversion ? `Only ${inputLabel} files are accepted on this page.` : "Choose a source image and export format."}
                  </p>
                </div>
                <span className="hidden items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-[15px] font-semibold text-primary sm:inline-flex">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  Ready to convert
                </span>
              </div>}

              <div className={lockConversion ? "mx-auto w-full max-w-[1180px]" : "p-6 md:p-8"}>
                <div className="grid gap-5">
                  <div className={`grid gap-5 ${lockConversion ? "converter-dedicated-grid" : "md:grid-cols-2"}`}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`group flex min-h-[340px] w-full flex-col items-center justify-center rounded-[1.65rem] border border-dashed p-8 text-center transition ${
                        isDragging
                          ? "scale-[1.01] border-primary bg-primary/10"
                          : "border-slate-950/65 bg-[#f8f7f2] hover:border-primary hover:bg-white"
                      }`}
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-[1.15rem] border border-slate-950 bg-primary text-white shadow-[4px_5px_0_#111] transition group-hover:scale-105">
                        <ImagePlus className="h-7 w-7" />
                      </span>
                      <span className="mt-6 text-2xl font-semibold text-slate-950">
                        {lockConversion ? `Drop ${inputLabel} images to convert` : "Drop images to convert"}
                      </span>
                      <span className="mt-3 text-base leading-7 text-slate-500">or choose files from your device</span>
                      <span className="mt-2 text-[15px] font-medium text-slate-500">
                        {lockConversion
                          ? `${inputLabel} input only · up to 24 MB each`
                          : "PNG, JPG, WebP, AVIF, GIF, HEIC and HEIF input · up to 24 MB each"}
                      </span>
                      <span className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-white">
                        <Upload className="h-5 w-5" />
                        Choose images
                      </span>
                    </button>
                  </div>

                  <div className="rounded-[1.65rem] border border-slate-950 bg-white p-5 text-left shadow-[4px_5px_0_#181818]">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Output format</p>
                    {lockConversion ? (
                      <div className="flex h-14 items-center rounded-2xl border border-primary/30 bg-primary px-6 text-lg font-semibold text-white">
                        {FORMAT_LABELS[urlOutputFormat]} output
                      </div>
                    ) : (
                      <div className="grid overflow-hidden rounded-2xl border border-primary/30 bg-white sm:grid-cols-4">
                        {["jpg", "png", "webp", "avif"].map((format) => (
                          <button
                            key={format}
                            type="button"
                            onClick={() => setSelectedOutputFormat(format)}
                            className={`h-14 text-lg font-semibold transition ${
                              outputFormat === format
                                ? "bg-primary text-white"
                                : "text-slate-950 hover:bg-primary/10"
                            }`}
                          >
                            {FORMAT_LABELS[format]}
                          </button>
                        ))}
                      </div>
                    )}
                    <p className="mt-3 text-[15px] font-medium text-primary">
                      {lockConversion ? `Converts ${inputLabel} to ${FORMAT_LABELS[urlOutputFormat]}` : "Best for web"}
                    </p>
                    <div className="mt-6 border-t border-slate-200 pt-5">
                      <div className="flex items-end justify-between gap-4">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Quality</p>
                        <span className="text-3xl font-semibold leading-none text-slate-950">{quality}%</span>
                      </div>
                      <div className="flex items-center gap-5">
                        <input
                          type="range"
                          min="30"
                          max="100"
                          value={quality}
                          onChange={(event) => setQuality(+event.target.value)}
                          className="h-3 w-full cursor-pointer appearance-none rounded-full"
                          style={{
                            background: `linear-gradient(to right, var(--brand-primary) 0%, var(--brand-primary) ${quality}%, rgba(15,23,42,0.12) ${quality}%, rgba(15,23,42,0.12) 100%)`,
                          }}
                          aria-label="Conversion quality"
                        />
                      </div>
                      <p className="mt-3 text-[15px] text-slate-500">Keeps images clear while reducing file size.</p>
                    </div>
                    <div className="mt-6 border-t border-slate-200 pt-5">
                      <span className="block rounded-xl bg-[#f3f0e8] px-4 py-3 text-center text-sm font-medium text-slate-600">Add images to begin converting</span>
                    </div>
                  </div>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                aria-label="Choose images to convert"
                multiple
                accept={accepts}
                className="hidden"
                onChange={(event) => {
                  handleFiles(event.target.files);
                  event.target.value = "";
                }}
              />
            </>
          ) : (
            <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl text-slate-950">
                {hasStarted && <ImagePlus className="h-5 w-5 text-primary" />}
                {hasStarted ? "Image Upload" : "Upload Images"}
              </h2>
              <p className="mt-1 text-[15px] text-slate-500">
                {hasStarted
                  ? `Add more images anytime. New uploads keep your current batch.`
                  : `Upload one or multiple images. Auto-detects format. Output will be ${outputLabel}.`}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          {hasStarted && (
            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[15px] text-slate-500">Original</p>
                <p className="mt-2 text-lg font-semibold text-slate-950">{formatBytes(totalInputSize)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-emerald-50 p-3">
                <p className="text-[15px] text-emerald-700">Converted</p>
                <p className="mt-2 text-lg font-semibold text-primary">{formatBytes(totalConvertedSize)}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`group flex w-full flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed p-6 text-center transition ${
              isDragging
                ? "border-primary/50 bg-primary/10"
                : "border-primary/20 bg-[#fbfaf7] hover:border-primary/40 hover:bg-primary/5"
            } ${hasStarted ? "min-h-48" : "min-h-[360px]"}`}
          >
            <span className={`${hasStarted ? "size-14 rounded-2xl" : "size-20 rounded-3xl"} flex items-center justify-center bg-primary/15 text-primary`}>
              <ImagePlus className={hasStarted ? "h-7 w-7" : "h-10 w-10"} />
            </span>
            <span className={`${hasStarted ? "mt-4 text-lg" : "mt-5 text-2xl"} font-medium text-slate-950`}>Drop images to convert</span>
            <span className="mt-2 max-w-md text-[15px] leading-relaxed text-slate-500">
              Upload one or multiple files. Output will be {outputLabel}, with quality controls after upload.
            </span>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-[15px] font-semibold text-white">
              <Upload className="h-4 w-4" />
              Choose images
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            aria-label="Add images to convert"
            multiple
            accept={accepts}
            className="hidden"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />

          {files.length > 0 && (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between text-[15px]">
                <span className="font-semibold uppercase tracking-wide text-slate-700">
                  {files.length} selected
                </span>
                <span className="text-slate-500">{formatBytes(totalInputSize)}</span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {files.slice(0, 8).map((fileObj) => {
                  const convertedPreview = convertedFiles.find((item) => item.id === fileObj.id)?.objectUrl;
                  const isHeic = ["heic", "heif"].includes(fileObj.detectedFormat);
                  return (
                    <button
                      key={fileObj.id}
                      type="button"
                      onClick={() => setSelectedFileId(fileObj.id)}
                      className={`relative aspect-square overflow-hidden rounded-xl border transition ${
                        selectedFile?.id === fileObj.id
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-white hover:border-primary/40"
                      }`}
                      aria-label={`Select ${fileObj.file.name}`}
                    >
                      {isHeic && !convertedPreview ? (
                        <span className="flex h-full w-full flex-col items-center justify-center gap-1 bg-primary/10 text-primary">
                          <FileImage className="h-6 w-6" />
                          <span className="text-[15px] font-semibold">{FORMAT_LABELS[fileObj.detectedFormat]}</span>
                        </span>
                      ) : (
                        <Image
                          src={convertedPreview || fileObj.preview}
                          alt={`${fileObj.file.name} preview`}
                          width={160}
                          height={160}
                          sizes="64px"
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {files.length > 8 && (
                <p className="mt-2 text-[15px] font-semibold text-slate-500">
                  +{files.length - 8} more in center panel
                </p>
              )}
            </div>
          )}
            </>
          )}
        </div>

        {hasStarted && (
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white/90 p-4 backdrop-blur-xl sm:p-5 lg:col-start-2 lg:row-start-1">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[15px] font-semibold uppercase tracking-[0.18em] text-primary">
                Selected image
              </p>
              <h2 className="mt-1 text-xl text-slate-950">
                {selectedFile ? selectedFile.file.name : "Choose an image"}
              </h2>
              <p className="mt-1 text-[15px] text-slate-500">
                Review the selected file, change its detected input format, remove it, or download its converted result.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-[15px] font-semibold uppercase tracking-[0.12em] text-slate-600">
              <FileImage className="h-3.5 w-3.5 text-primary" />
              {files.length} image{files.length !== 1 ? "s" : ""}
            </div>
          </div>

          {selectedFile && (
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
              <div className="min-w-0">
                <div className="relative overflow-hidden rounded-[1.35rem] border border-slate-200 bg-[#f6f3ee] p-3">
                  <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
                    <span className="rounded-full bg-slate-950/80 px-3 py-1.5 text-[15px] font-semibold text-white backdrop-blur">
                      {FORMAT_LABELS[selectedFile.detectedFormat] || selectedFile.detectedFormat.toUpperCase()} input
                    </span>
                    <span className="rounded-full bg-primary/90 px-3 py-1.5 text-[15px] font-semibold text-white backdrop-blur">
                      {outputLabel} output
                    </span>
                  </div>
                  <div className="flex min-h-[360px] items-center justify-center rounded-2xl bg-white">
                    {["heic", "heif"].includes(selectedFile.detectedFormat) && !selectedConvertedFile?.objectUrl ? (
                      <div className="flex min-h-[360px] w-full flex-col items-center justify-center gap-3 rounded-2xl bg-primary/[0.04] px-6 text-center">
                        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
                          <FileImage className="h-8 w-8" />
                        </span>
                        <p className="text-lg font-semibold text-slate-950">
                          {FORMAT_LABELS[selectedFile.detectedFormat]} image selected
                        </p>
                        <p className="max-w-md text-[15px] leading-6 text-slate-500">
                          This browser may not preview HEIC files directly. Convert it to see the result here.
                        </p>
                      </div>
                    ) : (
                      <Image
                        src={selectedConvertedFile?.objectUrl || selectedFile.preview}
                        alt={selectedFile.file.name}
                        width={1200}
                        height={800}
                        sizes="(max-width: 1024px) 100vw, 720px"
                        unoptimized
                        className="max-h-[560px] w-full rounded-xl object-contain"
                      />
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[15px] font-semibold text-slate-500">Original size</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950">{formatBytes(selectedFile.file.size)}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[15px] font-semibold text-slate-500">Converted size</p>
                    <p className="mt-1 text-lg font-semibold text-primary">
                      {selectedConvertedFile?.convertedBlob ? formatBytes(selectedConvertedFile.convertedBlob.size) : "Not ready"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[15px] font-semibold text-slate-500">Status</p>
                    <p className="mt-1 text-lg font-semibold text-slate-950 capitalize">{selectedFile.status}</p>
                  </div>
                </div>
              </div>

              <aside className="min-w-0">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <label className="block">
                    <span className="text-[15px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Change input format
                    </span>
                    <select
                      value={selectedFile.detectedFormat}
                      onChange={(event) => updateFileFormat(selectedFile.id, event.target.value)}
                      className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-semibold text-slate-950 outline-none transition focus:border-primary/40"
                    >
                      {SUPPORTED_INPUT_FORMATS.map((fmt) => (
                        <option key={fmt} value={fmt}>
                          {FORMAT_LABELS[fmt] || fmt.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="mt-4 space-y-2 text-[15px] text-slate-600">
                    <div className="flex justify-between gap-3">
                      <span>Converts to</span>
                      <strong className="text-slate-950">{outputLabel}</strong>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span>Quality</span>
                      <strong className="text-slate-950">{quality}%</strong>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span>Estimated batch output</span>
                      <strong className="text-slate-950">{totalInputSize ? `~${formatBytes(projectedOutputSize)}` : "—"}</strong>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span>Resize</span>
                      <strong className="text-slate-950">{resizeEnabled ? "Enabled" : "Original"}</strong>
                    </div>
                  </div>

                  {selectedConvertedFile?.status === "error" && (
                    <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[15px] font-semibold text-red-700">
                      {selectedConvertedFile.errorMessage}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => removeFile(selectedFile.id)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-100 bg-white px-3 py-3 text-[15px] font-semibold text-red-500 transition hover:bg-red-50"
                    >
                      <X className="h-4 w-4" />
                      Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => selectedConvertedFile && downloadSingleFile(selectedConvertedFile)}
                      disabled={selectedConvertedFile?.status !== "done"}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-3 text-[15px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </button>
                  </div>
                </div>

                <div className="mt-4 max-h-[320px] space-y-2 overflow-y-auto pr-1">
                  {files.map((fileObj) => {
                    const converted = convertedFiles.find((file) => file.id === fileObj.id);
                    return (
                      <button
                        key={fileObj.id}
                        type="button"
                        onClick={() => setSelectedFileId(fileObj.id)}
                        className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left transition ${
                          selectedFile.id === fileObj.id
                            ? "border-primary bg-primary/5"
                            : "border-slate-200 bg-white hover:border-primary/30"
                        }`}
                      >
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {["heic", "heif"].includes(fileObj.detectedFormat) && !converted?.objectUrl ? (
                            <span className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-primary/10 text-primary">
                              <FileImage className="h-5 w-5" />
                              <span className="text-[15px] font-semibold">{FORMAT_LABELS[fileObj.detectedFormat]}</span>
                            </span>
                          ) : (
                            <Image
                              src={converted?.objectUrl || fileObj.preview}
                              alt={`${fileObj.file.name} thumbnail`}
                              width={48}
                              height={48}
                              sizes="48px"
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold text-slate-950">{fileObj.file.name}</span>
                          <span className="mt-1 flex items-center gap-2 text-[15px] text-slate-500">
                            {fileObj.status === "converting" && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />}
                            {fileObj.status === "done" && <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                            {fileObj.status === "error" && <AlertCircle className="h-3.5 w-3.5 text-red-500" />}
                            {FORMAT_LABELS[fileObj.detectedFormat] || fileObj.detectedFormat.toUpperCase()} to {outputLabel}
                            {converted?.convertedBlob ? ` - ${formatBytes(converted.convertedBlob.size)}` : ""}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>
          )}
        </div>
        )}

        {hasStarted && (
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:p-5 lg:sticky lg:top-5 lg:col-start-3 lg:row-start-1 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
          <div className="mb-5 flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-primary" />
            <h2 className="text-xl text-slate-950">Conversion Settings</h2>
          </div>

          <div className="space-y-5">
            <label className="block">
              <span className="text-[15px] font-medium text-slate-700">Output Format</span>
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
              <span className="mt-2 block text-[15px] text-slate-500">
                Choose an output format (PNG, JPG, WebP, AVIF, GIF). HEIC and HEIF are supported as inputs.
              </span>
            </label>

            <label className="block">
              <span className="flex items-center justify-between text-[15px] font-medium text-slate-700">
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
              <span className="mt-2 block text-[15px] text-slate-500">
                Higher keeps more detail. Default is balanced for fast loading.
              </span>
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-100 p-3 text-[15px] text-slate-700">
              <input
                type="checkbox"
                checked={resizeEnabled}
                onChange={(event) => setResizeEnabled(event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Enable max dimensions
            </label>

            {resizeEnabled && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-[15px] text-slate-600">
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
                <label className="block text-[15px] text-slate-600">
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
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[15px] text-amber-800">
                JPG does not support transparency, so transparent pixels become a clean white background.
              </div>
            )}


            {isConverting && (
              <div className="rounded-xl border border-primary/25 bg-primary/10 p-3 text-[15px]">
                <div className="mb-2 text-primary">Converting {conversionProgress}%</div>
                <div className="h-2 w-full rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${conversionProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[15px] text-slate-600">
              Use the fixed action bar below to convert, reset, or download the full batch.
            </div>
          </div>
        </div>
        )}

      </section>

      {hasStarted && (
        <div className="fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[70] bg-white/95 px-3 py-3 shadow-[0_-18px_55px_rgba(15,23,42,0.10)] backdrop-blur md:bottom-0">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 sm:grid-cols-[150px_1fr_1fr]">
            <button
              type="button"
              onClick={resetAll}
              className="hidden rounded-xl bg-[#efede6] px-4 py-3 text-[15px] font-semibold text-slate-700 transition hover:bg-primary/10 sm:block"
            >
              Reset All
            </button>
            <button
              type="button"
              onClick={convertAllImages}
              disabled={files.length === 0 || isConverting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-[15px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isConverting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {isConverting ? `Converting (${conversionProgress}%)` : `Convert All to ${outputLabel}`}
            </button>
            <button
              type="button"
              onClick={downloadAllFiles}
              disabled={convertedDoneCount === 0}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[15px] font-semibold transition ${
                convertedDoneCount > 0
                  ? "bg-slate-950 text-white hover:bg-primary"
                  : "cursor-not-allowed bg-slate-100 text-slate-400"
              }`}
            >
              <FileDown className="h-4 w-4" />
              Download All {convertedDoneCount ? `(${convertedDoneCount})` : ""}
            </button>
          </div>
        </div>
      )}

      {!hasStarted && (
        <section className="mx-auto mt-8 max-w-7xl px-4 md:px-6">
          <FeatureWorkflow
            {...toolWorkflows.imageConverter}
          />

        </section>
      )}

      {false && convertedFiles.length > 0 && (
        <section className="mx-auto mt-5 max-w-7xl px-4 md:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 backdrop-blur-xl">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl text-slate-950">Converted Results</h2>
                <p className="mt-1 text-[15px] text-slate-500">
                  {convertedFiles.filter((f) => f.status === "done").length} of {convertedFiles.length} files converted
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                {convertedFiles.filter((f) => f.status === "done").length > 1 && (
                  <button
                    type="button"
                    onClick={downloadAllFiles}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-[15px] font-semibold text-white transition hover:opacity-90"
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
                          <p className="text-[15px] text-red-200">{convertedFile.errorMessage}</p>
                        </div>
                      </div>
                    ) : convertedFile.objectUrl ? (
                      <Image
                        src={convertedFile.objectUrl}
                        alt={convertedFile.convertedName}
                        width={640}
                        height={400}
                        sizes="(max-width: 768px) 100vw, 320px"
                        unoptimized
                        className="h-40 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-40 items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    )}

                    <div className="p-3">
                      <p className="truncate text-[15px] font-medium text-slate-950">{file?.file.name}</p>
                      {convertedFile.stats && (
                        <div className="mt-2 space-y-1 text-[15px] text-slate-500">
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
                              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-3 py-2 text-[15px] font-semibold text-white transition hover:opacity-90"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </button>
                          </>
                        )}
                        {convertedFile.status === "error" && (
                          <button
                            type="button"
                            onClick={() => retrySingleImage(file)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-red-500/20 px-3 py-2 text-[15px] font-semibold text-red-100 transition hover:bg-red-500/30"
                          >
                            <AlertCircle className="h-3.5 w-3.5" />
                            Retry
                          </button>
                        )}
                        {convertedFile.status === "converting" && (
                          <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary/10 px-3 py-2 text-[15px] font-semibold text-primary">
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
      {!hasStarted ? (
        <>
          <div className="bg-[#f6f3ee] py-12">
            <ToolSeoContent {...seoContent} includeStructuredData={false} />
          </div>
          {children}
        </>
      ) : null}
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
