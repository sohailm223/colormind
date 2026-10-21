"use client";

import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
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
  ChevronDown,
  SlidersHorizontal,
  Grid3x3,
  MoveVertical,
  PaintBucket,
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
import ResizerHero from "@/components/ResizerHero";
import { AVIF_FORMAT, AVIF_FALLBACK_FORMAT, canEncodeAvif } from "@/lib/imageFormats";

const SUPPORTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const RESIZER_TO_OPTIMIZER_KEY = "PixHolm-resized-images-v1";
const OUTPUT_FORMATS = [
  { value: "jpg", label: "JPG", mime: "image/jpeg", ext: "jpg" },
  { value: "png", label: "PNG", mime: "image/png", ext: "png" },
  { value: "webp", label: "WebP", mime: "image/webp", ext: "webp" },
  { value: "avif", label: "AVIF", mime: "image/avif", ext: "avif" },
];

const clampDimension = (value, fallback) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(16, Math.min(6000, Math.round(parsed)));
};

const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const power = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** power;
  return `${value >= 100 || power === 0 ? Math.round(value) : value.toFixed(1)} ${units[power]}`;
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

const PRESET_KINDS = ["All", "Web", "Social", "Video", "Cover", "Icon", "Grid"];

const RailGroup = ({
  icon: Icon,
  title,
  meta,
  defaultOpen = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border-t border-slate-200/80">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-slate-500">
          <Icon className="h-3.5 w-3.5 text-primary" />
          {title}
        </span>
        <span className="flex items-center gap-2">
          {meta ? (
            <span className="text-[11px] font-semibold text-slate-400">{meta}</span>
          ) : null}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>
      {open ? <div className="pb-4">{children}</div> : null}
    </section>
  );
};

/* Settings live under quiet captions, not collapsible boxes. */
const RailSection = ({ icon: Icon, title, meta, children }) => (
  <section className="border-t border-slate-200/80 pt-3">
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-slate-500">
        <Icon className="h-3.5 w-3.5 text-primary" />
        {title}
      </span>
      {meta ? <span className="text-[11px] font-semibold text-slate-400">{meta}</span> : null}
    </div>
    <div className="space-y-2">{children}</div>
  </section>
);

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
  onExport,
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

  useEffect(() => {
    let cancelled = false;
    canEncodeAvif().then((ready) => {
      if (!cancelled) setAvifReady(ready);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* The canvas does the work; the zoom slider and tools stay folded away
     until someone asks for them. */
  const [controlsOpen, setControlsOpen] = useState(false);

  // AVIF only leaves the browser as AVIF when the browser can encode it.
  const avifUnsupported = outputFormat === AVIF_FORMAT && avifReady === false;
  const exportFormat = avifUnsupported ? AVIF_FALLBACK_FORMAT : outputFormat;

  const displaySize = getDisplaySize();

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvasToBlob(canvas, exportFormat).then((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = getExportName(displayName, exportFormat, index + 1);
      link.href = url;
      link.click();
      onExport?.({ blob, name: link.download, width: canvas.width, height: canvas.height });
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="flex flex-col rounded-[1.35rem] border border-slate-200 bg-white p-4 transition-colors hover:border-primary/30">
      <div className="mb-3 flex items-center justify-between gap-2">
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
            className="min-w-0 flex-1 truncate rounded-md border border-transparent bg-transparent px-1 py-1 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-200 hover:bg-slate-50 focus:border-primary/40 focus:bg-white focus:ring-2 focus:ring-primary/15"
            title="Click to rename output file"
          />
        </div>
        <div className="ml-2 flex flex-shrink-0 items-center gap-1.5">
          <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">
            {width}x{height}
          </span>
          <button
            type="button"
            onClick={() => setControlsOpen((open) => !open)}
            aria-expanded={controlsOpen}
            aria-label={controlsOpen ? "Hide resize controls" : "Show resize controls"}
            title={controlsOpen ? "Hide resize controls" : "Show resize controls"}
            className={`grid h-8 w-8 place-items-center rounded-lg transition ${
              controlsOpen
                ? "bg-primary text-white"
                : "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className="relative mb-3 overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfaf7] p-3"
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
          className={`mx-auto cursor-move rounded-lg border border-slate-200 shadow-sm transition-colors hover:border-primary/40 ${
            bgColor === "transparent" ? "bg-transparent" : "bg-white"
          }`}
          style={{
            width: `${displaySize.width}px`,
            height: `${displaySize.height}px`,
            imageRendering: "high-quality",
          }}
        />
      </div>

      {controlsOpen ? (
      <div className="mt-auto space-y-2.5">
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
            className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            title="Fit to canvas"
            aria-label="Fit image to canvas"
          >
            <Minimize2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={autoFill}
            className="flex h-9 items-center justify-center rounded-lg bg-primary text-white transition hover:bg-primary/90"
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
            className="group flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            title="Rotate 90 degrees"
            aria-label="Rotate image 90 degrees"
          >
            <RotateCw className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex h-9 items-center justify-center rounded-lg bg-primary text-white transition hover:bg-primary/90"
            title="Download image"
            aria-label="Download resized image"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>
      ) : null}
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
  const [presetFilter, setPresetFilter] = useState("All");
  const [avifReady, setAvifReady] = useState(null);
  const [autoFillTrigger, setAutoFillTrigger] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");

  useEffect(() => {
    if (imageUrlError) toast.error(imageUrlError);
  }, [imageUrlError]);
  const [lockAspectRatio, setLockAspectRatio] = useState(false);
  const [autoHeight, setAutoHeight] = useState(false);
  const [startupFitMode, setStartupFitMode] = useState("fill");
  const [fileAspectRatios, setFileAspectRatios] = useState([]);
  const [sourceAspectRatio, setSourceAspectRatio] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(1);
  const dragDepthRef = useRef(0);
  const hasFiles = files.length > 0;
  const transparentBg = bgColor === "transparent";

  // AVIF exports only leave the browser as AVIF when the browser can encode it,
  // so every download path (single, ZIP, optimizer handoff) shares one format.
  const avifUnsupported = outputFormat === AVIF_FORMAT && avifReady === false;
  const exportFormat = avifUnsupported ? AVIF_FALLBACK_FORMAT : outputFormat;

  const canvasRefs = useRef([]);

  /* Session history of resized exports, shown on the start screen the
     way the optimizer shows its recent files. Snapshots keep their own
     object URLs, so downloads survive Reset all. */
  const [recentExports, setRecentExports] = useState([]);
  const recordExport = useCallback((entry) => {
    if (!entry?.blob || !entry?.name) return;
    const url = URL.createObjectURL(entry.blob);
    setRecentExports((prev) =>
      [
        {
          key: `${Date.now()}-${entry.name}-${entry.blob.size}`,
          name: entry.name,
          downloadName: entry.name,
          url,
          sizeLabel: `${entry.width}×${entry.height} · ${formatBytes(entry.blob.size)}`,
        },
        ...prev,
      ].slice(0, 12),
    );
  }, []);
  const clearRecentExports = useCallback(() => {
    setRecentExports((prev) => {
      prev.forEach((file) => URL.revokeObjectURL(file.url));
      return [];
    });
  }, []);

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

  const importImageUrlValue = async (value) => {
    if (!value || isImportingUrl) return false;

    setImageUrlError("");
    setIsImportingUrl(true);
    setIsReadingFiles(true);
    try {
      const file = await imageUrlToFile(value);
      await processFiles([file], { source: "image-url" });
      trackEvent("image_url_imported", {
        tool_slug: "image-resizer",
      });
      return true;
    } catch (error) {
      setImageUrlError(error.message || "Could not import image URL");
      return false;
    } finally {
      setIsImportingUrl(false);
      setIsReadingFiles(false);
    }
  };

  const importImageUrl = async (event) => {
    event.preventDefault();
    const imported = await importImageUrlValue(imageUrl.trim());
    if (imported) setImageUrl("");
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

      const blob = await canvasToBlob(canvas, exportFormat);
      if (!blob) continue;

      const exportName = getExportName(fileNames[i] || files[i]?.name, exportFormat, i + 1);
      zip.file(exportName, blob);
      recordExport({ blob, name: exportName, width: canvas.width, height: canvas.height });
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
      const blob = await canvasToBlob(canvas, exportFormat);
      if (!blob) continue;
      const name = getExportName(fileNames[i] || files[i]?.name, exportFormat, i + 1);
      payload.push({
        name,
        type: blob.type || outputFormatToMime(exportFormat),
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
      <div className={`relative min-h-screen overflow-hidden bg-[#f6f3ee] text-slate-950 ${hasFiles ? "pb-24" : "pb-16"}`}>
      {hasFiles ? (
      <div className="relative grid min-h-screen w-full gap-3 p-3 sm:gap-4 sm:p-4 lg:grid-cols-[300px_minmax(0,1fr)_320px] xl:grid-cols-[320px_minmax(0,1fr)_340px]">
        <aside className="min-h-0 rounded-[1.5rem] border border-slate-200 bg-white p-4 sm:p-5 lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
          <div
            className={`rounded-2xl border-2 border-dashed p-4 transition-colors ${
              dragActive
                ? "border-primary bg-primary/5"
                : "border-slate-200 bg-[#fbfaf7] hover:border-primary/40"
            }`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.avif"
              onChange={handleUpload}
              className="hidden"
              id="fileInput"
            />
            <label htmlFor="fileInput" className="flex cursor-pointer items-center gap-3 text-left">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                <Upload className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-black text-slate-950">Add images</span>
                <span className="block text-xs font-semibold text-slate-500">
                  Drag, drop, paste or choose files
                </span>
              </span>
            </label>
            <p className="mt-3 text-[11px] font-semibold text-slate-400">
              JPG · PNG · WebP · AVIF — resized in this tab
            </p>
          </div>

          <form
            onSubmit={importImageUrl}
            className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 pl-3"
          >
            <Link2 className="h-4 w-4 shrink-0 text-primary" />
            <label className="sr-only" htmlFor="resizer-image-url-side">
              Paste direct image URL
            </label>
            <input
              id="resizer-image-url-side"
              type="url"
              value={imageUrl}
              onChange={(event) => {
                setImageUrl(event.target.value);
                if (imageUrlError) setImageUrlError("");
              }}
              placeholder="...or paste an image URL"
              className="h-9 min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!imageUrl.trim() || isImportingUrl}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-slate-950 px-3 text-[11px] font-black uppercase tracking-[0.12em] text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {isImportingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Add
            </button>
          </form>

          <div className="mt-4 space-y-4">

            <RailSection
              icon={Maximize2}
              title="Size"
              meta={`${size.width} x ${size.height}`}
            >
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] items-center gap-2">
                <input
                  type="number"
                  min="1"
                  inputMode="numeric"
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
                  aria-label="Width in pixels"
                  className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                />
                <span className="text-sm font-semibold text-slate-400">x</span>
                <input
                  type="number"
                  min="1"
                  inputMode="numeric"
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
                  aria-label="Height in pixels"
                  disabled={autoHeight}
                  className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15 disabled:bg-[#fbfaf7] disabled:text-slate-400"
                />
                <span className="text-[11px] font-semibold text-slate-400">px</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleLockAspectRatio}
                  aria-pressed={lockAspectRatio}
                  aria-label="Lock aspect ratio"
                  title="Lock aspect ratio"
                  className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                    lockAspectRatio
                      ? "bg-primary text-white"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  {lockAspectRatio ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                </button>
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
                  aria-pressed={autoHeight}
                  aria-label="Auto height from source ratio"
                  title="Auto height from source ratio"
                  className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                    autoHeight
                      ? "bg-primary text-white"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  <MoveVertical className="h-4 w-4" />
                </button>
                <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-slate-400">
                  {autoHeight ? "Height follows the source" : lockAspectRatio ? "Ratio locked" : "Free crop"}
                </span>
              </div>

              <div className="mt-2 grid grid-cols-4 gap-2">
                {[
                  ["16:9", 16 / 9],
                  ["1:1", 1],
                  ["4:5", 4 / 5],
                  ["9:16", 9 / 16],
                ].map(([ratioLabel, ratio]) => (
                  <button
                    key={ratioLabel}
                    type="button"
                    onClick={() => {
                      const width = clampDimension(sizeInputs.width, size.width);
                      const height = Math.round(width / ratio);
                      setSize({ width, height });
                      setSizeInputs({ width: String(width), height: String(height) });
                      setAutoHeight(false);
                      setLockAspectRatio(true);
                    }}
                    className={`h-8 rounded-lg text-[11px] font-black transition ${
                      Math.abs(aspectRatio - ratio) < 0.02
                        ? "bg-primary text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    {ratioLabel}
                  </button>
                ))}
              </div>
            </RailSection>


            <RailSection
              icon={Palette}
              title="Background"
              meta={transparentBg ? "Transparent" : lastSolidBgColor.toUpperCase()}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBgColor(lastSolidBgColor)}
                  aria-pressed={!transparentBg}
                  aria-label="Solid background"
                  title="Solid background"
                  className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                    transparentBg
                      ? "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"
                      : "bg-primary text-white"
                  }`}
                >
                  <PaintBucket className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!transparentBg) setLastSolidBgColor(bgColor);
                    setBgColor("transparent");
                  }}
                  aria-pressed={transparentBg}
                  aria-label="Transparent background"
                  title="Transparent background"
                  className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                    transparentBg
                      ? "bg-primary text-white"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
                <label
                  className={`ml-auto flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1 pl-2.5 pr-1.5 ${
                    transparentBg ? "opacity-45" : ""
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-500">Colour</span>
                  <span className="h-6 w-6 rounded-md border border-slate-200" style={{ backgroundColor: lastSolidBgColor }} />
                  <input
                    type="color"
                    value={lastSolidBgColor}
                    onChange={(e) => {
                      setLastSolidBgColor(e.target.value);
                      setBgColor(e.target.value);
                    }}
                    disabled={transparentBg}
                    aria-label="Canvas background colour"
                    className="h-7 w-7 cursor-pointer bg-transparent disabled:cursor-not-allowed"
                  />
                </label>
              </div>
            </RailSection>

            <RailSection
              icon={FileImage}
              title="Output"
              meta={exportFormat.toUpperCase()}
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {OUTPUT_FORMATS.map((format) => (
                  <button
                    key={format.value}
                    type="button"
                    onClick={() => setOutputFormat(format.value)}
                    aria-pressed={outputFormat === format.value}
                    className={`h-9 rounded-lg text-[11px] font-black transition ${
                      outputFormat === format.value
                        ? "bg-primary text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    {format.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] font-semibold text-slate-400">
                {avifUnsupported
                  ? "This browser cannot encode AVIF, so exports are saved as WebP instead."
                  : "AVIF needs a Chromium browser; the others encode everywhere."}
              </p>
            </RailSection>
          </div>
        </aside>

        <main className="flex min-h-0 flex-col rounded-[1.5rem] border border-slate-200 bg-white/80 p-4 backdrop-blur sm:p-6 lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
          <div className="mb-5 flex flex-shrink-0 flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-primary">
                <Images className="h-4 w-4" />
                Preview
              </p>
              <h1 className="mt-2 text-2xl text-slate-950">
                Compare original and resized images
              </h1>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Each card exports at {size.width} x {size.height} px in {exportFormat.toUpperCase()}. Drag inside a canvas to reposition it.
              </p>
            </div>
            <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {size.width} x {size.height}px
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {files.length} image{files.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          {files.length ? (
            <div className="min-h-0 overflow-y-auto pr-1 lg:-mr-2 lg:pr-2">
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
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
                    onExport={recordExport}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div
              className={`flex min-h-[380px] flex-1 flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed px-6 py-9 text-center transition ${
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-slate-200 bg-[#fbfaf7] hover:border-primary/40"
              }`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Maximize2 className="h-8 w-8" strokeWidth={1.6} />
              </span>
              <p className="mt-5 text-2xl text-slate-950">Drop images here</p>
              <p className="mt-2 max-w-md text-sm font-semibold leading-6 text-slate-500">
                Drag and drop, paste, or browse. JPG, PNG, WebP and AVIF — the work happens in this tab.
              </p>
              <label
                htmlFor="fileInput"
                className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 text-xs font-black text-white transition hover:bg-primary/90"
              >
                <Upload className="h-4 w-4" />
                Choose files
              </label>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {[
                  [Maximize2, "Exact dimensions"],
                  [Sparkles, "25 social presets"],
                  [Package, "ZIP export"],
                  [Lock, "Stays in your browser"],
                ].map(([Icon, label]) => (
                  <span
                    key={label}
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-[11px] font-black text-slate-600"
                  >
                    <Icon className="h-3.5 w-3.5 text-primary" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </main>

          <aside className="min-h-0 rounded-[1.5rem] border border-slate-200 bg-white p-4 sm:p-5 lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
            <RailGroup
              icon={Images}
              title="Uploaded files"
              meta={`${files.length} image${files.length === 1 ? "" : "s"}`}
              defaultOpen
            >
              {files.length ? (
                <>
                  <ul className="space-y-1.5">
                    {files.map((file, index) => (
                    <li
                      key={`${file.name}-queue-${index}`}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-2"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-black text-slate-950">
                          {fileNames[index] || file.name}
                        </span>
                        <span className="block truncate text-[11px] font-semibold text-slate-400">
                          {getExportName(fileNames[index] || file.name, exportFormat, index + 1)}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFileAt(index)}
                        className="rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-red-500"
                        aria-label={`Remove ${fileNames[index] || file.name}`}
                        title="Remove file"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <label
                    htmlFor="fileInput"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[11px] font-black text-slate-600 transition hover:border-primary/40 hover:text-primary"
                  >
                    Add more
                  </label>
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
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[11px] font-black text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                  >
                    Clear all
                  </button>
                </div>
                </>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-[#fbfaf7] px-3 py-4 text-center text-[11px] font-semibold leading-5 text-slate-400">
                    No images yet. Add them from the left — every setting there applies as they land.
                  </p>
                )}
            </RailGroup>
            <RailGroup
              icon={Sparkles}
              title="Presets"
              meta={`${RESIZE_PRESETS.length} sizes`}
              defaultOpen
            >
              <div className="mb-2 flex flex-wrap gap-1.5">
                {PRESET_KINDS.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setPresetFilter(kind)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.1em] transition ${
                      presetFilter === kind
                        ? "bg-primary text-white"
                        : "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    {kind}
                  </button>
                ))}
              </div>
              <div className="max-h-[300px] space-y-1.5 overflow-y-auto pr-1">
                {RESIZE_PRESETS.filter(
                  (preset) => presetFilter === "All" || getPresetKind(preset.label) === presetFilter,
                ).map((preset) => {
                  const active = size.width === preset.width && size.height === preset.height;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      title={`Apply ${preset.label}`}
                      className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${
                        active
                          ? "border-primary/45 bg-primary/5"
                          : "border-slate-200 bg-white hover:border-primary/30 hover:bg-[#fbfaf7]"
                      }`}
                    >
                      <span
                        className={`inline-flex shrink-0 items-center justify-center rounded-md border ${
                          active ? "border-primary bg-primary/10" : "border-slate-300 bg-[#f6f3ee]"
                        } ${getPresetRatioStyle(preset)}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-black text-slate-950">
                          {preset.label}
                        </span>
                        <span className="block text-[11px] font-semibold text-slate-400">
                          {preset.width} x {preset.height}
                        </span>
                      </span>
                      {active ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : null}
                    </button>
                  );
                })}
              </div>
              </RailGroup>
          </aside>
      </div>
      ) : (
        <ResizerHero
          onFilesSelected={(selected) => processFiles(selected)}
          dragActive={dragActive}
          size={size}
          sizeInputs={sizeInputs}
          onSizeInputChange={(field, value) =>
            setSizeInputs((prev) => ({ ...prev, [field]: value }))
          }
          onApplySizeInputs={applySizeInputs}
          presets={RESIZE_PRESETS}
          onApplyPreset={applyPreset}
          outputFormat={outputFormat}
          onOutputFormatChange={setOutputFormat}
          onUrlImport={importImageUrlValue}
          urlImporting={isImportingUrl}
          recentFiles={recentExports}
          onClearRecentFiles={clearRecentExports}
        />
      )}

        {hasFiles && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/92 px-3 py-2.5 backdrop-blur">
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="hidden items-center gap-2 sm:flex">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black text-slate-500">
                  {files.length} image{files.length === 1 ? "" : "s"}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black text-slate-500">
                  {size.width} x {size.height}px
                </span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-black text-primary">
                  {exportFormat.toUpperCase()}
                </span>
              </div>
              <div className="grid flex-1 gap-2 sm:flex sm:flex-none sm:items-center">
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
                  className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-xs font-black text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                >
                  Reset all
                </button>
                <button
                  type="button"
                  onClick={() => setAutoFillTrigger((prev) => prev + 1)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-black text-primary transition hover:border-primary/40 hover:bg-primary/5"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Auto fill all
                </button>
                <button
                  type="button"
                  onClick={sendToOptimizer}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-xs font-black text-white transition hover:bg-slate-800"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Optimize resized images
                </button>
                <button
                  type="button"
                  onClick={downloadZIP}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-black text-white transition hover:bg-primary/90"
                >
                  <Package className="h-3.5 w-3.5" />
                  Download ZIP ({files.length})
                </button>
              </div>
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

