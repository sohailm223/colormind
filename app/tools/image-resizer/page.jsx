"use client";

import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import JSZip from "jszip";
import {
  Upload,
  Download,
  RotateCw,
  Maximize2,
  Minimize2,
  Package,
  Palette,
  FileImage,
  Sparkles,
  Lock,
  Unlock,
  Images,
  Zap,
  ChevronRight,
  CheckCircle2,
  Link2,
  Loader2,
  X,
} from "lucide-react";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import GlobalFileDropOverlay from "@/components/tools/GlobalFileDropOverlay";
import { TOOL_SEO } from "@/data/toolSeo";
import { saveImageHandoff } from "@/lib/browserImageHandoff";
import { imageUrlToFile } from "@/lib/imageUrlToFile";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";
import PageTitleHeader from "@/components/PageTitleHeader";
const InternalToolsLinks = dynamic(
  () => import("@/components/InternalToolsLinks"),
  { loading: () => null }
);

const SUPPORTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const RESIZER_TO_OPTIMIZER_KEY = "colormind-resized-images-v1";
const OUTPUT_FORMATS = [
  { value: "jpg", label: "JPG", mime: "image/jpeg", ext: "jpg" },
  { value: "png", label: "PNG", mime: "image/png", ext: "png" },
  { value: "webp", label: "WebP", mime: "image/webp", ext: "webp" },
];

const clampDimension = (value, fallback) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(16, Math.min(6000, Math.round(parsed)));
};

const outputFormatToMime = (format) =>
  OUTPUT_FORMATS.find((item) => item.value === format)?.mime || "image/png";

const outputFormatToExtension = (format) =>
  OUTPUT_FORMATS.find((item) => item.value === format)?.ext || "png";

const getExportName = (name, format, fallbackIndex = 1) => {
  const safeName = name || `image-${fallbackIndex}.png`;
  const extension = outputFormatToExtension(format);
  return /\.[^.]+$/.test(safeName)
    ? safeName.replace(/\.[^.]+$/, `.${extension}`)
    : `${safeName}.${extension}`;
};

const canvasToBlob = (canvas, format) =>
  new Promise((resolve) => {
    if (!canvas) {
      resolve(null);
      return;
    }
    const mimeType = outputFormatToMime(format);
    const quality = mimeType === "image/png" ? undefined : 0.92;

    if (mimeType === "image/jpeg") {
      const flattenedCanvas = document.createElement("canvas");
      flattenedCanvas.width = canvas.width;
      flattenedCanvas.height = canvas.height;
      const ctx = flattenedCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, flattenedCanvas.width, flattenedCanvas.height);
        ctx.drawImage(canvas, 0, 0);
        flattenedCanvas.toBlob(resolve, mimeType, quality);
        return;
      }
    }

    canvas.toBlob(resolve, mimeType, quality);
  });

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const readImageRatio = (file) =>
  new Promise((resolve) => {
    if (!file) {
      resolve(null);
      return;
    }

    const image = new window.Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      const ratio =
        image.naturalWidth > 0 && image.naturalHeight > 0
          ? image.naturalWidth / image.naturalHeight
          : null;
      URL.revokeObjectURL(url);
      resolve(ratio);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };

    image.src = url;
  });

// Popular presets for common use cases
const RESIZE_PRESETS = [
  { label: "Hero Banner", width: 1920, height: 1080 },
  { label: "Website Banner", width: 1600, height: 900 },
  { label: "Blog Header", width: 1200, height: 675 },
  { label: "Open Graph", width: 1200, height: 630 },
  { label: "Banner (16:9)", width: 1200, height: 400 },
  { label: "YouTube Thumbnail", width: 1280, height: 720 },
  { label: "Instagram Square", width: 1080, height: 1080 },
  { label: "Instagram Portrait", width: 1080, height: 1350 },
  { label: "Instagram Story", width: 1080, height: 1920 },
  { label: "Facebook Post", width: 1200, height: 1200 },
  { label: "Twitter Header", width: 1500, height: 500 },
  { label: "Facebook Cover", width: 1200, height: 630 },
  { label: "LinkedIn Banner", width: 1200, height: 627 },
  { label: "LinkedIn Post", width: 1200, height: 1200 },
  { label: "Pinterest Pin", width: 1000, height: 1500 },
  { label: "Product Square", width: 1600, height: 1600 },
  { label: "Product Portrait", width: 1200, height: 1500 },
  { label: "Marketplace", width: 2000, height: 2000 },
  { label: "Favicon", width: 200, height: 200 },
  { label: "App Icon", width: 512, height: 512 },
  { label: "Square 500x500", width: 500, height: 500 },
  { label: "Square 1000x1000", width: 1000, height: 1000 },
  { label: "Avatar", width: 400, height: 400 },
  { label: "Email Header", width: 1200, height: 600 },
  { label: "Portrait 9:16", width: 720, height: 1280 },
];

const getPresetRatioStyle = (preset) => {
  const ratio = preset.width / preset.height;
  if (ratio > 2.4) return "h-3 w-10";
  if (ratio > 1.45) return "h-3.5 w-9";
  if (ratio < 0.7) return "h-9 w-3.5";
  if (ratio < 0.95) return "h-8 w-5";
  return "h-6 w-6";
};

const getPresetKind = (label) => {
  const value = label.toLowerCase();
  if (value.includes("instagram")) return "Social";
  if (value.includes("youtube")) return "Video";
  if (value.includes("twitter") || value.includes("facebook") || value.includes("linkedin")) return "Cover";
  if (value.includes("favicon")) return "Icon";
  if (value.includes("square")) return "Grid";
  return "Web";
};

const ImageCanvas = memo(function ImageCanvas({
  index,
  file,
  displayName,
  onRename,
  width,
  height,
  bgColor,
  outputFormat,
  globalAutoFill,
  registerCanvas,
  initialFitMode = "fill",
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const frameRef = useRef(null);
  const draggingRef = useRef(false);

  const scaleRef = useRef(1);
  const rotateRef = useRef(0);
  const offsetRef = useRef({ x: 0, y: 0 });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    if (bgColor !== "transparent") {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);
    }

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = scaleRef.current;
    const { x, y } = offsetRef.current;

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate((rotateRef.current * Math.PI) / 180);
    ctx.translate(-width / 2, -height / 2);
    ctx.drawImage(img, x, y, iw * scale, ih * scale);
    ctx.restore();
  }, [bgColor, height, width]);

  const scheduleDraw = useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      draw();
    });
  }, [draw]);

  const autoFill = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const scale = Math.max(width / iw, height / ih);
    scaleRef.current = scale;
    offsetRef.current = {
      x: (width - iw * scale) / 2,
      y: (height - ih * scale) / 2,
    };
    scheduleDraw();
  }, [height, scheduleDraw, width]);

  const autoFit = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const scale = Math.min(width / iw, height / ih);
    scaleRef.current = scale;
    offsetRef.current = {
      x: (width - iw * scale) / 2,
      y: (height - ih * scale) / 2,
    };
    scheduleDraw();
  }, [height, scheduleDraw, width]);

  useEffect(() => {
    const img = new window.Image();
    img.decoding = "async";
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      imgRef.current = img;
      if (initialFitMode === "fit") autoFit();
      else autoFill();
    };
    img.src = objectUrl;

    return () => {
      img.onload = null;
      imgRef.current = null;
      URL.revokeObjectURL(objectUrl);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [autoFill, autoFit, file, initialFitMode]);

  useEffect(() => {
    if (!imgRef.current) return;
    if (initialFitMode === "fit") autoFit();
    else autoFill();
  }, [autoFill, autoFit, width, height, bgColor, initialFitMode]);

  useEffect(() => {
    if (globalAutoFill && imgRef.current) autoFill();
  }, [autoFill, globalAutoFill]);

  useEffect(() => {
    registerCanvas(index, canvasRef.current);
    return () => registerCanvas(index, null);
  }, [index, registerCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.style.touchAction = "none";
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e) => {
      e.preventDefault();
      draggingRef.current = true;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
    };

    const onPointerMove = (e) => {
      if (!draggingRef.current) return;
      const img = imgRef.current;
      if (!img) return;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const rect = canvas.getBoundingClientRect();
      const scaleX = rect.width > 0 ? width / rect.width : 1;
      const scaleY = rect.height > 0 ? height / rect.height : 1;

      offsetRef.current.x += dx * scaleX;
      offsetRef.current.y += dy * scaleY;

      const iw = img.naturalWidth * scaleRef.current;
      const ih = img.naturalHeight * scaleRef.current;
      const clampOffset = (value, areaSize, imageSize) => {
        if (imageSize <= areaSize) return (areaSize - imageSize) / 2;
        return Math.max(areaSize - imageSize, Math.min(0, value));
      };

      offsetRef.current.x = clampOffset(offsetRef.current.x, width, iw);
      offsetRef.current.y = clampOffset(offsetRef.current.y, height, ih);

      lastX = e.clientX;
      lastY = e.clientY;
      scheduleDraw();
    };

    const onPointerUp = (e) => {
      draggingRef.current = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}
    };

    canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });

    return () => {
      canvas.style.touchAction = "";
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [height, scheduleDraw, width]);

  const getDisplaySize = () => {
    const maxSize = 300;
    const scale = Math.min(maxSize / width, maxSize / height, 1);
    return {
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    };
  };

  const displaySize = getDisplaySize();

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvasToBlob(canvas, outputFormat).then((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = getExportName(displayName, outputFormat, index + 1);
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="group relative overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white/90 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35">
      <span className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/5" />
      <div className="mb-3 flex items-center justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <FileImage className="h-4 w-4 flex-shrink-0 text-emerald-600" />
          <input
            type="text"
            value={displayName}
            onChange={(event) => onRename(index, event.target.value)}
            onBlur={(event) => {
              if (!event.target.value.trim()) onRename(index, file.name);
            }}
            onClick={(event) => event.currentTarget.select()}
            aria-label={`Rename ${file.name}`}
            className="min-w-0 flex-1 truncate rounded-md border border-transparent bg-transparent px-1 py-1 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-200 hover:bg-slate-50 focus:border-emerald-300 focus:bg-white focus:ring-2 focus:ring-emerald-500/15"
            title="Click to rename output file"
          />
        </div>
        <span className="ml-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">
          {width}x{height}
        </span>
      </div>

      <div
        className="relative mb-4 overflow-hidden rounded-2xl bg-slate-100 p-3 shadow-inner"
        style={
          bgColor === "transparent"
            ? {
                backgroundImage:
                  "linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)",
                backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                backgroundSize: "16px 16px",
              }
            : undefined
        }
      >
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className={`mx-auto cursor-move rounded-lg border border-slate-200 shadow-lg transition-colors hover:border-emerald-300 ${
            bgColor === "transparent" ? "bg-transparent" : "bg-white"
          }`}
          style={{
            width: `${displaySize.width}px`,
            height: `${displaySize.height}px`,
            imageRendering: "high-quality",
          }}
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min="0.3"
            max="3"
            step="0.1"
            defaultValue="1"
            onChange={(e) => {
              scaleRef.current = parseFloat(e.target.value);
              scheduleDraw();
            }}
            className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600"
          />
        </div>

        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={autoFit}
            className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
            title="Fit to canvas"
            aria-label="Fit image to canvas"
          >
            <Minimize2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={autoFill}
            className="flex h-11 items-center justify-center rounded-xl bg-primary text-white shadow-[0_12px_28px_rgba(80,104,68,0.22)] transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
            title="Fill canvas"
            aria-label="Fill canvas"
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              rotateRef.current += 90;
              scheduleDraw();
            }}
            className="group flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
            title="Rotate 90 degrees"
            aria-label="Rotate image 90 degrees"
          >
            <RotateCw className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex h-11 items-center justify-center rounded-xl bg-primary text-white shadow-[0_12px_28px_rgba(80,104,68,0.22)] transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
            title="Download image"
            aria-label="Download resized image"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
});

export default function ImageResizer() {
  const [files, setFiles] = useState([]);
  const [fileNames, setFileNames] = useState([]);
  const [size, setSize] = useState({ width: 1080, height: 1080 });
  const [sizeInputs, setSizeInputs] = useState({ width: "1080", height: "1080" });
  const [bgColor, setBgColor] = useState("#1a1a1a");
  const [lastSolidBgColor, setLastSolidBgColor] = useState("#1a1a1a");
  const [outputFormat, setOutputFormat] = useState("png");
  const [autoFillTrigger, setAutoFillTrigger] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");
  const [lockAspectRatio, setLockAspectRatio] = useState(false);
  const [autoHeight, setAutoHeight] = useState(false);
  const [startupFitMode, setStartupFitMode] = useState("fill");
  const [fileAspectRatios, setFileAspectRatios] = useState([]);
  const [sourceAspectRatio, setSourceAspectRatio] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(1);
  const dragDepthRef = useRef(0);
  const hasFiles = files.length > 0;
  const transparentBg = bgColor === "transparent";

  const canvasRefs = useRef([]);

  const getAutoHeightForIndex = useCallback(
    (index) => {
      if (!autoHeight) return size.height;
      const ratio = fileAspectRatios[index] || sourceAspectRatio;
      if (!ratio || ratio <= 0) return size.height;
      return Math.max(16, Math.min(6000, Math.round(size.width / ratio)));
    },
    [autoHeight, fileAspectRatios, size.height, size.width, sourceAspectRatio]
  );

  const applySizeInputs = useCallback(() => {
    let safeWidth = clampDimension(sizeInputs.width, size.width);
    let safeHeight = clampDimension(sizeInputs.height, size.height);

    if (autoHeight && sourceAspectRatio > 0) {
      safeHeight = Math.round(safeWidth / sourceAspectRatio);
    } else if (lockAspectRatio && aspectRatio > 0) {
      // Check which one was changed by comparing to current size
      const widthChanged = safeWidth !== size.width;
      const heightChanged = safeHeight !== size.height;
      
      if (widthChanged && !heightChanged) {
        // Width was changed, adjust height to maintain aspect ratio
        safeHeight = Math.round(safeWidth / aspectRatio);
      } else if (heightChanged && !widthChanged) {
        // Height was changed, adjust width to maintain aspect ratio
        safeWidth = Math.round(safeHeight * aspectRatio);
      }
    }

    setSize({ width: safeWidth, height: safeHeight });
    setSizeInputs({ width: String(safeWidth), height: String(safeHeight) });
    
    // Update aspect ratio if not locked
    if (!lockAspectRatio && !autoHeight && safeHeight > 0) {
      setAspectRatio(safeWidth / safeHeight);
    }
  }, [size.height, size.width, sizeInputs.height, sizeInputs.width, lockAspectRatio, aspectRatio, autoHeight, sourceAspectRatio]);

  const processFiles = useCallback(async (fileList, options = {}) => {
    const uploadedFiles = Array.from(fileList || []).filter((file) =>
      SUPPORTED_TYPES.has(file.type)
    );
    if (!uploadedFiles.length) return;

    setIsReadingFiles(true);
    try {
      const ratios = await Promise.all(uploadedFiles.map((file) => readImageRatio(file)));
      const nextFiles = [...files, ...uploadedFiles];
      const nextRatios = [...fileAspectRatios, ...ratios];
      const ratio = sourceAspectRatio || nextRatios.find((item) => item) || null;

      trackEvent("file_upload_selected", {
        tool_slug: "image-resizer",
        file_count: uploadedFiles.length,
        total_bytes: uploadedFiles.reduce((sum, file) => sum + file.size, 0),
        source: options.source || "upload",
      });
      setFiles(nextFiles);
      setFileNames((prev) => [...prev, ...uploadedFiles.map((file) => file.name)]);
      setFileAspectRatios(nextRatios);
      setSourceAspectRatio(ratio);
      if (autoHeight && ratio && files.length === 0) {
        const width = clampDimension(sizeInputs.width, size.width);
        const height = Math.round(width / ratio);
        setSize({ width, height });
        setSizeInputs({ width: String(width), height: String(height) });
      }
    } finally {
      setIsReadingFiles(false);
    }
  }, [autoHeight, fileAspectRatios, files, size.width, sizeInputs.width, sourceAspectRatio]);

  const importImageUrl = async (event) => {
    event.preventDefault();
    const value = imageUrl.trim();
    if (!value || isImportingUrl) return;

    setImageUrlError("");
    setIsImportingUrl(true);
    setIsReadingFiles(true);
    try {
      const file = await imageUrlToFile(value);
      await processFiles([file], { source: "image-url" });
      setImageUrl("");
      trackEvent("image_url_imported", {
        tool_slug: "image-resizer",
      });
    } catch (error) {
      setImageUrlError(error.message || "Could not import image URL");
    } finally {
      setIsImportingUrl(false);
      setIsReadingFiles(false);
    }
  };

  const handleUpload = async (event) => {
    await processFiles(event.target.files);
    event.target.value = "";
  };

  const toggleLockAspectRatio = () => {
    if (!lockAspectRatio) {
      // Lock is being enabled, store current aspect ratio
      const h = Number(sizeInputs.height) || size.height;
      if (h > 0) {
        setAspectRatio((Number(sizeInputs.width) || size.width) / h);
      }
    }
    setLockAspectRatio(!lockAspectRatio);
  };

  const applyPreset = (preset) => {
    setSize({ width: preset.width, height: preset.height });
    setSizeInputs({ width: String(preset.width), height: String(preset.height) });
    setAspectRatio(preset.width / preset.height);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    if (!dragActive) setDragActive(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0 && dragActive) setDragActive(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setDragActive(false);

    await processFiles(e.dataTransfer.files);
  };

  useEffect(() => {
    const hasDraggedFiles = (event) =>
      Array.from(event.dataTransfer?.types || []).includes("Files");

    const onWindowDragEnter = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepthRef.current += 1;
      setDragActive(true);
    };

    const onWindowDragOver = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "copy";
      }
    };

    const onWindowDragLeave = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setDragActive(false);
    };

    const onWindowDrop = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepthRef.current = 0;
      setDragActive(false);
      if (event.dataTransfer?.files?.length) {
        processFiles(event.dataTransfer.files);
      }
    };

    const onWindowPaste = async (event) => {
      const target = event.target;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (isEditable) return;

      const items = Array.from(event.clipboardData?.items || []);
      const imageFiles = items
        .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
        .map((item) => item.getAsFile())
        .filter(Boolean);

      if (imageFiles.length) {
        event.preventDefault();
        await processFiles(imageFiles, { source: "clipboard" });
        return;
      }

      const pastedText = event.clipboardData?.getData("text/plain")?.trim();
      if (/^https?:\/\//i.test(pastedText || "")) {
        event.preventDefault();
        setImageUrlError("");
        setIsImportingUrl(true);
        setIsReadingFiles(true);
        try {
          const file = await imageUrlToFile(pastedText);
          await processFiles([file], { source: "clipboard-url" });
        } catch (error) {
          setImageUrlError(error.message || "Could not import image URL");
        } finally {
          setIsImportingUrl(false);
          setIsReadingFiles(false);
        }
      }
    };

    window.addEventListener("dragenter", onWindowDragEnter);
    window.addEventListener("dragover", onWindowDragOver);
    window.addEventListener("dragleave", onWindowDragLeave);
    window.addEventListener("drop", onWindowDrop);
    window.addEventListener("paste", onWindowPaste);

    return () => {
      window.removeEventListener("dragenter", onWindowDragEnter);
      window.removeEventListener("dragover", onWindowDragOver);
      window.removeEventListener("dragleave", onWindowDragLeave);
      window.removeEventListener("drop", onWindowDrop);
      window.removeEventListener("paste", onWindowPaste);
    };
  }, [processFiles]);

  const registerCanvas = useCallback((index, element) => {
    canvasRefs.current[index] = element;
  }, []);

  const renameFile = useCallback((index, name) => {
    setFileNames((prev) => {
      const next = [...prev];
      next[index] = name;
      return next;
    });
  }, []);

  const removeFileAt = useCallback((index) => {
    setFiles((prev) => {
      const next = prev.filter((_, itemIndex) => itemIndex !== index);
      if (!next.length) {
        setSourceAspectRatio(null);
        setAutoFillTrigger(0);
      }
      return next;
    });
    setFileNames((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
    setFileAspectRatios((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
    canvasRefs.current.splice(index, 1);
  }, []);

  const downloadZIP = async () => {
    const zip = new JSZip();

    for (let i = 0; i < canvasRefs.current.length; i += 1) {
      const canvas = canvasRefs.current[i];
      if (!canvas) continue;

      const blob = await canvasToBlob(canvas, outputFormat);
      if (!blob) continue;

      zip.file(getExportName(fileNames[i] || files[i]?.name, outputFormat, i + 1), blob);
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "resized-images.zip";
    anchor.click();

    URL.revokeObjectURL(url);
    rememberToolHistory("image-resizer", {
      label: "Resized image batch",
      fileCount: files.length,
      format: "zip",
      resultSize: blob.size,
      width: size.width,
      height: size.height,
    });
    trackEvent("tool_result_downloaded", {
      tool_slug: "image-resizer",
      file_count: files.length,
      result_bytes: blob.size,
      output_format: outputFormat,
    });
  };

  const sendToOptimizer = async () => {
    const payload = [];

    for (let i = 0; i < canvasRefs.current.length; i += 1) {
      const canvas = canvasRefs.current[i];
      if (!canvas) continue;
      const blob = await canvasToBlob(canvas, outputFormat);
      if (!blob) continue;
      const name = getExportName(fileNames[i] || files[i]?.name, outputFormat, i + 1);
      payload.push({
        name,
        type: blob.type || outputFormatToMime(outputFormat),
        lastModified: Date.now(),
        blob,
      });
    }

    if (!payload.length) return;
    trackEvent("related_tool_handoff", {
      from_tool: "image-resizer",
      to_tool: "image-optimizer",
      file_count: payload.length,
    });
    try {
      await saveImageHandoff(RESIZER_TO_OPTIMIZER_KEY, payload);
      window.location.href = "/tools/image-optimizer";
    } catch {
      try {
        sessionStorage.setItem(
          RESIZER_TO_OPTIMIZER_KEY,
          JSON.stringify({
            createdAt: Date.now(),
            files: await Promise.all(
              payload.map(async (entry) => ({
                name: entry.name,
                type: entry.type,
                lastModified: entry.lastModified,
                dataUrl: await blobToDataUrl(entry.blob),
              })),
            ),
          }),
        );
        window.location.href = "/tools/image-optimizer";
      } catch {
        await downloadZIP();
      }
    }
  };

  return (
    <>
      <GlobalFileDropOverlay
        active={dragActive}
        uploading={isReadingFiles}
        progress={isReadingFiles ? 72 : 0}
        title="Drop images anywhere"
        subtitle="Release to add images to the resizer."
        uploadTitle="Preparing images"
        uploadSubtitle="Reading dimensions and building your resize workspace."
      />
      <div className="tool-startup-bg relative min-h-screen overflow-hidden pb-24 text-slate-950">
        {hasFiles ? (
        <div className="relative grid min-h-screen gap-4 p-3 sm:gap-6 sm:p-5 lg:grid-cols-[320px_minmax(0,1fr)_320px] xl:grid-cols-[360px_minmax(0,1fr)_360px]">
          <aside className="min-h-0 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:p-6 lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
            <div
              className={`rounded-[1.35rem] border-2 border-dashed p-6 text-center transition-all ${
                dragActive
                  ? "border-emerald-400 bg-emerald-50"
                  : "border-emerald-200 bg-emerald-50/25 hover:border-emerald-400 hover:bg-emerald-50"
              }`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleUpload}
                className="hidden"
                id="fileInput"
              />
              <label htmlFor="fileInput" className="block cursor-pointer">
                <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-primary">
                  <Upload className="h-8 w-8" />
                </span>
                <span className="block text-base font-black text-slate-950">
                  Drag, Drop or Click
                </span>
                <span className="mt-1 block text-xs text-slate-500">JPG, PNG, WebP</span>
                <span className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm">
                  <FileImage className="h-3.5 w-3.5" />
                  Choose Files
                </span>
              </label>
            </div>

            {hasFiles && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white text-primary">
                    <Images className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-950">
                      {files.length} image{files.length > 1 ? "s" : ""} loaded
                    </p>
                    <p className="text-xs text-slate-500">
                      Exporting as {outputFormat.toUpperCase()}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
              </div>
            )}

            <div className="mt-6 space-y-6">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Maximize2 className="h-4 w-4 text-primary" />
                  <span className="text-sm font-black text-slate-700">Dimensions</span>
                </div>
                <label className="mb-2 block text-xs font-semibold text-slate-500">Custom Size</label>
                <div className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
                  <input
                    type="number"
                    value={sizeInputs.width}
                    onChange={(e) => {
                      const newWidth = e.target.value;
                      setSizeInputs((prev) => ({ ...prev, width: newWidth }));

                      const parsedWidth = Number(newWidth);
                      if (Number.isFinite(parsedWidth) && parsedWidth > 0) {
                        if (autoHeight && sourceAspectRatio > 0) {
                          const newHeight = Math.round(parsedWidth / sourceAspectRatio);
                          setSizeInputs((prev) => ({ ...prev, height: String(newHeight) }));
                        } else if (lockAspectRatio && aspectRatio > 0) {
                          const newHeight = Math.round(parsedWidth / aspectRatio);
                          setSizeInputs((prev) => ({ ...prev, height: String(newHeight) }));
                        }
                      }
                    }}
                    onBlur={applySizeInputs}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") applySizeInputs();
                    }}
                    placeholder="Width"
                    className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-950 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/15"
                  />
                  <span className="text-sm font-medium text-slate-500">x</span>
                  <input
                    type="number"
                    value={sizeInputs.height}
                    onChange={(e) => {
                      if (autoHeight) return;
                      const newHeight = e.target.value;
                      setSizeInputs((prev) => ({ ...prev, height: newHeight }));

                      if (lockAspectRatio && aspectRatio > 0) {
                        const parsedHeight = Number(newHeight);
                        if (Number.isFinite(parsedHeight) && parsedHeight > 0) {
                          const newWidth = Math.round(parsedHeight * aspectRatio);
                          setSizeInputs((prev) => ({ ...prev, width: String(newWidth) }));
                        }
                      }
                    }}
                    onBlur={applySizeInputs}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") applySizeInputs();
                    }}
                    placeholder="Height"
                    disabled={autoHeight}
                    className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-950 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/15 disabled:bg-emerald-50 disabled:text-emerald-700"
                  />
                  <span className="text-xs text-slate-500">px</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoHeight;
                    setAutoHeight(next);
                    if (next && sourceAspectRatio > 0) {
                      const width = clampDimension(sizeInputs.width, size.width);
                      const height = Math.round(width / sourceAspectRatio);
                      setSize({ width, height });
                      setSizeInputs({ width: String(width), height: String(height) });
                    }
                  }}
                  className={`mt-3 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                    autoHeight
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5" />
                    Auto Height
                  </span>
                  <span>{sourceAspectRatio > 0 ? `${(1 / sourceAspectRatio).toFixed(2)}x` : "0.9x"}</span>
                </button>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-black text-slate-700">
                    <Unlock className="h-4 w-4 text-primary" />
                    Aspect Ratio
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-primary">
                    Popular
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    ["16:9", 16 / 9],
                    ["1:1", 1],
                    ["4:5", 4 / 5],
                    ["9:16", 9 / 16],
                  ].map(([label, ratio]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        const width = clampDimension(sizeInputs.width, size.width);
                        const height = Math.round(width / ratio);
                        setSize({ width, height });
                        setSizeInputs({ width: String(width), height: String(height) });
                        setAutoHeight(false);
                        setLockAspectRatio(true);
                      }}
                      className={`rounded-lg px-2 py-2 text-xs font-bold transition ${
                        Math.abs(aspectRatio - ratio) < 0.02
                          ? "bg-primary text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" />
                  <span className="text-sm font-black text-slate-700">Canvas Background</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBgColor(lastSolidBgColor)}
                    className={`rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                      transparentBg
                        ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        : "bg-primary text-white"
                    }`}
                  >
                    Solid
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!transparentBg) setLastSolidBgColor(bgColor);
                      setBgColor("transparent");
                    }}
                    className={`rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                      transparentBg
                        ? "bg-primary text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Transparent
                  </button>
                </div>
                <label
                  className={`mt-2 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 ${
                    transparentBg ? "opacity-45" : ""
                  }`}
                >
                  <span className="text-xs text-slate-500">Color</span>
                  <span className="flex items-center gap-2">
                    <span
                      className="h-6 w-6 rounded-md border border-slate-200"
                      style={{ backgroundColor: lastSolidBgColor }}
                    />
                    <input
                      type="color"
                      value={lastSolidBgColor}
                      onChange={(e) => {
                        setLastSolidBgColor(e.target.value);
                        setBgColor(e.target.value);
                      }}
                      disabled={transparentBg}
                      className="h-7 w-7 cursor-pointer bg-transparent disabled:cursor-not-allowed"
                    />
                  </span>
                </label>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <FileImage className="h-4 w-4 text-primary" />
                  <span className="text-sm font-black text-slate-700">Format</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {OUTPUT_FORMATS.map((format) => (
                    <button
                      key={format.value}
                      type="button"
                      onClick={() => setOutputFormat(format.value)}
                      className={`rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                        outputFormat === format.value
                          ? "bg-primary text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {format.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <main className="flex min-h-0 flex-col rounded-[1.5rem] border border-slate-200 bg-white/80 p-4 shadow-[0_24px_70px_rgba(15,23,42,0.06)] backdrop-blur sm:p-6 lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)]">
            <div className="mb-5 flex flex-shrink-0 items-center justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-primary">
                  <Images className="h-4 w-4" />
                  Preview
                </p>
                <h1 className="mt-2 text-2xl font-medium text-slate-950">
                  Compare original and resized images
                </h1>
              </div>
              {hasFiles && (
                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  {size.width} x {size.height}px
                </span>
              )}
            </div>

            {hasFiles ? (
              <div className="min-h-0 overflow-y-auto pr-1 lg:-mr-2 lg:pr-2">
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {files.map((file, i) => (
                  <ImageCanvas
                    key={`${file.name}-${file.size}-${file.lastModified}-${i}`}
                    index={i}
                    file={file}
                    displayName={fileNames[i] || file.name}
                    onRename={renameFile}
                    width={size.width}
                    height={getAutoHeightForIndex(i)}
                    bgColor={bgColor}
                    outputFormat={outputFormat}
                    globalAutoFill={autoFillTrigger}
                    registerCanvas={registerCanvas}
                    initialFitMode={startupFitMode}
                  />
                ))}
                </div>
              </div>
            ) : (
              <div className="flex min-h-[560px] items-center justify-center rounded-[1.35rem] border border-dashed border-slate-200 bg-[#fbfaf7]">
                <div className="max-w-sm text-center">
                  <span className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-primary">
                    <Images className="h-10 w-10" />
                  </span>
                  <h2 className="text-3xl font-medium text-slate-950">
                    Resize images without fighting dimensions.
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Upload JPG, PNG, or WebP files from the left panel to preview every resized output here.
                  </p>
                </div>
              </div>
            )}
          </main>

          <aside className="min-h-0 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:p-6 lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-700">
                Presets
              </h2>
              {hasFiles && (
                <button
                  type="button"
                  onClick={() => {
                    setFiles([]);
                    setFileNames([]);
                    setFileAspectRatios([]);
                    setSourceAspectRatio(null);
                    canvasRefs.current = [];
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-red-50 hover:text-red-500"
                  aria-label="Clear all files"
                  title="Clear all"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-2">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                  Popular sizes
                </span>
                <span className="rounded-full bg-white px-2 py-1 text-[10px] font-black text-primary shadow-sm">
                  {size.width} x {size.height}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
              {RESIZE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`group relative overflow-hidden rounded-xl border p-2.5 text-left transition-all ${
                    size.width === preset.width && size.height === preset.height
                      ? "border-primary/45 bg-white shadow-[0_12px_30px_rgba(80,104,68,0.16)]"
                      : "border-white bg-white/75 hover:border-primary/25 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
                  }`}
                  title={`Apply ${preset.label}`}
                >
                  <span className={`absolute inset-x-0 top-0 h-1 transition ${
                    size.width === preset.width && size.height === preset.height
                      ? "bg-primary"
                      : "bg-slate-200 group-hover:bg-primary/50"
                  }`} />
                  <span className="mb-2 flex h-9 items-center justify-between gap-2">
                    <span
                      className={`inline-flex shrink-0 items-center justify-center rounded-md border ${
                        size.width === preset.width && size.height === preset.height
                          ? "border-primary bg-primary/10"
                          : "border-slate-300 bg-[#f6f3ee]"
                      } ${getPresetRatioStyle(preset)}`}
                    />
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.12em] ${
                      size.width === preset.width && size.height === preset.height
                        ? "bg-primary/10 text-primary"
                        : "bg-slate-100 text-slate-500"
                    }`}>
                      {getPresetKind(preset.label)}
                    </span>
                  </span>
                  <span className="block min-h-[2rem] text-[12px] font-black leading-4 text-slate-950">
                      {preset.label}
                  </span>
                  <span className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold text-slate-500">
                    <span>{preset.width}</span>
                    <span className="h-px flex-1 bg-slate-200" />
                    <span>{preset.height}</span>
                  </span>
                </button>
              ))}
              </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-1.5">
              {[
                ["Story", 1080, 1920],
                ["Square", 1080, 1080],
                ["Thumb", 1280, 720],
                ["Cover", 1200, 630],
              ].map(([label, width, height]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => applyPreset({ label, width, height })}
                  className={`rounded-full px-2.5 py-1.5 text-[10px] font-black transition ${
                    size.width === width && size.height === height
                      ? "bg-primary text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-primary/30 hover:text-primary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-700">
                <Package className="h-4 w-4 text-primary" />
                Files & Progress
              </h3>
              <div className="mt-4 space-y-3">
                {hasFiles ? (
                  files.map((file, index) => (
                    <div key={`${file.name}-progress-${index}`} className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-950">
                            {fileNames[index] || file.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {getExportName(fileNames[index] || file.name, outputFormat, index + 1)}
                          </p>
                        </div>
                        <div className="flex flex-shrink-0 items-center gap-1">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <button
                            type="button"
                            onClick={() => removeFileAt(index)}
                            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-red-500"
                            aria-label={`Remove ${fileNames[index] || file.name}`}
                            title="Remove file"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full w-full rounded-full bg-primary" />
                      </div>
                    </div>
                  ))
                ) : (
                  <label
                    htmlFor="fileInput"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center hover:border-primary"
                  >
                    <Images className="mb-2 h-8 w-8 text-primary" />
                    <span className="text-sm font-semibold text-slate-700">Add more images</span>
                    <span className="mt-1 text-xs text-slate-500">or drag & drop anywhere</span>
                  </label>
                )}
              </div>
            </div>
          </aside>
        </div>
        ) : (
          <section className="relative min-h-screen overflow-hidden px-5 py-10 md:px-10 lg:px-14 xl:px-16 md:pl-[100px]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.72),transparent_30%),radial-gradient(circle_at_78%_72%,rgba(112,128,96,0.12),transparent_32%)]" />
            <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] container flex-col justify-center gap-10 lg:flex-row lg:items-center lg:justify-between">
              <section className="max-w-3xl lg:w-[44%]">
               
                <PageTitleHeader
                mainTitle="Image Resizer - Resize JPG, PNG, WebP Images Online for Free"
                  title="Perfect Dimensions, without the {{Resizing Hassle.}}"
                  description="Resize JPG, PNG, JPEG, and WebP images in seconds. Set custom width and
  height, keep image quality sharp, and download your resized files directly
  from your browser."
                  eyebrow="Free browser-first image resizer"
                />

                <div className="mt-8 flex flex-wrap gap-3">
                  {[
                    [Maximize2, "Exact dimensions"],
                    [Sparkles, "Social presets"],
                    [Package, "ZIP export"],
                    [Lock, "Browser-first"],
                  ].map(([Icon, label]) => (
                    <span
                      key={label}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/76 px-4 text-sm font-black text-slate-700 ring-1 ring-slate-200/80"
                    >
                      <Icon className="h-4 w-4 text-primary" />
                      {label}
                    </span>
                  ))}
                </div>

                <div className="mt-10 flex flex-col gap-6 border-t border-primary/20 pt-7 sm:flex-row">
                  {[
                    ["Ready presets", "After upload"],
                    ["Max file size", "10 MB"],
                    ["Output", "JPG / PNG / WebP"],
                  ].map(([label, value], index) => (
                    <div
                      key={label}
                      className={`min-w-[150px] ${index > 0 ? "sm:border-l sm:border-primary/20 sm:pl-8" : ""}`}
                    >
                      <p className="text-base font-semibold text-slate-600">{label}</p>
                    <p className="mt-4 text-4xl font-semibold text-slate-950">{value}</p>
                    </div>
                  ))}
                </div>
              </section>

              <aside className="relative lg:w-[54%]">
                <div className="overflow-hidden rounded-[1.65rem] bg-[#FCF9F7] ring-1 ring-slate-200/90 backdrop-blur">
                  <div className="flex h-16 items-center justify-between px-6">
                    <div className="flex items-center gap-4">
                      <Maximize2 className="h-7 w-7 text-primary" />
                      <span className="text-lg font-black text-slate-950">Image Resizer</span>
                    </div>
                    <div className="flex items-center gap-5">
                      <span className="hidden items-center gap-3 sm:flex">
                        <span className="h-3 w-3 rounded-full bg-rose-400" />
                        <span className="h-3 w-3 rounded-full bg-amber-400" />
                        <span className="h-3 w-3 rounded-full bg-emerald-400" />
                      </span>
                      <span className="rounded-full bg-emerald-50 px-5 py-2 text-sm font-black text-primary ring-1 ring-emerald-100">
                        <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                        Up to 6,000 px
                      </span>
                    </div>
                  </div>

                  <div
                    className={`relative m-6 mt-1 flex min-h-[360px] flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed px-6 py-8 text-center transition duration-300 ${
                      dragActive
                        ? "scale-[1.01] border-primary bg-primary/10"
                        : "border-primary/45 bg-white/12 hover:border-primary hover:bg-white/35"
                    }`}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleUpload}
                      className="hidden"
                      id="fileInput"
                    />
                    <label htmlFor="fileInput" className="flex cursor-pointer flex-col items-center">
                      <Maximize2 className="h-20 w-20 text-primary" strokeWidth={1.45} />
                      <p className="mt-7 text-3xl font-black tracking-[-0.02em] text-slate-950">Drop images here</p>
                      <p className="mt-3 text-lg font-semibold text-slate-500">or click to browse, paste, or use an image URL</p>
                      <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/78 px-5 py-3 text-sm font-semibold text-slate-600 ring-1 ring-slate-200/80">JPG, PNG and WebP - max 10 MB each</p>
                    </label>
                    <form
                      onSubmit={importImageUrl}
                      className="mt-7 grid w-full max-w-2xl gap-3 rounded-[1.1rem] bg-white/86 p-3 sm:grid-cols-[1fr_auto]"
                    >
                    <label className="sr-only" htmlFor="resizer-image-url">
                      Paste direct image URL
                    </label>
                    <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border bg-white px-4">
                      <Link2 className="h-5 w-5 shrink-0 text-primary" />
                      <input
                        id="resizer-image-url"
                        type="url"
                        value={imageUrl}
                        onChange={(event) => {
                          setImageUrl(event.target.value);
                          if (imageUrlError) setImageUrlError("");
                        }}
                        placeholder="Paste direct image URL"
                        className="h-12 min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 outline-none placeholder:text-slate-400"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!imageUrl.trim() || isImportingUrl}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-black text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isImportingUrl ? <Loader2 className="h-4 w-4 animate-spin" /> : <Maximize2 className="h-4 w-4" />}
                      Resize URL
                    </button>
                      {imageUrlError && (
                        <p className="sm:col-span-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                          {imageUrlError}
                        </p>
                      )}
                    </form>
                  </div>
                </div>

                <div className="hidden" aria-hidden="true">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-heading text-xl text-slate-950">Resize settings</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setSize({ width: 1080, height: 1080 });
                        setSizeInputs({ width: "1080", height: "1080" });
                        setAspectRatio(1);
                        setStartupFitMode("fill");
                      }}
                      className="rounded-full p-2 text-primary transition hover:bg-primary/10"
                      aria-label="Reset resize settings"
                      title="Reset settings"
                    >
                      <RotateCw className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <label className="flex-1">
                      <span className="text-sm font-semibold text-slate-500">Width</span>
                      <span className="mt-2 flex h-12 items-center justify-between rounded-xl bg-white px-3 ring-1 ring-slate-200 focus-within:ring-primary/35">
                        <input
                          type="number"
                          min="16"
                          max="6000"
                          value={sizeInputs.width}
                          onChange={(event) => {
                            const newWidth = event.target.value;
                            setSizeInputs((prev) => {
                              const next = { ...prev, width: newWidth };
                              if (lockAspectRatio && aspectRatio > 0) {
                                const parsed = Number(newWidth);
                                if (Number.isFinite(parsed) && parsed > 0) {
                                  next.height = String(Math.round(parsed / aspectRatio));
                                }
                              }
                              return next;
                            });
                          }}
                          onBlur={applySizeInputs}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") applySizeInputs();
                          }}
                          className="min-w-0 flex-1 bg-transparent text-lg font-black text-slate-950 outline-none"
                        />
                        <span className="text-sm font-semibold text-slate-400">px</span>
                      </span>
                    </label>
                    <label className="flex-1">
                      <span className="text-sm font-semibold text-slate-500">Height</span>
                      <span className="mt-2 flex h-12 items-center justify-between rounded-xl bg-white px-3 ring-1 ring-slate-200 focus-within:ring-primary/35">
                        <input
                          type="number"
                          min="16"
                          max="6000"
                          value={sizeInputs.height}
                          onChange={(event) => {
                            const newHeight = event.target.value;
                            setSizeInputs((prev) => {
                              const next = { ...prev, height: newHeight };
                              if (lockAspectRatio && aspectRatio > 0) {
                                const parsed = Number(newHeight);
                                if (Number.isFinite(parsed) && parsed > 0) {
                                  next.width = String(Math.round(parsed * aspectRatio));
                                }
                              }
                              return next;
                            });
                          }}
                          onBlur={applySizeInputs}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") applySizeInputs();
                          }}
                          className="min-w-0 flex-1 bg-transparent text-lg font-black text-slate-950 outline-none"
                        />
                        <span className="text-sm font-semibold text-slate-400">px</span>
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={toggleLockAspectRatio}
                      className={`mt-7 flex h-12 w-14 items-center justify-center rounded-xl transition ${
                        lockAspectRatio ? "bg-primary text-white" : "bg-primary/10 text-primary"
                      }`}
                      aria-pressed={lockAspectRatio}
                      title={lockAspectRatio ? "Unlock aspect ratio" : "Lock aspect ratio"}
                    >
                      <Lock className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="mt-5 flex overflow-hidden rounded-xl ring-1 ring-slate-200">
                    {["fit", "fill"].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setStartupFitMode(mode)}
                        className={`flex h-12 flex-1 items-center justify-center gap-2 text-sm font-black capitalize transition ${
                          startupFitMode === mode ? "bg-primary text-white" : "bg-white text-slate-700 hover:bg-primary/10"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                  <label className="mt-4 flex h-12 items-center justify-between rounded-xl bg-white px-3 ring-1 ring-slate-200">
                    <select
                      value={`${size.width}x${size.height}`}
                      onChange={(event) => {
                        const [width, height] = event.target.value.split("x").map(Number);
                        const preset = RESIZE_PRESETS.find((item) => item.width === width && item.height === height) || {
                          label: "Custom",
                          width,
                          height,
                        };
                        applyPreset(preset);
                      }}
                      className="min-w-0 flex-1 appearance-none bg-transparent text-sm font-semibold text-slate-700 outline-none"
                    >
                      {RESIZE_PRESETS.map((preset) => (
                        <option key={`${preset.label}-${preset.width}-${preset.height}`} value={`${preset.width}x${preset.height}`}>
                          {preset.label} - {preset.width} x {preset.height}
                        </option>
                      ))}
                    </select>
                    <ChevronRight className="h-4 w-4 rotate-90 text-slate-400" />
                  </label>
                </div>

                <div className="hidden" aria-hidden="true">
                  <img src="/2.webp" alt="" className="h-32 w-full rounded-xl object-cover" />
                  <p className="mt-3 text-xl font-semibold text-slate-950">{size.width} x {size.height}</p>
                  <p className="mt-3 inline-flex items-center gap-2 text-base font-black text-primary">
                    <CheckCircle2 className="h-5 w-5" />
                    Ready to export
                  </p>
                </div>
              </aside>
            </div>
          </section>
        )}

        {hasFiles && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/92 px-3 py-3 shadow-[0_-18px_55px_rgba(15,23,42,0.10)] backdrop-blur">
            <div className="mx-auto grid max-w-7xl gap-2 sm:grid-cols-[150px_1fr_1fr_1fr]">
              <button
                type="button"
                onClick={() => {
                  setFiles([]);
                  setFileNames([]);
                  setFileAspectRatios([]);
                  setSourceAspectRatio(null);
                  canvasRefs.current = [];
                  setAutoFillTrigger(0);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-black text-slate-700 transition hover:bg-slate-50"
              >
                Reset All
              </button>
              <button
                type="button"
                onClick={() => setAutoFillTrigger((prev) => prev + 1)}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs font-black text-primary transition hover:bg-emerald-50"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Auto Fill All
              </button>
              <button
                type="button"
                onClick={sendToOptimizer}
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-xs font-black text-white transition hover:bg-primary"
              >
                <Zap className="h-3.5 w-3.5" />
                Optimize Resized Images
              </button>
              <button
                type="button"
                onClick={downloadZIP}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-black text-white transition hover:bg-emerald-700"
              >
                <Package className="h-3.5 w-3.5" />
                Download All {outputFormat.toUpperCase()} ({files.length})
              </button>
            </div>
          </div>
        )}

        </div>

        <section className=" bg-white px-4 py-16 md:px-6">
          <div className="mx-auto max-w-7xl">
            <ToolSeoContent {...TOOL_SEO["image-resizer"]} />
          </div>
        </section>
        
    </>
  );
}
