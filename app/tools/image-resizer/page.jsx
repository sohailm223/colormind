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
} from "lucide-react";

const ImageResizerInfo = dynamic(() => import("./ImageResizerInfo"), {
  loading: () => null,
});
const InternalToolsLinks = dynamic(
  () => import("@/app/components/InternalToolsLinks"),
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

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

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

    const mimeType = fileToMime(file.name);
    const quality = mimeType === "image/jpeg" ? 0.92 : undefined;

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = file.name;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      },
      mimeType,
      quality
    );
  };

  return (
    <div className="group relative rounded-2xl border border-gray-700/50 bg-gradient-to-br from-gray-800/80 to-gray-900/80 p-5 backdrop-blur-sm transition-all duration-300 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/10">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <FileImage className="h-4 w-4 flex-shrink-0 text-blue-400" />
          <span className="truncate text-sm font-medium text-gray-300">{file.name}</span>
        </div>
        <span className="ml-2 rounded-md bg-gray-700/50 px-2 py-1 text-xs text-gray-500">
          {width}x{height}
        </span>
      </div>

      <div className="relative mb-4 overflow-hidden rounded-xl bg-gray-900/50 p-2">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="mx-auto cursor-move rounded-lg border border-gray-700/50 bg-gray-900 shadow-lg transition-colors hover:border-blue-500/50"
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
            className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-gray-700 accent-blue-500"
          />
        </div>

        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={autoFit}
            className="flex items-center justify-center gap-1 rounded-lg bg-gray-700/80 px-3 py-2 text-xs text-white transition-all hover:scale-105 hover:bg-gray-600"
            title="Fit to canvas"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>

          <button
            type="button"
            onClick={autoFill}
            className="flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-3 py-2 text-xs text-white transition-all hover:scale-105 hover:from-blue-500 hover:to-blue-400 hover:shadow-lg hover:shadow-blue-500/50"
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
            className="group flex items-center justify-center gap-1 rounded-lg bg-gray-700/80 px-3 py-2 text-xs text-white transition-all hover:scale-105 hover:bg-gray-600"
            title="Rotate 90 degrees"
          >
            <RotateCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-2 text-xs text-white transition-all hover:scale-105 hover:from-green-600 hover:to-emerald-600 hover:shadow-lg hover:shadow-green-500/50"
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
  const [autoFillTrigger, setAutoFillTrigger] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const dragDepthRef = useRef(0);

  const canvasRefs = useRef([]);

  const applySizeInputs = useCallback(() => {
    const safeWidth = clampDimension(sizeInputs.width, size.width);
    const safeHeight = clampDimension(sizeInputs.height, size.height);

    setSize({ width: safeWidth, height: safeHeight });
    setSizeInputs({ width: String(safeWidth), height: String(safeHeight) });
  }, [size.height, size.width, sizeInputs.height, sizeInputs.width]);

  const handleUpload = (event) => {
    const uploadedFiles = Array.from(event.target.files || []).filter((file) =>
      SUPPORTED_TYPES.has(file.type)
    );
    setFiles(uploadedFiles);
    canvasRefs.current = [];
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

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files || []).filter((file) =>
      SUPPORTED_TYPES.has(file.type)
    );
    setFiles(droppedFiles);
    canvasRefs.current = [];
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
      <div className="relative min-h-screen bg-default p-4 pt-32 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.18),transparent_48%),radial-gradient(circle_at_50%_72%,rgba(37,99,235,0.12),transparent_52%)]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-6 text-center">
            <h1 className="mb-6 font-heading text-5xl font-light leading-relaxed md:text-6xl">
              <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-blue-400 bg-clip-text text-transparent">
                Resize Images for
              </span>{" "}
              <span className="font-medium text-white">Web, Social, and Apps</span>
            </h1>

            <p className="mx-auto max-w-3xl text-md leading-relaxed text-gray-100">
              Fast bulk resizing with drag, fit/fill controls, and one-click ZIP export.
              Built for developers, marketers, and creators.
            </p>
          </div>

          <div className="mb-6 grid gap-4 lg:grid-cols-[15%_70%_15%]">
            <div />

            <div
              className={`relative rounded-xl p-6 sm:p-12 transition-all duration-300 ${
                dragActive
                  ? "border border-blue-400/60 bg-[#0d141c]"
                  : "border border-gray-700 bg-[#0D141C] hover:border-blue-500/50"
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
                className="flex h-full cursor-pointer flex-col items-center justify-center"
              >
                <div className="relative mb-4">
                  <div className="absolute inset-0 animate-pulse rounded-full bg-blue-500/20 blur-2xl" />
                  <Upload className="relative h-16 w-16 text-[#84BFE3]" />
                </div>
                <p className="mb-2 text-xl font-bold text-gray-100">Drop your images here</p>
                <p className="mb-4 text-sm text-gray-400">or click to browse your files</p>
                <div className="mb-3 flex gap-2 text-xs text-gray-400">
                  <span className="rounded-lg border border-gray-700/50 bg-gray-800/80 px-3 py-1.5">JPG</span>
                  <span className="rounded-lg border border-gray-700/50 bg-gray-800/80 px-3 py-1.5">PNG</span>
                  <span className="rounded-lg border border-gray-700/50 bg-gray-800/80 px-3 py-1.5">WEBP</span>
                </div>
                {files.length > 0 && (
                  <div className="mt-3 rounded-lg border border-blue-500/30 bg-gradient-to-r from-blue-500/20 to-blue-400/20 px-4 py-2">
                    <p className="text-xs font-medium text-blue-300">
                      {files.length} image{files.length > 1 ? "s" : ""} loaded
                    </p>
                  </div>
                )}
              </label>
            </div>

            <div />
          </div>

          <div className="mb-6 rounded-xl border border-gray-700/50 bg-gradient-to-br from-gray-800/40 to-gray-900/40 p-4 backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="mr-1 text-xs font-semibold text-blue-400">Custom Size:</span>
                <div className="flex items-center gap-2 rounded-lg border-2 border-blue-500/50 bg-gradient-to-r from-blue-500/20 to-blue-400/20 p-2 shadow-lg shadow-blue-500/20">
                  <input
                    type="number"
                    value={sizeInputs.width}
                    onChange={(e) =>
                      setSizeInputs((prev) => ({ ...prev, width: e.target.value }))
                    }
                    onBlur={applySizeInputs}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") applySizeInputs();
                    }}
                    placeholder="Width"
                    className="w-20 rounded border border-blue-500/30 bg-gray-900/80 px-2 py-1 text-sm text-white outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                  />
                  <span className="font-bold text-blue-400">x</span>
                  <input
                    type="number"
                    value={sizeInputs.height}
                    onChange={(e) =>
                      setSizeInputs((prev) => ({ ...prev, height: e.target.value }))
                    }
                    onBlur={applySizeInputs}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") applySizeInputs();
                    }}
                    placeholder="Height"
                    className="w-20 rounded border border-blue-500/30 bg-gray-900/80 px-2 py-1 text-sm text-white outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-gray-800/80 p-2 px-3">
                <Palette className="h-3.5 w-3.5 text-gray-400" />
                <span className="text-xs text-gray-400">BG:</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-7 w-10 cursor-pointer rounded bg-transparent"
                />
              </div>

              <button
                type="button"
                onClick={() => setAutoFillTrigger((prev) => prev + 1)}
                className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-3 py-2 text-sm font-medium text-white transition-all hover:scale-105 hover:from-blue-500 hover:to-blue-400 hover:shadow-lg hover:shadow-blue-500/50"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Auto Fill All
              </button>

              {files.length > 0 && (
                <button
                  type="button"
                  onClick={downloadZIP}
                  className="ml-auto flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-2 text-sm font-medium text-white transition-all hover:scale-105 hover:from-green-600 hover:to-emerald-600 hover:shadow-lg hover:shadow-green-500/50"
                >
                  <Package className="h-3.5 w-3.5" />
                  Download All ({files.length})
                </button>
              )}
            </div>
          </div>

          {files.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {files.map((file, i) => (
                <ImageCanvas
                  key={`${file.name}-${file.size}-${file.lastModified}-${i}`}
                  index={i}
                  file={file}
                  width={size.width}
                  height={size.height}
                  bgColor={bgColor}
                  globalAutoFill={autoFillTrigger}
                  registerCanvas={registerCanvas}
                />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <div className="relative mb-6 inline-block">
                <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-3xl" />
                <FileImage className="relative h-20 w-20 text-gray-600" />
              </div>
              <p className="mb-2 text-xl text-gray-400">No images yet</p>
              <p className="text-sm text-gray-600">Upload some images to start resizing</p>
            </div>
          )}
        </div>

        <ImageResizerInfo />
        <div className="mx-auto max-w-7xl px-2">
          <InternalToolsLinks currentToolSlug="image-resizer" />
        </div>
      </div>
    </>
  );
}
