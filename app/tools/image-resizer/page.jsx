"use client";

import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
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
  Search,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TOOL_SEO } from "@/data/toolSeo";
import { RESIZER_TO_OPTIMIZER_KEY, saveImageHandoff } from "@/lib/browserImageHandoff";
import { imageUrlToFile } from "@/lib/imageUrlToFile";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";
import { AVIF_FORMAT, AVIF_FALLBACK_FORMAT, canEncodeAvif } from "@/lib/imageFormats";

const SUPPORTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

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

// Practical sizes grouped by the destination they are designed for.
const RESIZE_PRESETS = [
  { label: "Website hero", category: "Web", width: 1920, height: 1080 },
  { label: "Website banner", category: "Web", width: 1920, height: 600 },
  { label: "Open Graph / link preview", category: "Web", width: 1200, height: 630 },
  { label: "Blog featured image", category: "Web", width: 1200, height: 800 },
  { label: "Article image", category: "Web", width: 1200, height: 675 },
  { label: "Email header", category: "Web", width: 1200, height: 600 },
  { label: "Instagram square post", category: "Social", width: 1080, height: 1080 },
  { label: "Instagram portrait post", category: "Social", width: 1080, height: 1350 },
  { label: "Instagram Story / Reel", category: "Social", width: 1080, height: 1920 },
  { label: "Facebook post", category: "Social", width: 1200, height: 630 },
  { label: "Facebook cover", category: "Social", width: 1640, height: 624 },
  { label: "X post", category: "Social", width: 1600, height: 900 },
  { label: "X profile header", category: "Social", width: 1500, height: 500 },
  { label: "LinkedIn post", category: "Social", width: 1200, height: 627 },
  { label: "LinkedIn banner", category: "Social", width: 1584, height: 396 },
  { label: "Pinterest Pin", category: "Social", width: 1000, height: 1500 },
  { label: "YouTube thumbnail", category: "Video", width: 1280, height: 720 },
  { label: "YouTube channel art", category: "Video", width: 2560, height: 1440 },
  { label: "Short-form vertical video", category: "Video", width: 1080, height: 1920 },
  { label: "Square product image", category: "Shop", width: 1600, height: 1600 },
  { label: "Product portrait", category: "Shop", width: 1200, height: 1500 },
  { label: "Shop banner", category: "Shop", width: 1920, height: 600 },
  { label: "Marketplace listing", category: "Shop", width: 2000, height: 2000 },
  { label: "App icon", category: "Apps", width: 1024, height: 1024 },
  { label: "Favicon", category: "Apps", width: 512, height: 512 },
  { label: "App Store screenshot", category: "Apps", width: 1290, height: 2796 },
  { label: "Profile avatar", category: "Apps", width: 400, height: 400 },
];

const PRESET_KINDS = ["All", "Web", "Social", "Video", "Shop", "Apps"];

/* Settings live under quiet captions, not collapsible boxes. */
const RailSection = ({ icon: Icon, title, meta, children }) => (
  <section className="border-t border-slate-200/80 pt-3">
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        <Icon className="h-3.5 w-3.5 text-primary" />
        {title}
      </span>
      {meta ? <span className="text-[15px] font-semibold text-slate-400">{meta}</span> : null}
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

const getPresetKind = (preset) => preset.category || "Web";

const UploadedImageThumbnail = memo(function UploadedImageThumbnail({
  file,
  className = "",
  sizes = "48px",
}) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setPreviewFailed(false);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <span className={className} aria-hidden="true">
      <span className="relative block h-full w-full overflow-hidden bg-slate-100">
        {previewUrl && !previewFailed ? (
          <Image
            src={previewUrl}
            alt=""
            fill
            sizes={sizes}
            unoptimized
            onError={() => setPreviewFailed(true)}
            className="object-cover"
          />
        ) : (
          <span className="grid h-full w-full place-items-center bg-primary/10 text-primary">
            <FileImage className="h-4 w-4" />
          </span>
        )}
      </span>
    </span>
  );
});

const ImageCanvas = memo(function ImageCanvas({
  index,
  previewId,
  file,
  displayName,
  onRename,
  width,
  height,
  bgColor,
  outputFormat,
  globalAutoFill,
  showSafeGuides,
  registerCanvas,
  initialFitMode = "fill",
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const frameRef = useRef(null);
  const previewFrameRef = useRef(null);
  const draggingRef = useRef(false);
  const [previewFrameWidth, setPreviewFrameWidth] = useState(520);
  const [scaleValue, setScaleValue] = useState(1);

  const scaleRef = useRef(1);
  const rotateRef = useRef(0);
  const offsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const frame = previewFrameRef.current;
    if (!frame) return undefined;

    const measure = () => setPreviewFrameWidth(frame.clientWidth || 520);
    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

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
    setScaleValue(Math.max(0.3, Math.min(3, scale)));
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
    setScaleValue(Math.max(0.3, Math.min(3, scale)));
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
    const maxWidth = Math.max(160, previewFrameWidth - 28);
    const maxHeight = 480;
    const scale = Math.min(maxWidth / width, maxHeight / height, 1);
    return {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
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
      URL.revokeObjectURL(url);
    });
  };

  return (
    <article id={previewId} className="scroll-mt-6 flex flex-col">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <FileImage className="h-4 w-4 flex-shrink-0 text-primary" />
          <input
            type="text"
            value={displayName}
            onChange={(event) => onRename(index, event.target.value)}
            onBlur={(event) => {
              if (!event.target.value.trim()) onRename(index, file.name);
            }}
            onClick={(event) => event.currentTarget.select()}
            aria-label={`Rename ${file.name}`}
            className="min-w-0 flex-1 truncate rounded-md bg-transparent px-1 py-1 text-[15px] font-medium text-slate-700 outline-none transition hover:bg-white/70 focus:bg-white focus:ring-2 focus:ring-primary/15"
            title="Click to rename output file"
          />
        </div>
        <div className="ml-2 flex flex-shrink-0 items-center gap-1.5">
          <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-[15px] font-semibold text-slate-500">
            {width} × {height}
          </span>
          <DropdownMenu open={controlsOpen} onOpenChange={setControlsOpen}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-expanded={controlsOpen}
                aria-label={controlsOpen ? "Close resize controls" : "Open resize controls"}
                title="Open resize controls"
                className={`grid h-9 w-9 place-items-center rounded-xl transition ${
                  controlsOpen
                    ? "bg-primary text-white"
                    : "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="bottom"
              align="end"
              sideOffset={8}
              className="w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 p-4"
            >
              <DropdownMenuLabel className="px-0 pb-3 pt-0 text-slate-500">
                Resize controls
              </DropdownMenuLabel>
              <div className="space-y-3">
                <label className="block text-[15px] font-semibold text-slate-700">
                  Image scale
                  <input
                    type="range"
                    min="0.3"
                    max="3"
                    step="0.1"
                    value={scaleValue}
                    onChange={(event) => {
                      const nextScale = parseFloat(event.target.value);
                      scaleRef.current = nextScale;
                      setScaleValue(nextScale);
                      scheduleDraw();
                    }}
                    aria-label={`Scale ${displayName} in the output canvas`}
                    className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-primary"
                  />
                </label>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={autoFit}
                    className="flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                    title="Fit image inside the canvas"
                    aria-label="Fit image inside canvas"
                  >
                    <Minimize2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={autoFill}
                    className="flex h-10 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary/90"
                    title="Fill the canvas"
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
                    className="group flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                    title="Rotate 90 degrees"
                    aria-label="Rotate image 90 degrees"
                  >
                    <RotateCw className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="flex h-10 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary/90"
                    title="Download image"
                    aria-label="Download resized image"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-[15px] leading-5 text-slate-500">
                  Drag the preview to reposition the image within {width} × {height}px.
                </p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div
        ref={previewFrameRef}
        className="relative mb-3 flex min-h-[320px] max-h-[32rem] items-center justify-center overflow-hidden rounded-[1.35rem] bg-[#efeee7] p-4"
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
          className={`mx-auto cursor-move rounded-xl shadow-[0_14px_40px_rgba(15,23,42,0.10)] ${
            bgColor === "transparent" ? "bg-transparent" : "bg-white"
          }`}
          style={{
            width: `${displaySize.width}px`,
            height: `${displaySize.height}px`,
            imageRendering: "high-quality",
          }}
        />
        {showSafeGuides ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-md border border-dashed border-white/90 shadow-[0_0_0_1px_rgba(15,23,42,0.45)]"
            style={{
              width: `${displaySize.width * 0.8}px`,
              height: `${displaySize.height * 0.8}px`,
            }}
          >
            <span className="absolute left-1/2 top-0 h-full border-l border-dashed border-white/55" />
            <span className="absolute left-0 top-1/2 w-full border-t border-dashed border-white/55" />
          </div>
        ) : null}
      </div>

    </article>
  );
});

export default function ImageResizer() {
  const router = useRouter();
  const [files, setFiles] = useState([]);
  const [fileNames, setFileNames] = useState([]);
  const [size, setSize] = useState({ width: 1080, height: 1080 });
  const [sizeInputs, setSizeInputs] = useState({ width: "1080", height: "1080" });
  const [bgColor, setBgColor] = useState("#1a1a1a");
  const [lastSolidBgColor, setLastSolidBgColor] = useState("#1a1a1a");
  const [outputFormat, setOutputFormat] = useState("png");
  const [presetFilter, setPresetFilter] = useState("All");
  const [presetSearch, setPresetSearch] = useState("");
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [queueMinimized, setQueueMinimized] = useState(false);
  const [isSendingToOptimizer, setIsSendingToOptimizer] = useState(false);
  const [avifReady, setAvifReady] = useState(null);
  const [autoFillTrigger, setAutoFillTrigger] = useState(0);
  const [showSafeGuides, setShowSafeGuides] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");

  useEffect(() => {
    if (imageUrlError) toast.error(imageUrlError);
  }, [imageUrlError]);

  useEffect(() => {
    if (!presetsOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setPresetsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [presetsOpen]);

  const [lockAspectRatio, setLockAspectRatio] = useState(false);
  const [autoHeight, setAutoHeight] = useState(true);
  const [startupFitMode, setStartupFitMode] = useState("fill");
  const [fileAspectRatios, setFileAspectRatios] = useState([]);
  const [sourceAspectRatio, setSourceAspectRatio] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(1);
  const dragDepthRef = useRef(0);
  const hasFiles = files.length > 0;
  const transparentBg = bgColor === "transparent";

  useEffect(() => {
    document.body.classList.toggle("resizer-workspace-active", hasFiles);
    return () => document.body.classList.remove("resizer-workspace-active");
  }, [hasFiles]);

  // AVIF exports only leave the browser as AVIF when the browser can encode it,
  // so every download path (single, ZIP, optimizer handoff) shares one format.
  const avifUnsupported = outputFormat === AVIF_FORMAT && avifReady === false;
  const exportFormat = avifUnsupported ? AVIF_FALLBACK_FORMAT : outputFormat;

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

    setQueueMinimized(false);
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
    setAutoHeight(false);
    setLockAspectRatio(true);
    setPresetsOpen(false);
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

  const clearAllFiles = useCallback(() => {
    setFiles([]);
    setFileNames([]);
    setFileAspectRatios([]);
    setSourceAspectRatio(null);
    setAutoFillTrigger(0);
    canvasRefs.current = [];
    setQueueMinimized(false);
  }, []);

  const downloadZIP = async () => {
    const zip = new JSZip();

    for (let i = 0; i < canvasRefs.current.length; i += 1) {
      const canvas = canvasRefs.current[i];
      if (!canvas) continue;

      const blob = await canvasToBlob(canvas, exportFormat);
      if (!blob) continue;

      zip.file(getExportName(fileNames[i] || files[i]?.name, exportFormat, i + 1), blob);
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
    if (isSendingToOptimizer) return;
    setIsSendingToOptimizer(true);

    try {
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

      if (!payload.length) {
        toast.error("No resized images are ready to send to the optimizer.");
        return;
      }

      await saveImageHandoff(RESIZER_TO_OPTIMIZER_KEY, payload).catch(async () => {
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
      });

      trackEvent("related_tool_handoff", {
        from_tool: "image-resizer",
        to_tool: "image-optimizer",
        file_count: payload.length,
      });
      router.push("/tools/image-optimizer");
    } catch (error) {
      console.error("Image Resizer handoff failed:", error);
      toast.error("Could not send the resized images. Downloading them as a ZIP instead.");
      try {
        await downloadZIP();
      } catch (downloadError) {
        console.error("Resized image ZIP fallback failed:", downloadError);
        toast.error("The image transfer and ZIP download both failed. Please try again.");
      }
    } finally {
      setIsSendingToOptimizer(false);
    }
  };

  const activePreset = RESIZE_PRESETS.find(
    (preset) => size.width === preset.width && size.height === preset.height,
  );
  const visiblePresets = RESIZE_PRESETS.filter((preset) => {
    const matchesCategory = presetFilter === "All" || getPresetKind(preset) === presetFilter;
    const query = presetSearch.trim().toLowerCase();
    const matchesSearch = !query || `${preset.label} ${preset.category} ${preset.width} ${preset.height}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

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

      <div className="relative min-h-screen w-full bg-[#f6f3ee] text-slate-950">
        {!hasFiles ? (
          <section className="w-full px-5 py-8 sm:px-6 md:px-8 md:py-10 xl:px-10 2xl:px-12">
            <div className="mb-7 max-w-4xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Free online image tool</p>
              <h1 className="mt-3 font-heading text-4xl leading-tight text-slate-950 sm:text-5xl">
                Bulk Image Resizer and Cropper
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
                Resize one image or a complete batch to exact pixel dimensions, preserve the aspect ratio, or start with a ready-made size for websites, shops, apps, and social media.
              </p>
            </div>
            <div className="grid w-full gap-5 2xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.55fr)]">
              <section
                className={`rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-6 ${
                  dragActive ? "ring-2 ring-primary/30" : ""
                }`}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <div className={`flex min-h-[300px] flex-col items-center justify-center rounded-[1.4rem] border-2 border-dashed px-5 py-10 text-center transition ${dragActive ? "border-primary bg-primary/5" : "border-slate-200 bg-[#fbfaf7] hover:border-primary/40 hover:bg-primary/[0.025]"}`}>
                  <input
                    type="file"
                    aria-label="Choose images to resize"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.avif"
                    onChange={handleUpload}
                    className="sr-only"
                    id="fileInput"
                  />
                  <span className="grid h-16 w-16 place-items-center rounded-[1.25rem] bg-primary/10 text-primary">
                    <Upload className="h-8 w-8" strokeWidth={1.7} />
                  </span>
                  <h2 className="mt-5 font-heading text-3xl text-slate-950">
                    {isReadingFiles ? "Preparing your images…" : "Drop images to get started"}
                  </h2>
                  <p className="mt-2 max-w-xl text-[15px] leading-6 text-slate-500">
                    Add one image or a batch. Your source files stay on this device while you resize.
                  </p>
                  <label
                    htmlFor="fileInput"
                    className="mt-6 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-slate-950 px-6 text-[15px] font-semibold text-white transition hover:bg-primary"
                  >
                    <Upload className="h-4 w-4" />
                    Choose images
                  </label>
                  <p className="mt-4 text-[15px] font-semibold text-slate-400">
                    JPG · PNG · WebP · AVIF
                  </p>
                </div>

                <form onSubmit={importImageUrl} className="mt-4 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                    <Link2 className="h-4 w-4 shrink-0 text-primary" />
                    <label className="sr-only" htmlFor="resizer-image-url-hero">
                      Paste a direct image URL
                    </label>
                    <input
                      id="resizer-image-url-hero"
                      type="url"
                      value={imageUrl}
                      onChange={(event) => {
                        setImageUrl(event.target.value);
                        if (imageUrlError) setImageUrlError("");
                      }}
                      placeholder="Or paste a direct image URL"
                      className="h-11 min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-slate-950 outline-none placeholder:text-slate-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!imageUrl.trim() || isImportingUrl}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-[15px] font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                  >
                    {isImportingUrl ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    Add from URL
                  </button>
                </form>
              </section>

              <aside className="flex flex-col justify-between rounded-[1.75rem] bg-white p-6 shadow-[6px_7px_0_#181818] ring-1 ring-slate-950 sm:p-7">
                <div>
                  <p className="text-[15px] font-semibold uppercase tracking-[0.24em] text-primary">Quick setup</p>
                  <h2 className="mt-3 max-w-md font-heading text-3xl leading-tight text-slate-950">
                    Choose the output before uploading.
                  </h2>
                  <p className="mt-3 max-w-lg text-[15px] leading-6 text-slate-600">
                    These defaults apply to the whole batch and remain editable in the workspace.
                  </p>
                </div>
                <div className="mt-7 grid gap-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Canvas size</p><span className="text-xs text-slate-400">pixels</span></div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <input inputMode="numeric" value={sizeInputs.width} onChange={(event) => setSizeInputs((current) => ({ ...current, width: event.target.value }))} onBlur={applySizeInputs} aria-label="Output width" className="h-11 min-w-0 rounded-xl bg-[#f0ede5] px-3 text-center text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/35" />
                      <span className="text-slate-400">×</span>
                      <input inputMode="numeric" value={sizeInputs.height} onChange={(event) => setSizeInputs((current) => ({ ...current, height: event.target.value }))} onBlur={applySizeInputs} aria-label="Output height" className="h-11 min-w-0 rounded-xl bg-[#f0ede5] px-3 text-center text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/35" />
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Popular sizes</p>
                    <div className="grid grid-cols-3 gap-2">{RESIZE_PRESETS.slice(0, 3).map((preset) => <button key={preset.label} type="button" onClick={() => applyPreset(preset)} aria-pressed={size.width === preset.width && size.height === preset.height} className={`min-h-11 rounded-xl px-2 text-xs font-semibold transition ${size.width === preset.width && size.height === preset.height ? "bg-primary text-white" : "bg-[#f0ede5] text-slate-600 hover:bg-primary/10 hover:text-primary"}`}>{preset.label}</button>)}</div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Output format</p>
                    <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#f0ede5] p-1">{OUTPUT_FORMATS.map((format) => <button key={format.value} type="button" onClick={() => setOutputFormat(format.value)} aria-pressed={outputFormat === format.value} className={`h-9 rounded-lg text-xs font-semibold transition ${outputFormat === format.value ? "bg-primary text-white shadow-sm" : "text-slate-500 hover:bg-white/70 hover:text-slate-950"}`}>{format.label}</button>)}</div>
                  </div>
                  <div className="rounded-xl bg-primary/10 p-3 text-xs leading-5 text-slate-600"><span className="font-semibold text-primary">Auto height is on.</span> After upload, height follows the source aspect ratio unless you choose a fixed preset.</div>
                </div>
              </aside>
            </div>
          </section>
        ) : (
          <>
          <div className="grid min-h-[calc(100svh-1rem)] w-full gap-4 bg-[#f3f2ec] px-3 py-3 sm:px-5 sm:py-4 xl:grid-cols-[320px_minmax(0,1fr)]">
            <aside className="min-w-0 rounded-[1.5rem] bg-white p-4 sm:p-5 xl:sticky xl:top-4 xl:max-h-[calc(100svh-2rem)] xl:overflow-y-auto">
              <header className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[15px] font-semibold uppercase tracking-[0.22em] text-primary">Image Resizer</p>
                  <h2 className="mt-1 font-heading text-2xl text-slate-950">Resize setup</h2>
                </div>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <SlidersHorizontal className="h-5 w-5" />
                </span>
              </header>
              <p className="mt-2 text-[15px] leading-5 text-slate-500">Choose the output frame. The same settings apply to every uploaded image.</p>

              <input
                type="file"
                aria-label="Add images to resize"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.avif"
                onChange={handleUpload}
                className="sr-only"
                id="fileInput"
              />
              <label
                htmlFor="fileInput"
                className="mt-4 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#fbfaf7] text-[15px] font-semibold text-slate-700 transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
              >
                <Upload className="h-4 w-4" />
                Add more images
              </label>

              <form onSubmit={importImageUrl} className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 pl-3">
                <Link2 className="h-4 w-4 shrink-0 text-primary" />
                <label className="sr-only" htmlFor="resizer-image-url-settings">Paste a direct image URL</label>
                <input
                  id="resizer-image-url-settings"
                  type="url"
                  value={imageUrl}
                  onChange={(event) => {
                    setImageUrl(event.target.value);
                    if (imageUrlError) setImageUrlError("");
                  }}
                  placeholder="Add image from URL"
                  className="h-10 min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-slate-950 outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!imageUrl.trim() || isImportingUrl}
                  aria-label="Add image from URL"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-950 text-white transition hover:bg-primary disabled:bg-slate-200 disabled:text-slate-400"
                >
                  {isImportingUrl ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                </button>
              </form>

              <div className="mt-5 space-y-5">
                <RailSection icon={Maximize2} title="Canvas size" meta={`${size.width} × ${size.height}`}>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
                    <label className="min-w-0 text-[15px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                      Width
                      <input
                        type="number"
                        min="16"
                        max="6000"
                        inputMode="numeric"
                        value={sizeInputs.width}
                        onChange={(event) => {
                          const newWidth = event.target.value;
                          setSizeInputs((prev) => ({ ...prev, width: newWidth }));
                          const parsedWidth = Number(newWidth);
                          if (Number.isFinite(parsedWidth) && parsedWidth > 0) {
                            if (autoHeight && sourceAspectRatio > 0) {
                              setSizeInputs((prev) => ({ ...prev, height: String(Math.round(parsedWidth / sourceAspectRatio)) }));
                            } else if (lockAspectRatio && aspectRatio > 0) {
                              setSizeInputs((prev) => ({ ...prev, height: String(Math.round(parsedWidth / aspectRatio)) }));
                            }
                          }
                        }}
                        onBlur={applySizeInputs}
                        onKeyDown={(event) => { if (event.key === "Enter") applySizeInputs(); }}
                        aria-label="Width in pixels"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-2.5 text-[15px] font-semibold text-slate-950 outline-none transition focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15"
                      />
                    </label>
                    <span className="pb-3 text-[15px] font-semibold text-slate-400">×</span>
                    <label className="min-w-0 text-[15px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                      Height
                      <input
                        type="number"
                        min="16"
                        max="6000"
                        inputMode="numeric"
                        value={sizeInputs.height}
                        onChange={(event) => {
                          if (autoHeight) return;
                          const newHeight = event.target.value;
                          setSizeInputs((prev) => ({ ...prev, height: newHeight }));
                          if (lockAspectRatio && aspectRatio > 0) {
                            const parsedHeight = Number(newHeight);
                            if (Number.isFinite(parsedHeight) && parsedHeight > 0) {
                              setSizeInputs((prev) => ({ ...prev, width: String(Math.round(parsedHeight * aspectRatio)) }));
                            }
                          }
                        }}
                        onBlur={applySizeInputs}
                        onKeyDown={(event) => { if (event.key === "Enter") applySizeInputs(); }}
                        disabled={autoHeight}
                        aria-label="Height in pixels"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-2.5 text-[15px] font-semibold text-slate-950 outline-none transition focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 disabled:text-slate-400"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleLockAspectRatio}
                      aria-pressed={lockAspectRatio}
                      className={`inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition ${lockAspectRatio ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:text-primary"}`}
                    >
                      {lockAspectRatio ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      {lockAspectRatio ? "Ratio locked" : "Lock ratio"}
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
                      className={`inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition ${autoHeight ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:text-primary"}`}
                    >
                      <MoveVertical className="h-3.5 w-3.5" />
                      Auto height
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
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
                          setAspectRatio(ratio);
                          setAutoHeight(false);
                          setLockAspectRatio(true);
                        }}
                        className={`h-8 rounded-lg text-[15px] font-semibold transition ${Math.abs(aspectRatio - ratio) < 0.02 ? "bg-primary/10 text-primary" : "border border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary"}`}
                      >
                        {ratioLabel}
                      </button>
                    ))}
                  </div>
                </RailSection>

                <button
                  type="button"
                  onClick={() => {
                    setPresetFilter("All");
                    setPresetSearch("");
                    setPresetsOpen(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[0.045] p-3 text-left transition hover:border-primary/40 hover:bg-primary/[0.08]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm">
                    <Sparkles className="h-4.5 w-4.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-slate-950">Presets</span>
                    <span className="block truncate text-[15px] font-semibold text-slate-500">
                      {activePreset ? activePreset.label : `${RESIZE_PRESETS.length} ready-made sizes`}
                    </span>
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[15px] font-semibold text-primary">Browse</span>
                </button>

                <RailSection icon={Palette} title="Background" meta={transparentBg ? "Transparent" : lastSolidBgColor.toUpperCase()}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBgColor(lastSolidBgColor)}
                      aria-pressed={!transparentBg}
                      aria-label="Use a solid background"
                      className={`grid h-9 w-9 place-items-center rounded-xl transition ${transparentBg ? "border border-slate-200 bg-white text-slate-500 hover:text-primary" : "bg-primary text-white"}`}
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
                      aria-label="Use a transparent background"
                      className={`grid h-9 w-9 place-items-center rounded-xl transition ${transparentBg ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-500 hover:text-primary"}`}
                    >
                      <Grid3x3 className="h-4 w-4" />
                    </button>
                    <label className={`ml-auto flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pl-2.5 pr-1.5 ${transparentBg ? "opacity-45" : ""}`}>
                      <span className="text-[15px] font-semibold text-slate-500">Colour</span>
                      <span className="h-6 w-6 rounded-md border border-slate-200" style={{ backgroundColor: lastSolidBgColor }} />
                      <input
                        type="color"
                        value={lastSolidBgColor}
                        onChange={(event) => {
                          setLastSolidBgColor(event.target.value);
                          setBgColor(event.target.value);
                        }}
                        disabled={transparentBg}
                        aria-label="Canvas background colour"
                        className="h-7 w-7 cursor-pointer bg-transparent disabled:cursor-not-allowed"
                      />
                    </label>
                  </div>
                </RailSection>

                <RailSection icon={FileImage} title="Export format" meta={exportFormat.toUpperCase()}>
                  <div className="grid grid-cols-4 gap-2">
                    {OUTPUT_FORMATS.map((format) => (
                      <button
                        key={format.value}
                        type="button"
                        onClick={() => setOutputFormat(format.value)}
                        aria-pressed={outputFormat === format.value}
                        className={`h-9 rounded-xl text-[15px] font-semibold transition ${outputFormat === format.value ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:text-primary"}`}
                      >
                        {format.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[15px] leading-4 text-slate-400">
                    {avifUnsupported ? "AVIF encoding is unavailable here; export will use WebP." : "The source image never leaves your browser."}
                  </p>
                </RailSection>
              </div>
            </aside>

            <main className="flex min-w-0 flex-col rounded-[1.5rem] bg-white p-4 sm:p-5 xl:max-h-[calc(100svh-2rem)]">
              <header className="mb-4 flex flex-wrap items-end justify-between gap-4 pb-2 xl:pr-[22rem]">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.2em] text-primary">
                    <Images className="h-4 w-4" />
                    {files.length} image{files.length === 1 ? "" : "s"} ready
                  </p>
                  <h1 className="mt-1 font-heading text-2xl text-slate-950 sm:text-3xl">Preview and crop</h1>
                  <p className="mt-1 text-[15px] leading-5 text-slate-500">
                    Canvas {size.width} × {size.height}px · drag an image to reposition it.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoFillTrigger((prev) => prev + 1)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-semibold text-slate-600 transition hover:border-primary/35 hover:text-primary"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Fill all
                  </button>
                  <button
                    type="button"
                    aria-pressed={showSafeGuides}
                    onClick={() => setShowSafeGuides((current) => !current)}
                    className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-[15px] font-semibold transition ${showSafeGuides ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-primary/35 hover:text-primary"}`}
                  >
                    <Grid3x3 className="h-3.5 w-3.5" />
                    Safe guides
                  </button>
                  <button
                    type="button"
                    onClick={sendToOptimizer}
                    disabled={isSendingToOptimizer}
                    aria-label="Send resized images to Image Optimizer"
                    title="Open Image Optimizer with these resized images loaded."
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-semibold text-slate-600 transition hover:border-primary/35 hover:text-primary disabled:cursor-wait disabled:opacity-60"
                  >
                    {isSendingToOptimizer ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Zap className="h-3.5 w-3.5" />
                    )}
                    {isSendingToOptimizer ? "Preparing files…" : "Send to Image Optimizer"}
                  </button>
                  <button
                    type="button"
                    onClick={downloadZIP}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[15px] font-semibold text-white transition hover:bg-primary/90"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download ZIP
                  </button>
                </div>
              </header>

              <div className={`grid min-h-0 min-w-0 flex-1 grid-cols-1 content-start gap-4 overflow-y-auto pb-2 ${files.length > 1 ? "2xl:grid-cols-2" : ""}`}>
                {files.map((file, index) => (
                  <ImageCanvas
                    key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                    index={index}
                    previewId={`resize-preview-${index}`}
                    file={file}
                    displayName={fileNames[index] || file.name}
                    onRename={renameFile}
                    width={size.width}
                    height={getAutoHeightForIndex(index)}
                    bgColor={bgColor}
                    outputFormat={exportFormat}
                    globalAutoFill={autoFillTrigger}
                    showSafeGuides={showSafeGuides}
                    registerCanvas={registerCanvas}
                    initialFitMode={startupFitMode}
                  />
                ))}
              </div>
            </main>

          </div>

          {hasFiles ? (
            <aside
              className={`relative z-20 mx-3 mt-3 sm:mx-5 xl:fixed xl:right-6 xl:top-20 xl:mx-0 xl:mt-0 ${queueMinimized ? "xl:w-[210px]" : "xl:w-80"}`}
              aria-label="Uploaded image queue"
            >
              {queueMinimized ? (
                <button
                  type="button"
                  onClick={() => setQueueMinimized(false)}
                  aria-expanded="false"
                  className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 text-left shadow-[0_18px_55px_rgba(15,23,42,0.18)] backdrop-blur transition hover:border-primary/40"
                >
                  <span className="relative block h-11 w-[3.25rem] shrink-0">
                    {files.slice(0, 3).map((file, index) => (
                      <UploadedImageThumbnail
                        key={`${file.name}-${file.lastModified}-${index}`}
                        file={file}
                        sizes="40px"
                        className={`absolute top-0 h-10 w-10 overflow-hidden rounded-xl border-2 border-white shadow-md ${
                          index === 0
                            ? "left-0 z-30"
                            : index === 1
                              ? "left-2 z-20 -rotate-6"
                              : "left-4 z-10 rotate-6"
                        }`}
                      />
                    ))}
                    <span className="absolute -right-1 -top-1 z-40 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[15px] font-semibold leading-none text-white ring-2 ring-white">
                      {files.length}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-slate-950">Uploaded images</span>
                    <span className="block text-[15px] font-semibold text-slate-500">{files.length} file{files.length === 1 ? "" : "s"}</span>
                  </span>
                  <Maximize2 className="h-4 w-4 text-slate-400" />
                </button>
              ) : (
                <div className="overflow-hidden rounded-[1.35rem] bg-white shadow-[0_12px_35px_rgba(15,23,42,0.08)] xl:shadow-[0_18px_55px_rgba(15,23,42,0.18)]">
                  <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Images className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] font-semibold text-slate-950">Uploaded images</span>
                        <span className="block text-[15px] font-semibold text-slate-500">{files.length} file{files.length === 1 ? "" : "s"} in this batch</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQueueMinimized(true)}
                      aria-label="Minimize uploaded image list"
                      title="Minimize file list"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-primary/30 hover:text-primary"
                    >
                      <Minimize2 className="h-4 w-4" />
                    </button>
                  </header>
                  <ul className="max-h-[min(48vh,26rem)] space-y-1.5 overflow-y-auto p-2.5">
                    {files.map((file, index) => (
                      <li key={`${file.name}-${file.lastModified}-${index}`} className="group flex items-center gap-2 rounded-xl border border-slate-100 bg-white p-2 shadow-sm transition hover:border-primary/30 hover:bg-primary/[0.025]">
                        <button
                          type="button"
                          onClick={() => document.getElementById(`resize-preview-${index}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                          title="Jump to image preview"
                        >
                          <span className="relative h-11 w-11 shrink-0">
                            <UploadedImageThumbnail
                              file={file}
                              sizes="44px"
                              className="h-full w-full overflow-hidden rounded-lg border border-slate-200 shadow-sm"
                            />
                            <span className="absolute -bottom-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-slate-950 px-1 text-[15px] font-semibold leading-none text-white ring-2 ring-white">
                              {index + 1}
                            </span>
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-semibold text-slate-950">{fileNames[index] || file.name}</span>
                            <span className="block text-[15px] font-semibold uppercase text-slate-400">
                              {(file.type || file.name.split(".").pop() || "image").replace("image/", "")} · {(file.size / (1024 * 1024)).toFixed(file.size >= 1024 * 1024 ? 1 : 2)} MB
                            </span>
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFileAt(index)}
                          aria-label={`Remove ${fileNames[index] || file.name}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <footer className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3">
                    <label htmlFor="fileInput" className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-[15px] font-semibold text-slate-600 transition hover:border-primary/35 hover:text-primary">
                      <Upload className="h-3.5 w-3.5" />
                      Add more
                    </label>
                    <button type="button" onClick={clearAllFiles} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-[15px] font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500">
                      Clear batch
                    </button>
                  </footer>
                </div>
              )}
            </aside>
          ) : null}
          </>
        )}

        {!hasFiles && !isReadingFiles && !isImportingUrl ? (
          <section className="w-full px-5 pb-16 sm:px-6 md:px-8 xl:px-10 2xl:px-12">
            <div className="mx-auto mb-10 grid max-w-7xl gap-3 md:grid-cols-3">
              <Link
                href="/tools/image-optimizer"
                className="rounded-2xl border border-slate-200 bg-white/80 p-5 transition hover:border-primary/35 hover:bg-white"
              >
                <h2 className="text-lg text-slate-950">Optimize resized images</h2>
                <p className="mt-2 text-[15px] leading-6 text-slate-600">
                  Reduce file weight after setting the final pixel dimensions.
                </p>
              </Link>
              <Link
                href="/tools/image-compressor"
                className="rounded-2xl border border-slate-200 bg-white/80 p-5 transition hover:border-primary/35 hover:bg-white"
              >
                <h2 className="text-lg text-slate-950">Compress to a target KB size</h2>
                <p className="mt-2 text-[15px] leading-6 text-slate-600">
                  Aim for limits such as 100KB, 200KB, or a custom file size.
                </p>
              </Link>
              <Link
                href="/tools/image-converter"
                className="rounded-2xl border border-slate-200 bg-white/80 p-5 transition hover:border-primary/35 hover:bg-white"
              >
                <h2 className="text-lg text-slate-950">Convert the image format</h2>
                <p className="mt-2 text-[15px] leading-6 text-slate-600">
                  Use the converter when changing formats is the main task.
                </p>
              </Link>
            </div>
            <ToolSeoContent {...TOOL_SEO["image-resizer"]} />
          </section>
        ) : null}
      </div>

      {presetsOpen ? (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <section role="dialog" aria-modal="true" aria-labelledby="resize-presets-title" className="flex max-h-[min(90svh,52rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
            <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[15px] font-semibold uppercase tracking-[0.22em] text-primary">Resize presets</p>
                <h2 id="resize-presets-title" className="mt-1 font-heading text-2xl text-slate-950">Choose a ready-made size</h2>
                <p className="mt-1 text-[15px] leading-5 text-slate-500">Presets set exact pixel dimensions and lock the matching ratio.</p>
              </div>
              <button type="button" onClick={() => setPresetsOpen(false)} aria-label="Close resize presets" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-950">
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <label className="flex h-11 items-center gap-3 rounded-xl border border-slate-200 bg-[#fbfaf7] px-3.5">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="sr-only">Search resize presets</span>
                <input value={presetSearch} onChange={(event) => setPresetSearch(event.target.value)} placeholder="Search a platform or size" className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-slate-950 outline-none placeholder:text-slate-400" />
                <span className="text-[15px] font-semibold text-slate-400">{visiblePresets.length} sizes</span>
              </label>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {PRESET_KINDS.map((kind) => (
                  <button key={kind} type="button" onClick={() => setPresetFilter(kind)} className={`shrink-0 rounded-full px-3.5 py-2 text-[15px] font-semibold uppercase tracking-[0.1em] transition ${presetFilter === kind ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-500 hover:border-primary/35 hover:text-primary"}`}>
                    {kind}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
              {visiblePresets.length ? visiblePresets.map((preset) => {
                const active = size.width === preset.width && size.height === preset.height;
                return (
                  <button key={`${preset.label}-${preset.width}x${preset.height}`} type="button" onClick={() => applyPreset(preset)} className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${active ? "border-primary/45 bg-primary/[0.06]" : "border-slate-200 bg-white hover:border-primary/35 hover:bg-[#fbfaf7]"}`}>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#f6f3ee]">
                      <span className={`rounded border ${active ? "border-primary bg-primary/20" : "border-slate-400 bg-white"} ${getPresetRatioStyle(preset)}`} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-slate-950">{preset.label}</span>
                      <span className="mt-0.5 block text-[15px] font-semibold text-slate-500">{preset.width} × {preset.height}px · {preset.category}</span>
                    </span>
                    {active ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : null}
                  </button>
                );
              }) : (
                <p className="col-span-full py-12 text-center text-[15px] font-semibold text-slate-500">No presets match that search. Try a platform name or a different category.</p>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
