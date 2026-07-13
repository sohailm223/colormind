"use client";

import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import JSZip from "jszip";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import {
  Upload,
  Download,
  RotateCw,
  Maximize2,
  Minimize2,
  Package,
  Palette,
  FileImage,
  Lock,
  Unlock,
  Star,
  Images,
} from "lucide-react";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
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

const clampDimension = (value, fallback) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(16, Math.min(6000, Math.round(parsed)));
};

const fileToMime = (name) => {
  const ext = (name.split(".").pop() || "png").toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  return "image/png";
};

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
  { label: "Banner (16:9)", width: 1200, height: 400 },
  { label: "YouTube Thumbnail", width: 1280, height: 720 },
  { label: "Instagram Square", width: 1080, height: 1080 },
  { label: "Instagram Portrait", width: 1080, height: 1350 },
  { label: "Instagram Story", width: 1080, height: 1920 },
  { label: "Twitter Header", width: 1500, height: 500 },
  { label: "Facebook Cover", width: 1200, height: 630 },
  { label: "LinkedIn Banner", width: 1200, height: 627 },
  { label: "Favicon", width: 200, height: 200 },
  { label: "Square 500x500", width: 500, height: 500 },
  { label: "Square 1000x1000", width: 1000, height: 1000 },
  { label: "Portrait 9:16", width: 720, height: 1280 },
];

const START_FEATURES = [
  ["Bulk Size", "Apply one size across every uploaded image.", Maximize2],
  ["High Quality", "Keep output crisp with fit and fill controls.", Lock],
  ["Formats", "Resize JPG, PNG, and WebP in one workflow.", FileImage],
  ["ZIP Export", "Download the whole resized batch together.", Package],
];

const ImageCanvas = memo(function ImageCanvas({
  index,
  file,
  width,
  height,
  bgColor,
  globalAutoFill,
  registerCanvas,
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
      autoFill();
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
  }, [autoFill, file]);

  useEffect(() => {
    if (imgRef.current) autoFill();
  }, [autoFill, width, height, bgColor]);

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

      offsetRef.current.x += dx;
      offsetRef.current.y += dy;

      const iw = img.naturalWidth * scaleRef.current;
      const ih = img.naturalHeight * scaleRef.current;
      const minX = Math.min(0, width - iw);
      const minY = Math.min(0, height - ih);

      offsetRef.current.x = Math.max(minX, Math.min(0, offsetRef.current.x));
      offsetRef.current.y = Math.max(minY, Math.min(0, offsetRef.current.y));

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

    const mimeType = bgColor === "transparent" ? "image/png" : fileToMime(file.name);
    const quality = mimeType === "image/jpeg" ? 0.92 : undefined;
    const downloadName =
      bgColor === "transparent"
        ? file.name.replace(/\.[^.]+$/, ".png")
        : file.name;

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = downloadName;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      },
      mimeType,
      quality
    );
  };

  return (
    <div className="group relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-500/10">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <FileImage className="h-4 w-4 flex-shrink-0 text-emerald-600" />
          <span className="truncate text-sm font-medium text-slate-700">{file.name}</span>
        </div>
        <span className="ml-2 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">
          {width}x{height}
        </span>
      </div>

      <div
        className="relative mb-4 overflow-hidden rounded-xl bg-slate-100 p-2"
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
            className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:scale-105 hover:bg-slate-100"
            title="Fit to canvas"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>

          <button
            type="button"
            onClick={autoFill}
            className="flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition-all hover:bg-emerald-700"
            title="Fill canvas"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Fill</span>
          </button>

          <button
            type="button"
            onClick={() => {
              rotateRef.current += 90;
              scheduleDraw();
            }}
            className="group flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:scale-105 hover:bg-slate-100"
            title="Rotate 90 degrees"
          >
            <RotateCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition-all hover:bg-emerald-700"
            title="Download image"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
});

export default function ImageResizer() {
  const [files, setFiles] = useState([]);
  const [size, setSize] = useState({ width: 1080, height: 1920 });
  const [sizeInputs, setSizeInputs] = useState({ width: "1080", height: "1920" });
  const [bgColor, setBgColor] = useState("#1a1a1a");
  const [lastSolidBgColor, setLastSolidBgColor] = useState("#1a1a1a");
  const [autoFillTrigger, setAutoFillTrigger] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [lockAspectRatio, setLockAspectRatio] = useState(false);
  const [autoHeight, setAutoHeight] = useState(false);
  const [fileAspectRatios, setFileAspectRatios] = useState([]);
  const [sourceAspectRatio, setSourceAspectRatio] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(1080 / 1920);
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

  const handleUpload = async (event) => {
    const uploadedFiles = Array.from(event.target.files || []).filter((file) =>
      SUPPORTED_TYPES.has(file.type)
    );
    setFiles(uploadedFiles);
    canvasRefs.current = [];

    const ratios = await Promise.all(uploadedFiles.map((file) => readImageRatio(file)));
    setFileAspectRatios(ratios);
    const ratio = ratios[0] || null;
    setSourceAspectRatio(ratio);
    if (autoHeight && ratio) {
      const width = clampDimension(sizeInputs.width, size.width);
      const height = Math.round(width / ratio);
      setSize({ width, height });
      setSizeInputs({ width: String(width), height: String(height) });
    }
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

    const droppedFiles = Array.from(e.dataTransfer.files || []).filter((file) =>
      SUPPORTED_TYPES.has(file.type)
    );
    setFiles(droppedFiles);
    canvasRefs.current = [];

    const ratios = await Promise.all(droppedFiles.map((file) => readImageRatio(file)));
    setFileAspectRatios(ratios);
    const ratio = ratios[0] || null;
    setSourceAspectRatio(ratio);
    if (autoHeight && ratio) {
      const width = clampDimension(sizeInputs.width, size.width);
      const height = Math.round(width / ratio);
      setSize({ width, height });
      setSizeInputs({ width: String(width), height: String(height) });
    }
  };

  const registerCanvas = useCallback((index, element) => {
    canvasRefs.current[index] = element;
  }, []);

  const downloadZIP = async () => {
    const zip = new JSZip();

    for (let i = 0; i < canvasRefs.current.length; i += 1) {
      const canvas = canvasRefs.current[i];
      if (!canvas) continue;

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png", 0.92)
      );
      if (!blob) continue;

      zip.file(`image-${i + 1}.png`, blob);
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "resized-images.zip";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="relative min-h-screen overflow-hidden bg-[#f6f3ee] pb-20 pt-12 text-slate-950 md:pt-16">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,78,59,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(6,78,59,0.055) 1px, transparent 1px)",
            backgroundSize: "34px 34px",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 md:px-6">
          <div className={hasFiles ? "" : "grid items-start gap-6 lg:grid-cols-[40%_60%]"}>
          {!hasFiles && (
            <section className="relative mb-6 grid items-center gap-6 p-0 md:pr-8">
              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
                  <Maximize2 className="h-3.5 w-3.5" />
                  Browser-first resizer
                </div>
                <h1 className="mt-6 max-w-2xl text-5xl font-medium leading-[0.92] text-slate-950 md:text-7xl">
                  Resize images without fighting dimensions.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
                  Bulk resizing with fit/fill controls, popular social presets, and ZIP export.
                </p>
                <div className="mt-8 flex flex-wrap gap-2 text-sm text-slate-600">
                  {["JPG", "PNG", "WebP", "Social presets", "ZIP Export"].map((format) => (
                    <span key={format} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
                      {format}
                    </span>
                  ))}
                </div>
              </div>

              {/* <div className="relative hidden min-h-[150px] items-center justify-center lg:flex">
                <div className="absolute left-10 top-4 h-20 w-36 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50" />
                <div className="relative rotate-6 rounded-3xl border-[8px] border-white bg-emerald-50 p-4 shadow-sm">
                  <Images className="h-20 w-32 text-primary" />
                </div>
                <span className="absolute bottom-2 right-12 flex h-11 w-11 items-center justify-center rounded-full bg-white text-emerald-600 shadow-sm">
                  <Maximize2 className="h-5 w-5" />
                </span>
              </div> */}
            </section>
          )}

          <div className="mb-6 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_28px_90px_rgba(15,23,42,0.08)]">
            <div
              className={`relative rounded-[1.35rem] p-8 sm:p-14 transition-all duration-300 ${
                dragActive
                  ? "border-2 border-emerald-400 bg-emerald-50"
                  : "border-2 border-dashed border-emerald-200 bg-[#fbfaf7] hover:border-emerald-400 hover:bg-emerald-50/50"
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
              <label
                htmlFor="fileInput"
                className="flex min-h-[360px] cursor-pointer flex-col items-center justify-center"
              >
                <div className="relative mb-6 flex h-32 w-44 items-center justify-center">
                  <span className="absolute left-2 top-4 h-20 w-28 rounded-2xl border-2 border-dashed border-primary/25 bg-primary/5" />
                  <span className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Maximize2 className="h-5 w-5" />
                  </span>
                  <span className="absolute bottom-1 left-0 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                    <Minimize2 className="h-5 w-5" />
                  </span>
                  <span className="relative flex h-24 w-28 rotate-3 items-center justify-center rounded-3xl border-[7px] border-white bg-emerald-50 text-primary shadow-sm">
                    <Images className="h-12 w-12" />
                  </span>
                </div>
                <p className="mb-2 text-2xl font-medium text-slate-950">Drop images to resize</p>
                <p className="mb-5 text-sm text-slate-500">
                  choose exact dimensions, presets, fit/fill, and ZIP export
                </p>
                <div className="mb-3 flex gap-2 text-xs text-slate-500">
                  <span className="rounded-lg border border-slate-200 bg-white px-4 py-2">JPG</span>
                  <span className="rounded-lg border border-slate-200 bg-white px-4 py-2">PNG</span>
                  <span className="rounded-lg border border-slate-200 bg-white px-4 py-2">WEBP</span>
                </div>
                <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white">
                  <Upload className="h-3.5 w-3.5" />
                  Click to browse
                </span>
                {hasFiles && (
                  <div className="mt-3 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2">
                    <p className="text-xs font-medium text-emerald-700">
                      {files.length} image{files.length > 1 ? "s" : ""} loaded
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>
          </div>

          {hasFiles && (
          <>
          <div className="mb-6 rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-[0_18px_55px_rgba(15,23,42,0.05)]">
            <div className="flex flex-col gap-6 lg:flex-row lg:flex-wrap lg:items-center">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Maximize2 className="h-4 w-4 text-emerald-600" />
                  Custom Size
                </span>
                <div className="flex flex-wrap items-center gap-3">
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
                    className="w-28 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/15"
                  />
                  <span className="font-medium text-emerald-700">x</span>
                  <input
                    type="number"
                    value={sizeInputs.height}
                    onChange={(e) => {
                      if (autoHeight) return;
                      const newHeight = e.target.value;
                      setSizeInputs((prev) => ({ ...prev, height: newHeight }));
                      
                      // If aspect ratio is locked, update width preview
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
                    className="w-28 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/15 disabled:bg-emerald-50 disabled:text-emerald-700"
                  />
                  <span className="text-sm text-slate-500">px</span>
                </div>
              </div>

              <div className="flex w-full min-w-0 flex-col gap-3 border-t border-slate-200 pt-5 lg:w-auto lg:min-w-[300px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-slate-700">Canvas Background</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBgColor(lastSolidBgColor)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                      transparentBg
                        ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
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
                    className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                      transparentBg
                        ? "bg-primary text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Transparent
                  </button>
                  <label
                    className={`flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 ${
                      transparentBg ? "opacity-45" : ""
                    }`}
                  >
                    <span
                      className="h-7 w-7 rounded-lg border border-slate-200"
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
                      className="h-8 w-8 cursor-pointer bg-transparent disabled:cursor-not-allowed"
                    />
                  </label>
                </div>
                <p className="text-xs leading-5 text-slate-500">
                  {transparentBg
                    ? "Transparent canvas enabled. Downloads export as PNG to preserve alpha."
                    : "Solid canvas fills empty areas with your selected color."}
                </p>
              </div>

              <button
                type="button"
                onClick={toggleLockAspectRatio}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all ${
                  lockAspectRatio
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
                title={lockAspectRatio ? "Aspect ratio locked" : "Click to lock aspect ratio"}
              >
                {lockAspectRatio ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" />
                )}
                <span className="text-xs">{(aspectRatio).toFixed(2)}</span>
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
                className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-all ${
                  autoHeight
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
                title="Calculate height from the uploaded image aspect ratio when width changes"
              >
                Auto Height
                {sourceAspectRatio > 0 && (
                  <span className="text-xs opacity-80">
                    {(1 / sourceAspectRatio).toFixed(2)}x
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setAutoFillTrigger((prev) => prev + 1)}
                className="ml-auto flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Auto Fill All
              </button>

              {hasFiles && (
                <button
                  type="button"
                  onClick={downloadZIP}
                  className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Package className="h-3.5 w-3.5" />
                  Download All ({files.length})
                </button>
              )}
            </div>
          </div>

          {/* Presets Section */}
          <div className="mb-6 rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-[0_18px_55px_rgba(15,23,42,0.05)]">
            <div className="mb-4 flex items-center gap-2">
              <Star className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-medium text-slate-700">Popular Presets</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
              {RESIZE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium transition-all ${
                    size.width === preset.width && size.height === preset.height
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {files.map((file, i) => (
                <ImageCanvas
                  key={`${file.name}-${file.size}-${file.lastModified}-${i}`}
                  index={i}
                  file={file}
                  width={size.width}
                  height={getAutoHeightForIndex(i)}
                  bgColor={bgColor}
                  globalAutoFill={autoFillTrigger}
                  registerCanvas={registerCanvas}
                />
              ))}
            </div>
          </>
          )}
        </div>

        {!hasFiles && (
          <div className="relative mt-8  mx-auto max-w-7xl p-4  overflow-hidden rounded-[1.5rem] bg-white/70 p-5">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                  Resize workflow
                </p>
                <h2 className="mt-2 text-2xl font-medium text-slate-950">
                  Set the size once, export everything cleanly.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-600">
                Built for thumbnails, stories, product grids, banners, and quick production batches.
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
              className="resizer-feature-swiper !max-w-full !overflow-hidden"
            >
              {[...START_FEATURES, ...START_FEATURES].map(([title, copy, Icon], index) => (
                <SwiperSlide key={`${title}-${index}`} className="resizer-feature-slide">
                  <div className="flex min-h-36 flex-col justify-between rounded-2xl bg-[#f6f3ee] h-full px-4 py-4">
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

        <section className=" bg-white px-4 py-16 md:px-6">
          <div className="mx-auto max-w-7xl">
            <ToolSeoContent {...TOOL_SEO["image-resizer"]} />
          </div>
        </section>
        
        <style jsx global>{`
          .resizer-feature-swiper .swiper-wrapper {
            align-items: stretch;
            display: flex;
            transition-timing-function: linear !important;
          }

          .resizer-feature-swiper .swiper-slide {
            flex-shrink: 0;
            height: auto;
          }

          .resizer-feature-swiper .resizer-feature-slide {
            width: calc((100% - 18px) / 2) !important;
          }

          @media (min-width: 640px) {
            .resizer-feature-swiper .resizer-feature-slide {
              width: calc((100% - 36px) / 3) !important;
            }
          }

          @media (min-width: 1024px) {
            .resizer-feature-swiper .resizer-feature-slide {
              width: calc((100% - 54px) / 4) !important;
            }
          }
        `}</style>
    </>
  );
}
