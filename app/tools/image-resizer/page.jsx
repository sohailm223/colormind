"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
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
import ImageResizerInfo from "./ImageResizerInfo";
import GradientBackground from "@/app/components/BgGlow";
import PresetTabsCarousel from "./PresetTabsCarousel";
import InternalToolsLinks from "@/app/components/InternalToolsLinks";

/* ===========================
   ✅ SINGLE IMAGE CANVAS
=========================== */
function ImageCanvas({
  file,
  width,
  height,
  bgColor,
  globalAutoFill,
  register,
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  const scaleRef = useRef(1);
  const rotateRef = useRef(0);
  const offsetRef = useRef({ x: 0, y: 0 });

  // ✅ Image Loader with useMemo
  const img = useMemo(() => {
    const image = new window.Image();
    image.src = URL.createObjectURL(file);
    return image;
  }, [file]);

  // ✅ DRAW FUNCTION
  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!imgRef.current || !canvas) return;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    const iw = imgRef.current.naturalWidth;
    const ih = imgRef.current.naturalHeight;
    const scale = scaleRef.current;
    const { x, y } = offsetRef.current;

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate((rotateRef.current * Math.PI) / 180);
    ctx.translate(-width / 2, -height / 2);
    ctx.drawImage(imgRef.current, x, y, iw * scale, ih * scale);
    ctx.restore();
  };

  // ✅ AUTO FILL
  const autoFill = () => {
    if (!imgRef.current) return;
    const iw = imgRef.current.naturalWidth;
    const ih = imgRef.current.naturalHeight;

    const scale = Math.max(width / iw, height / ih);
    scaleRef.current = scale;

    offsetRef.current = {
      x: (width - iw * scale) / 2,
      y: (height - ih * scale) / 2,
    };

    draw();
  };

  // ✅ FIT (CONTAIN)
  const autoFit = () => {
    if (!imgRef.current) return;
    const iw = imgRef.current.naturalWidth;
    const ih = imgRef.current.naturalHeight;

    const scale = Math.min(width / iw, height / ih);
    scaleRef.current = scale;

    offsetRef.current = {
      x: (width - iw * scale) / 2,
      y: (height - ih * scale) / 2,
    };

    draw();
  };

  // ✅ INITIAL AUTO FIT
  useEffect(() => {
    img.onload = () => {
      imgRef.current = img;
      autoFill();
    };
  }, [img]);

  // ✅ REDRAW when width, height, or bgColor changes
  useEffect(() => {
    if (imgRef.current && canvasRef.current) {
      autoFill();
    }
  }, [width, height, bgColor]);

  // ✅ AUTO FILL FOR ALL (triggered by parent)
  useEffect(() => {
    if (globalAutoFill && imgRef.current) {
      autoFill();
    }
  }, [globalAutoFill]);

  // ✅ DRAG WITH BOUNDARY (Pointer + Mouse + Touch)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.style.touchAction = "none";

    let dragging = false;
    let last = { x: 0, y: 0 };

    const getPoint = (ev) => {
      if (ev && typeof ev.clientX === "number") return { x: ev.clientX, y: ev.clientY };
      if (ev && ev.touches && ev.touches[0]) return { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
      return null;
    };

    const onDown = (e) => {
      e.preventDefault();
      const p = getPoint(e);
      if (!p) return;
      dragging = true;
      last = { x: p.x, y: p.y };

      if (e.pointerId && canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      }
    };

    const onMove = (e) => {
      if (!dragging) return;

      const p = getPoint(e);
      if (!p) return;

      if (!imgRef.current) {
        last = { x: p.x, y: p.y };
        return;
      }

      const dx = p.x - last.x;
      const dy = p.y - last.y;

      offsetRef.current.x += dx;
      offsetRef.current.y += dy;

      const iw = imgRef.current.naturalWidth * scaleRef.current;
      const ih = imgRef.current.naturalHeight * scaleRef.current;
      const minX = Math.min(0, width - iw);
      const minY = Math.min(0, height - ih);

      offsetRef.current.x = Math.max(minX, Math.min(0, offsetRef.current.x));
      offsetRef.current.y = Math.max(minY, Math.min(0, offsetRef.current.y));

      last = { x: p.x, y: p.y };
      draw();
    };

    const onUp = (e) => {
      dragging = false;
      if (e && e.pointerId && canvas.releasePointerCapture) {
        try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      }
    };

    canvas.addEventListener("pointerdown", onDown, { passive: false });
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);

    canvas.addEventListener("mousedown", onDown, { passive: false });
    window.addEventListener("mousemove", onMove, { passive: false });
    window.addEventListener("mouseup", onUp);

    canvas.addEventListener("touchstart", onDown, { passive: false });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);

    return () => {
      canvas.style.touchAction = "";
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);

      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);

      canvas.removeEventListener("touchstart", onDown);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [width, height]);

  // ✅ REGISTER FOR ZIP DOWNLOAD
  useEffect(() => {
    if (canvasRef.current) {
      register(() => canvasRef.current.toDataURL());
    }
  }, [register]);

  // ✅ CALCULATE DISPLAY SIZE (max 300px for large canvases)
  const getDisplaySize = () => {
    const maxSize = 300;
    const scale = Math.min(maxSize / width, maxSize / height, 1);
    return {
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    };
  };

  const displaySize = getDisplaySize();

  return (
    <div className="group relative bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm p-5 rounded-2xl border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <FileImage className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <span className="text-sm text-gray-300 truncate font-medium">
            {file.name}
          </span>
        </div>
        <span className="text-xs text-gray-500 bg-gray-700/50 px-2 py-1 rounded-md ml-2">
          {width}×{height}
        </span>
      </div>

      {/* Canvas */}
      <div className="relative mb-4 rounded-xl overflow-hidden bg-gray-900/50 p-2">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="border border-gray-700/50 rounded-lg bg-gray-900 shadow-lg cursor-move mx-auto hover:border-blue-500/50 transition-colors"
          style={{
            width: `${displaySize.width}px`,
            height: `${displaySize.height}px`,
            imageRendering: "high-quality",
          }}
        />
      </div>

      {/* Controls */}
      <div className="space-y-3">
        {/* Zoom Slider */}
        <div className="flex items-center gap-3">
          <input
            type="range"
            min="0.3"
            max="3"
            step="0.1"
            defaultValue="1"
            onChange={(e) => {
              scaleRef.current = parseFloat(e.target.value);
              draw();
            }}
            className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={autoFit}
            className="flex items-center justify-center gap-1 px-3 py-2 bg-gray-700/80 hover:bg-gray-600 text-white text-xs rounded-lg transition-all hover:scale-105"
            title="Fit to canvas"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>

          <button
            onClick={autoFill}
            className="flex items-center justify-center gap-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-xs rounded-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50"
            title="Fill canvas"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Fill</span>
          </button>
          
          <button
            onClick={() => {
              rotateRef.current += 90;
              draw();
            }}
            className="group flex items-center justify-center gap-1 px-3 py-2 bg-gray-700/80 hover:bg-gray-600 text-white text-xs rounded-lg transition-all hover:scale-105"
            title="Rotate 90°"
          >
            <RotateCw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-90" />
          </button>

          <button
            onClick={() => {
              const link = document.createElement("a");
              const ext = file.name.split(".").pop().toLowerCase();
              const mimeType =
                ext === "jpg" || ext === "jpeg"
                  ? "image/jpeg"
                  : ext === "webp"
                    ? "image/webp"
                    : "image/png";
              const quality = mimeType === "image/jpeg" ? 0.95 : undefined;

              link.download = file.name;
              link.href = canvasRef.current.toDataURL(mimeType, quality);
              link.click();
            }}
            className="flex items-center justify-center gap-1 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white text-xs rounded-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-green-500/50"
            title="Download image"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===========================
   ✅ MAIN IMAGE TOOL PAGE
=========================== */
export default function ImageResizer() {
  const [files, setFiles] = useState([]);
  const [size, setSize] = useState({ width: 1080, height: 1920 });
  const [bgColor, setBgColor] = useState("#1a1a1a");
  const [autoFillTrigger, setAutoFillTrigger] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const canvasExportRefs = useRef([]);

  const handleUpload = (e) => {
    const uploadedFiles = Array.from(e.target.files).filter((file) =>
      ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)
    );
    setFiles(uploadedFiles);
  };

  // ✅ DRAG AND DROP
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files).filter((file) =>
      ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)
    );
    setFiles(droppedFiles);
  };

  // ✅ BULK ZIP DOWNLOAD
  const downloadZIP = async () => {
    const zip = new JSZip();

    canvasExportRefs.current.forEach((getDataURL, index) => {
      const data = getDataURL().split(",")[1];
      zip.file(`image-${index + 1}.png`, data, { base64: true });
    });

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "resized-images.zip";
    a.click();
  };

  return (
    <>
      <GradientBackground />
      <div className="min-h-screen bg-default text-white relative p-4 pt-32">
        <div className="max-w-7xl mx-auto">
          
          {/* Hero Statement */}
          <div className="text-center mb-6">
            <h1 className="text-5xl md:text-6xl mb-6 font-heading font-light leading-relaxed">
              <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-blue-400 bg-clip-text text-transparent">
                Resize Images Like 
              </span>
              {" "}
              <span className="text-white font-medium">A Creative Pro</span>
            </h1>
            
            <p className="text-md text-gray-100 max-w-3xl mx-auto leading-relaxed">
              Transform, adjust, and perfect your images with studio-level precision. 
              Built for creators who demand quality without compromise.
            </p>
          </div>

          {/* Main Content Grid - 70/30 Split */}
          <div className="grid lg:grid-cols-[15%_70%_15%] gap-4 mb-6">
            <div></div>
            {/* LEFT: Upload Zone (70%) */}
            <div
              className={`relative rounded-xl p-6 sm:p-12 transition-all duration-300 ${
                dragActive
                  ? "border-[#314b6e]"
                  : "border-gray-700 bg-[#0D141C] hover:border-blue-500/50"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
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
                className="cursor-pointer flex flex-col items-center justify-center h-full"
              >
                <div className="relative mb-4">
                  <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full animate-pulse"></div>
                  <Upload className="relative w-16 h-16 text-[#84BFE3]" />
                </div>
                <p className="text-xl font-bold mb-2 text-gray-100">
                  Drop your images here
                </p>
                <p className="text-sm text-gray-400 mb-4">
                  or click to browse your files
                </p>
                <div className="flex gap-2 text-xs text-gray-400 mb-3">
                  <span className="px-3 py-1.5 bg-gray-800/80 rounded-lg border border-gray-700/50 hover:border-blue-500/50 transition-colors">
                    📷 JPG
                  </span>
                  <span className="px-3 py-1.5 bg-gray-800/80 rounded-lg border border-gray-700/50 hover:border-blue-500/50 transition-colors">
                    🖼️ PNG
                  </span>
                  <span className="px-3 py-1.5 bg-gray-800/80 rounded-lg border border-gray-700/50 hover:border-blue-500/50 transition-colors">
                    ✨ WEBP
                  </span>
                </div>
                {files.length > 0 && (
                  <div className="mt-3 px-4 py-2 bg-gradient-to-r from-blue-500/20 to-blue-400/20 border border-blue-500/30 rounded-lg">
                    <p className="text-xs text-blue-300 font-medium">
                      ✓ {files.length} image{files.length > 1 ? "s" : ""} loaded
                    </p>
                  </div>
                )}
              </label>
            </div>
<div></div>
            {/* RIGHT: Preset Carousel (30%) */}
            {/* <div className="rounded-xl p-4 overflow-y-auto max-h-[400px] d-none">
              <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-400" />
                Quick Presets
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Choose platform-ready sizes
              </p>

             
              <PresetTabsCarousel size={size} setSize={setSize} />
            </div> */}
          </div>

          {/* Controls Panel */}
          <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm p-4 rounded-xl border border-gray-700/50 mb-6">
            <div className="flex flex-wrap gap-3 items-center">
              
              {/* Custom Size */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-blue-400 mr-1">
                  Custom Size:
                </span>
                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-500/20 to-blue-400/20 border-2 border-blue-500/50 rounded-lg p-2 shadow-lg shadow-blue-500/20">
                  <input
                    type="number"
                    value={size.width}
                    onChange={(e) =>
                      setSize({ ...size, width: +e.target.value })
                    }
                    placeholder="Width"
                    className="bg-gray-900/80 border border-blue-500/30 rounded px-2 py-1 outline-none w-20 text-white text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                  />
                  <span className="text-blue-400 font-bold">×</span>
                  <input
                    type="number"
                    value={size.height}
                    onChange={(e) =>
                      setSize({ ...size, height: +e.target.value })
                    }
                    placeholder="Height"
                    className="bg-gray-900/80 border border-blue-500/30 rounded px-2 py-1 outline-none w-20 text-white text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
              </div>

              {/* Background Color */}
              <div className="flex items-center gap-2 bg-gray-800/80 rounded-lg p-2 px-3">
                <Palette className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-xs text-gray-400">BG:</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-7 w-10 rounded cursor-pointer bg-transparent"
                />
              </div>

              {/* Auto Fill All - FIXED */}
              <button
                onClick={() => setAutoFillTrigger((prev) => prev + 1)}
                className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-sm rounded-lg font-medium transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Auto Fill All
              </button>

              {/* Download ZIP */}
              {files.length > 0 && (
                <button
                  onClick={downloadZIP}
                  className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white text-sm rounded-lg font-medium transition-all hover:scale-105 hover:shadow-lg hover:shadow-green-500/50 ml-auto"
                >
                  <Package className="w-3.5 h-3.5" />
                  Download All ({files.length})
                </button>
              )}
            </div>
          </div>

          {/* Images Grid */}
          {files.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {files.map((file, i) => (
                <ImageCanvas
                  key={i}
                  file={file}
                  width={size.width}
                  height={size.height}
                  bgColor={bgColor}
                  globalAutoFill={autoFillTrigger}
                  register={(fn) => (canvasExportRefs.current[i] = fn)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
                <FileImage className="relative w-20 h-20 text-gray-600" />
              </div>
              <p className="text-xl text-gray-400 mb-2">No images yet</p>
              <p className="text-sm text-gray-600">
                Upload some images to start resizing
              </p>
            </div>
          )}
        </div>

        <ImageResizerInfo />
        <div className="max-w-7xl mx-auto px-2">
          <InternalToolsLinks currentToolSlug="image-resizer" />
        </div>
      </div>
    </>
  );
}


