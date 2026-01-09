"use client";

import React, { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import createWorkerPool from "../../lib/workerPool";
import { emitEvent } from "../../lib/analytics";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";
import {
  Upload,
  Download,
  RotateCw,
  Package,
  Palette,
  FileImage,
} from "lucide-react";

const EXAMPLE_PREVIEW =
  "/mnt/data/41b59aad-8cd7-4b49-8f3a-425fad81535e.png";
const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const ADV_KEY = "colormind_advanced_v1";
const DEFAULT_QUALITY = 0.82;

// -----------------------
// Toasts Component
// -----------------------
function Toasts({ toasts, dismiss }) {
  return (
    <div className="fixed top-4 right-4 space-y-2 z-50">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-2 rounded shadow text-sm ${
            t.type === "error"
              ? "bg-red-600 text-white"
              : "bg-zinc-800 text-white"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            <span>{t.message}</span>
            <button
              onClick={() => dismiss(t.id)}
              className="text-xs opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// -----------------------
// Stat Component
// -----------------------
function Stat({ label, value, highlight }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="text-xs text-zinc-400">{label}</span>
      <span
        className={`text-sm font-medium ${
          highlight ? "text-green-400" : "text-zinc-100"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// -----------------------
// Main Component
// -----------------------
export default function ImageOptimizer() {
  // core state
  const [files, setFiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [lastReport, setLastReport] = useState(null);

  // global output for all images
  const [globalOutput, setGlobalOutput] = useState("same");

  // advanced
  const [poolSize, setPoolSize] = useState(2);
  const [forceServer, setForceServer] = useState(false);
  const [serverThresholdMB, setServerThresholdMB] = useState(2);
  const [autoOptimizeOnUpload, setAutoOptimizeOnUpload] = useState(false);

  // advanced modal
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // resize modal
  const [resizeModalOpen, setResizeModalOpen] = useState(false);
  const [imageMeta, setImageMeta] = useState({
    width: 0,
    height: 0,
    size: 0,
  });
  const [currentFileForResize, setCurrentFileForResize] = useState(null);
  const [selectedWidth, setSelectedWidth] = useState(2000);
  const [dontAskResize, setDontAskResize] = useState(false);
  const [previewForResize, setPreviewForResize] =
    useState(EXAMPLE_PREVIEW);
  const [applyToAllLarge, setApplyToAllLarge] = useState(false);

  // toasts
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const addToast = (msg, type = "success", ttl = 3500) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message: msg, type }]);
    if (ttl) {
      setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== id));
      }, ttl);
    }
  };
  const dismissToast = (id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  };

  // worker pool
  const poolRef = useRef(null);
  useEffect(() => {
    poolRef.current = createWorkerPool({ size: poolSize });
    return () => {
      if (poolRef.current) {
        poolRef.current.terminate();
        poolRef.current = null;
      }
    };
  }, [poolSize]);

  // helper to update file by id
  const updateFile = (id, patch) =>
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...patch } : f))
    );

  const readable = (b) => {
    if (!b && b !== 0) return "-";
    if (b === 0) return "0 B";
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(2)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  };

  // -----------------------
  // Advanced settings store
  // -----------------------
  const loadAdvanced = () => {
    try {
      const raw = localStorage.getItem(ADV_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const saveAdvanced = (obj) => {
    try {
      localStorage.setItem(ADV_KEY, JSON.stringify(obj));
    } catch {}
  };

  useEffect(() => {
    const cores =
      typeof navigator !== "undefined"
        ? navigator.hardwareConcurrency || 2
        : 2;
    const suggested = Math.max(
      1,
      Math.min(4, Math.floor(cores / 2) || 1)
    );
    const adv = loadAdvanced();
    if (adv) {
      setPoolSize(adv.poolSize ?? suggested);
      setForceServer(Boolean(adv.forceServer));
      setServerThresholdMB(adv.serverThresholdMB ?? 2);
      setAutoOptimizeOnUpload(Boolean(adv.autoOptimizeOnUpload));
      if (typeof adv.dontAskResize === "boolean") {
        setDontAskResize(Boolean(adv.dontAskResize));
      }
    } else {
      setPoolSize(suggested);
      setForceServer(false);
      setServerThresholdMB(2);
      setAutoOptimizeOnUpload(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -----------------------
  // Read image meta
  // -----------------------
  async function readImageMeta(file) {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        size: file.size,
      };
    } catch {
      return new Promise((resolve) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          resolve({
            width: img.width,
            height: img.height,
            size: file.size,
          });
          URL.revokeObjectURL(url);
        };
        img.onerror = () => {
          resolve({
            width: 0,
            height: 0,
            size: file.size,
          });
          URL.revokeObjectURL(url);
        };
        img.src = url;
      });
    }
  }

  // -----------------------
  // File input / upload
  // -----------------------
  const handleFiles = async (list) => {
    const arr = [];
    const toAutoOptimizeIds = [];

    for (let f of list) {
      if (!f || !f.type) continue;
      const mime = f.type === "image/jpg" ? "image/jpeg" : f.type;
      if (!allowed.includes(mime)) continue;

      const pUrl = URL.createObjectURL(f);
      const id = crypto.randomUUID();
      const fileObj = {
        id,
        file: f,
        previewUrl: pUrl,
        name: f.name,
        size: f.size,
        output: globalOutput, // use current global format
        optimizedBlob: null,
        optimizedUrl: null,
        optimizedSize: null,
        status: "pending",
        progress: 0,
        compare: 50,
        usingServer: false,
        message: null,
        messageType: null,
      };

      const meta = await readImageMeta(f);
      if (meta.width > 2000 && !dontAskResize) {
        fileObj.status = "awaiting_resize";
        fileObj.meta = meta;
        arr.push(fileObj);
        setFiles((prev) => [...prev, fileObj]);
        setCurrentFileForResize({ id, fileObj });
        setImageMeta({
          width: meta.width,
          height: meta.height,
          size: meta.size,
        });
        setPreviewForResize(pUrl || EXAMPLE_PREVIEW);
        setSelectedWidth(2000);
        setResizeModalOpen(true);
        continue;
      }

      arr.push(fileObj);
      toAutoOptimizeIds.push(id);
    }

    if (arr.length > 0) {
      setFiles((prev) => {
        const existing = new Set(prev.map((p) => p.id));
        const toAdd = arr.filter((a) => !existing.has(a.id));
        return [...prev, ...toAdd];
      });
      setCurrentIndex((i) => Math.max(0, i ?? 0));
    }

    if (autoOptimizeOnUpload && toAutoOptimizeIds.length > 0) {
      setTimeout(() => {
        toAutoOptimizeIds.forEach((id) => {
          reoptimize(id).catch(() => {});
        });
      }, 150);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer?.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  // -----------------------
  // Server & client optimize
  // -----------------------
  const optimizeServer = async (file, outFormat, preset) => {
    const form = new FormData();
    form.append("file", file);
    form.append("output", outFormat);
    form.append("preset", JSON.stringify(preset));

    const res = await fetch("/api/optimize-sharp", {
      method: "POST",
      body: form,
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(
        `Server optimization failed${txt ? `: ${txt}` : ""}`
      );
    }

    const blob = await res.blob();
    return blob;
  };

  const compressMainThread = async (
    fileLike,
    outMime,
    quality,
    maxDim = null
  ) => {
    const bitmap = await createImageBitmap(fileLike);
    const w = bitmap.width;
    const h = bitmap.height;
    let targetW = w;
    let targetH = h;

    if (maxDim && Math.max(w, h) > maxDim) {
      const scale = maxDim / Math.max(w, h);
      targetW = Math.max(1, Math.round(w * scale));
      targetH = Math.max(1, Math.round(h * scale));
    }

    if (!Number.isFinite(targetW) || targetW < 1) {
      targetW = Math.max(1, w || 1);
    }
    if (!Number.isFinite(targetH) || targetH < 1) {
      targetH = Math.max(1, h || 1);
    }

    const cnv = document.createElement("canvas");
    cnv.width = targetW;
    cnv.height = targetH;
    const ctx = cnv.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    return await new Promise((res) =>
      cnv.toBlob(
        (b) => res(b),
        outMime || fileLike.type,
        quality
      )
    );
  };

  const submitOptimize = async (item, { quality, maxDim = null }) => {
    const outMime =
      item.output === "same"
        ? item.file.type
        : `image/${item.output}`;

    // Offscreen disabled, always main-thread (your current fix)
    const supportsOffscreen = false;

    const bigFile =
      item.size > serverThresholdMB * 1024 * 1024;

    const wantServer =
      forceServer || !supportsOffscreen || bigFile;

    try {
      updateFile(item.id, {
        status: "optimizing",
        progress: 10,
        usingServer: wantServer,
        message: "",
        messageType: "",
      });

      let blob = null;

      // Always main-thread for now
      blob = await compressMainThread(
        item.file,
        outMime,
        quality,
        maxDim
      );

      if (!blob) throw new Error("No output produced");

      if (blob.size >= item.size) {
        updateFile(item.id, {
          status: "skipped",
          progress: 100,
          optimizedBlob: null,
          optimizedSize: item.size,
          message:
            "Already optimal — no size reduction possible",
          messageType: "info",
        });
        return null;
      }

      updateFile(item.id, {
        status: "done",
        progress: 100,
        optimizedBlob: blob,
        optimizedSize: blob.size,
        message: "Optimized successfully",
        messageType: "info",
      });

      return blob;
    } catch (err) {
      console.error("Optimization error:", err);
      updateFile(item.id, {
        status: "error",
        progress: 0,
        message: err.message || "Optimization failed",
        messageType: "error",
      });
      return null;
    }
  };

  // -----------------------
  // Re-optimize logic
  // -----------------------
  const reoptimize = async (id, override = null) => {
    const item = files.find((f) => f.id === id);
    if (!item) return;

    updateFile(id, {
      status: "optimizing",
      progress: 5,
      message: null,
      messageType: null,
    });

    let progress = 10;
    const ticker = setInterval(() => {
      progress = Math.min(92, progress + Math.random() * 8);
      updateFile(id, { progress: Math.round(progress) });
    }, 300);

    const params = {
      quality: override?.quality ?? DEFAULT_QUALITY,
      maxDim: override?.maxDim ?? null,
    };

    const blob = await submitOptimize(item, params);
    clearInterval(ticker);

    if (!blob) return;

    emitEvent("image.optimized", {
      id: item.id,
      originalSize: item.size,
      optimizedSize: blob.size,
    });

    return blob;
  };

  const reoptimizeWithOverride = (id, override) =>
    reoptimize(id, override);

  const optimizeAll = async () => {
    if (isOptimizing) return;
    setIsOptimizing(true);
    let successCount = 0;
    let failCount = 0;

    try {
      const snapshot = [...files];
      for (const f of snapshot) {
        const current = snapshot.find((x) => x.id === f.id);
        if (!current) continue;
        if (
          current.status === "done" ||
          current.status === "skipped"
        )
          continue;

        try {
          await reoptimize(current.id);
          successCount++;
        } catch {
          failCount++;
        }
      }

      emitEvent("batch.optimized", {
        count: successCount,
        failed: failCount,
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  // -----------------------
  // Download logic
  // -----------------------
  const downloadSingle = (id) => {
    const item = files.find((f) => f.id === id);
    if (!item) {
      addToast("File not found", "error");
      return;
    }

    const sourceBlob = item.optimizedBlob || item.file;
    if (!sourceBlob) {
      addToast("No file to download", "error");
      return;
    }

    const url =
      item.optimizedUrl || URL.createObjectURL(sourceBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.name;
    a.click();

    if (!item.optimizedUrl) {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    }

    addToast(`Downloaded ${item.name}`);
    emitEvent("image.downloaded", {
      id: item.id,
      bytes: item.optimizedSize || item.size,
    });
  };

  const downloadAllZip = async () => {
    const zip = new JSZip();
    let any = false;

    for (const item of files) {
      const blob = item.optimizedBlob || item.file;
      if (!blob) continue;
      any = true;
      const base = item.name.replace(/\.[^/.]+$/, "");
      const ext =
        item.output === "same"
          ? item.file.name.split(".").pop()
          : item.output;
      zip.file(`${base}.${ext}`, blob);
    }

    if (!any) {
      addToast("No files to download", "error");
      return;
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "colormind-optimized.zip";
    a.click();
    URL.revokeObjectURL(url);

    addToast("ZIP downloaded ✓");
    emitEvent("batch.downloaded", {
      count: files.length,
      bytes: blob.size,
    });
  };

  const removeFile = (id) => {
    setFiles((prev) => {
      const next = prev.filter((f) => {
        if (f.id === id) {
          try {
            if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
          } catch {}
          try {
            if (f.optimizedUrl) URL.revokeObjectURL(f.optimizedUrl);
          } catch {}
          return false;
        }
        return true;
      });

      if (currentIndex >= next.length) {
        setCurrentIndex(Math.max(0, next.length - 1));
      }

      return next;
    });
  };

  // -----------------------
  // Totals & report
  // -----------------------
  const totalOriginal = files.reduce(
    (s, f) => s + (f.size || 0),
    0
  );
  const totalOptimized = files.reduce(
    (s, f) => s + (f.optimizedSize || f.size || 0),
    0
  );

  useEffect(() => {
    if (!files.length) return;
    const success = files.filter(
      (f) => f.status === "done"
    ).length;
    const failed = files.filter(
      (f) => f.status === "error"
    ).length;
    const newReport = {
      total: files.length,
      success,
      failed,
      original: files.reduce((s, f) => s + f.size, 0),
      optimized: files.reduce(
        (s, f) => s + (f.optimizedSize ?? f.size),
        0
      ),
    };
    setLastReport((prev) => {
      if (!prev) return newReport;
      const same =
        prev.total === newReport.total &&
        prev.success === newReport.success &&
        prev.failed === newReport.failed &&
        prev.original === newReport.original &&
        prev.optimized === newReport.optimized;
      return same ? prev : newReport;
    });
  }, [files]);

  // snap compare slider on image change
  useEffect(() => {
    const f = files[currentIndex];
    if (f) updateFile(f.id, { compare: 50 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  // cleanup URLs on unmount
  useEffect(() => {
    return () => {
      files.forEach((f) => {
        try {
          if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
        } catch {}
        try {
          if (f.optimizedUrl) URL.revokeObjectURL(f.optimizedUrl);
        } catch {}
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -----------------------
  // Advanced modal handlers
  // -----------------------
  const saveAdvancedSettings = () => {
    const cfg = {
      poolSize,
      forceServer,
      serverThresholdMB,
      autoOptimizeOnUpload,
      dontAskResize,
    };
    saveAdvanced(cfg);
    addToast("Advanced settings saved", "success");
    setAdvancedOpen(false);
  };

  // -----------------------
  // Resize modal handlers
  // -----------------------
  const handleResizeChoice = async (action) => {
    setResizeModalOpen(false);
    if (!currentFileForResize) return;

    const adv = loadAdvanced() || {};
    if (dontAskResize) {
      adv.dontAskResize = true;
      saveAdvanced(adv);
    }

    const target = files.find(
      (f) => f.id === currentFileForResize.id
    );
    if (!target) {
      addToast("File not found", "error");
      return;
    }

    if (action === "skip") {
      updateFile(target.id, { status: "pending" });
      setCurrentFileForResize(null);
      return;
    }

    if (action === "keep") {
      reoptimize(target.id).catch(() => {});
      setCurrentFileForResize(null);
      return;
    }

    if (action === "resize") {
      const safeWidth = Math.max(
        200,
        selectedWidth || 2000
      );
      reoptimizeWithOverride(target.id, {
        maxDim: safeWidth,
        quality: DEFAULT_QUALITY,
      }).catch(() => {});
      setCurrentFileForResize(null);

      if (applyToAllLarge) {
        const others = files.filter(
          (f) => f.meta && f.meta.width > safeWidth
        );
        others.forEach((o) => {
          reoptimizeWithOverride(o.id, {
            maxDim: safeWidth,
            quality: DEFAULT_QUALITY,
          }).catch(() => {});
        });
      }
      return;
    }
  };

  const currentFile =
    files.length > 0 ? files[currentIndex] : null;

  // -----------------------
  // Global output handler
  // -----------------------
  const applyGlobalOutput = (value) => {
    setGlobalOutput(value);
    setFiles((prev) =>
      prev.map((f) => ({
        ...f,
        output: value,
      }))
    );
  };

  // -----------------------
  // JSX
  // -----------------------
  return (
    <>
      <Toasts toasts={toasts} dismiss={dismissToast} />

      <div className="space-y-6">
        {/* Top header + global controls */}
        <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-[#050913] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                Colormind Toolkit
              </span>
              <h1 className="text-sm font-semibold text-zinc-50">
                Smart Image Optimizer
              </h1>
            </div>

            {/* Global output selector */}
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Output for all images
                </span>
                <span className="text-[11px] text-zinc-400">
                  One click format switch
                </span>
              </div>
              <select
                value={globalOutput}
                onChange={(e) => applyGlobalOutput(e.target.value)}
                className="bg-zinc-900/80 border border-purple-600/50 text-[11px] px-3 py-1.5 rounded-full text-zinc-100 flex items-center gap-1 shadow-sm"
              >
                <option value="same">Same (original)</option>
                <option value="jpg">JPG</option>
                <option value="png">PNG</option>
                <option value="webp">WEBP</option>
              </select>
            </div>
          </div>

          {/* Upload area */}
          <label
            className="mt-2 block w-full bg-[#0D141C] border border-dashed border-purple-500/70 rounded-xl p-6 sm:p-8 text-center cursor-pointer hover:border-purple-400/90 transition-colors"
            onDrop={onDrop}
            onDragOver={onDragOver}
          >
            <input
              id="file-input"
              type="file"
              accept={allowed.join(",")}
              multiple
              className="hidden"
              onChange={(e) =>
                e.target.files && handleFiles(e.target.files)
              }
            />
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500/10 border border-purple-500/60">
                <Upload className="w-5 h-5 text-purple-300" />
              </div>
              <p className="text-sm text-zinc-100">
                Drop your images here or click to browse
              </p>
              <p className="text-[11px] text-zinc-400">
                JPG • PNG • WEBP • Max 20 images • Smart compression
              </p>
            </div>
          </label>
        </div>

        {/* Actions bar */}
        {files.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 justify-between rounded-2xl border border-zinc-800 bg-[#050913] px-4 py-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="px-3.5 py-2 bg-zinc-900 rounded-lg shadow-sm flex items-center gap-2 text-xs text-zinc-100 hover:bg-zinc-800"
                onClick={() =>
                  document.getElementById("file-input")?.click()
                }
              >
                <Upload className="w-3.5 h-3.5" />
                Upload more
              </button>

              <button
                type="button"
                className="px-3.5 py-2 bg-yellow-500 text-black rounded-lg font-semibold shadow-md flex items-center gap-2 text-xs hover:bg-yellow-400"
                onClick={optimizeAll}
                disabled={isOptimizing}
              >
                <RotateCw className="w-3.5 h-3.5" />
                {isOptimizing ? "Working…" : "Optimize All"}
              </button>

              <button
                type="button"
                className="px-3.5 py-2 bg-green-600 rounded-lg shadow-sm flex items-center gap-2 text-xs text-white hover:bg-green-500"
                onClick={downloadAllZip}
              >
                <Package className="w-3.5 h-3.5" />
                Download ZIP
              </button>

              <button
                type="button"
                className="px-3.5 py-2 bg-zinc-900 rounded-lg shadow-sm flex items-center gap-2 text-xs text-zinc-100 hover:bg-zinc-800"
                onClick={() => setAdvancedOpen(true)}
              >
                <Palette className="w-3.5 h-3.5 text-purple-300" />
                Advanced
              </button>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-zinc-300">
              <span>
                {files.filter((f) => f.status === "done").length} optimized
              </span>
              <span>
                {readable(totalOriginal)} →{" "}
                <span className="text-green-300">
                  {readable(totalOptimized)}
                </span>
              </span>
            </div>
          </div>
        )}

        {/* Main viewer */}
        {currentFile && (
          <div className="space-y-3 rounded-2xl border border-zinc-800 bg-[#050913] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="px-3 py-1 bg-zinc-900 rounded text-xs text-zinc-100 hover:bg-zinc-800"
                  onClick={() =>
                    setCurrentIndex((i) => Math.max(0, i - 1))
                  }
                  disabled={currentIndex === 0}
                >
                  ◀
                </button>
                <span className="text-xs text-zinc-300">
                  Image {currentIndex + 1} of {files.length}
                </span>
                <button
                  type="button"
                  className="px-3 py-1 bg-zinc-900 rounded text-xs text-zinc-100 hover:bg-zinc-800"
                  onClick={() =>
                    setCurrentIndex((i) =>
                      Math.min(files.length - 1, i + 1)
                    )
                  }
                  disabled={currentIndex === files.length - 1}
                >
                  ▶
                </button>
              </div>
              <div className="text-xs text-zinc-300 text-right">
                <span className="font-medium">
                  {currentFile.name}
                </span>{" "}
                • Original: {readable(currentFile.size)}{" "}
                {currentFile.optimizedSize &&
                  currentFile.status === "done" &&
                  ` → ${readable(currentFile.optimizedSize)}`}
              </div>
            </div>

            <ReactCompareSlider
              itemOne={
                <ReactCompareSliderImage
                  src={currentFile.previewUrl}
                  alt="Original"
                />
              }
              itemTwo={
                <ReactCompareSliderImage
                  src={
                    currentFile.optimizedBlob
                      ? currentFile.optimizedUrl ||
                        URL.createObjectURL(
                          currentFile.optimizedBlob
                        )
                      : currentFile.previewUrl
                  }
                  alt="Optimized"
                />
              }
              position={currentFile.compare || 50}
              onPositionChange={(pos) =>
                updateFile(currentFile.id, {
                  compare: pos,
                })
              }
              style={{
                height: "420px",
                width: "100%",
                borderRadius: "12px",
              }}
            />
            <div className="flex justify-between text-xs text-zinc-400">
              <span>BEFORE</span>
              <span>AFTER</span>
            </div>
          </div>
        )}

        {/* Thumbnails */}
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {files.map((f, i) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCurrentIndex(i)}
                className={`w-20 h-20 rounded overflow-hidden border ${
                  i === currentIndex
                    ? "border-yellow-400 ring-2 ring-yellow-300"
                    : "border-purple-600/30"
                } bg-zinc-900`}
              >
                {f.previewUrl ? (
                  <img
                    src={f.previewUrl}
                    alt={f.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400">
                    <FileImage className="w-4 h-4" />
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {/* File list */}
        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((item) => {
              const percent =
                item.status === "done" &&
                item.optimizedSize
                  ? Math.max(
                      0,
                      Math.round(
                        (1 -
                          (item.optimizedSize ||
                            item.size) /
                            item.size) *
                          100
                      )
                    )
                  : 0;

              return (
                <div
                  key={item.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-3 bg-zinc-900/60 rounded border border-zinc-800"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-zinc-100">
                        {item.name}
                      </span>
                      {item.usingServer && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-purple-700/40 text-purple-200">
                          Server
                        </span>
                      )}
                    </div>
                    {item.message && (
                      <div className="text-xs text-zinc-400 mt-1">
                        {item.message}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-zinc-300">
                    <div className="flex flex-col items-end gap-1 min-w-[70px]">
                      {item.status === "done" ? (
                        <>
                          <span>{percent} %</span>
                          <span>
                            {readable(
                              item.optimizedSize || item.size
                            )}
                          </span>
                        </>
                      ) : item.status === "optimizing" ? (
                        <span>Optimizing…</span>
                      ) : item.status === "skipped" ? (
                        <>
                          <span>0%</span>
                          <span>{readable(item.size)}</span>
                        </>
                      ) : item.status === "awaiting_resize" ? (
                        <span>Awaiting resize decision</span>
                      ) : (
                        <span>{readable(item.size)}</span>
                      )}
                    </div>

                    <select
                      value={item.output}
                      onChange={(e) =>
                        updateFile(item.id, {
                          output: e.target.value,
                        })
                      }
                      className="bg-transparent border border-purple-600/40 px-2 py-1 rounded text-xs"
                      disabled={item.status === "optimizing"}
                    >
                      <option value="same">Same</option>
                      <option value="png">PNG</option>
                      <option value="jpg">JPG</option>
                      <option value="webp">WebP</option>
                    </select>

                    <button
                      type="button"
                      className="px-3 py-1 bg-zinc-800 rounded text-xs flex items-center gap-1 hover:bg-zinc-700"
                      onClick={() =>
                        reoptimize(item.id).catch(() => {})
                      }
                      disabled={item.status === "optimizing"}
                    >
                      <RotateCw className="w-3 h-3" />
                      Re-opt
                    </button>

                    <button
                      type="button"
                      className="px-3 py-1 bg-green-600 rounded text-xs flex items-center gap-1 hover:bg-green-500"
                      onClick={() => downloadSingle(item.id)}
                      disabled={item.status === "optimizing"}
                    >
                      <Download className="w-3 h-3" />
                      Download
                    </button>

                    <button
                      type="button"
                      className="px-3 py-1 bg-red-600 rounded text-xs hover:bg-red-500"
                      onClick={() => removeFile(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Optimization report */}
        {lastReport && (
          <div className="mt-2 p-3 rounded-2xl border border-zinc-800 bg-[#050913] text-xs text-zinc-300">
            <div className="flex justify-between items-center">
              <span className="font-medium">
                📊 Optimization Report
              </span>
              <div className="flex gap-4">
                <Stat label="Total" value={lastReport.total} />
                <Stat
                  label="Success"
                  value={lastReport.success}
                  highlight
                />
                <Stat label="Failed" value={lastReport.failed} />
                <Stat
                  label="Original"
                  value={readable(lastReport.original)}
                />
                <Stat
                  label="Optimized"
                  value={readable(lastReport.optimized)}
                  highlight
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Advanced modal */}
      {advancedOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70">
          <div className="w-full max-w-md bg-zinc-950 rounded-lg p-5 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Advanced settings
              </h2>
              <button
                className="text-xs text-zinc-400"
                onClick={() => setAdvancedOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-zinc-200">
              <div className="flex items-center justify-between gap-3">
                <span>Worker pool size</span>
                <select
                  value={poolSize}
                  onChange={(e) =>
                    setPoolSize(Number(e.target.value))
                  }
                  className="bg-zinc-800 px-2 py-1 rounded text-xs"
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                </select>
              </div>

              <label className="flex items-center justify-between gap-3">
                <span>Force server fallback</span>
                <input
                  type="checkbox"
                  checked={forceServer}
                  onChange={(e) =>
                    setForceServer(e.target.checked)
                  }
                  className="accent-purple-500"
                />
              </label>

              <div className="flex items-center justify-between gap-3">
                <span>Server threshold (MB)</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={serverThresholdMB}
                  onChange={(e) =>
                    setServerThresholdMB(
                      Number(e.target.value)
                    )
                  }
                  className="w-24 bg-zinc-800 px-2 py-1 rounded text-xs"
                />
              </div>

              <label className="flex items-center justify-between gap-3">
                <span>Auto-optimize on upload</span>
                <input
                  type="checkbox"
                  checked={autoOptimizeOnUpload}
                  onChange={(e) =>
                    setAutoOptimizeOnUpload(
                      e.target.checked
                    )
                  }
                  className="accent-purple-500"
                />
              </label>

              <label className="flex items-center justify-between gap-3">
                <span>Don't ask about large images</span>
                <input
                  type="checkbox"
                  checked={dontAskResize}
                  onChange={(e) =>
                    setDontAskResize(e.target.checked)
                  }
                  className="accent-purple-500"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                className="px-3 py-1 bg-zinc-800 rounded text-xs"
                onClick={() => setAdvancedOpen(false)}
              >
                Cancel
              </button>
              <button
                className="px-3 py-1 bg-green-600 rounded text-xs"
                onClick={saveAdvancedSettings}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resize modal */}
      {resizeModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70">
          <div className="w-full max-w-md bg-zinc-950 rounded-lg p-5 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Image is large — choose a width
              </h2>
              <button
                className="text-xs text-zinc-400"
                onClick={() => setResizeModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-zinc-300">
              This image is {imageMeta.width}px wide. We
              recommend resizing to reduce file size without
              visual loss.
            </p>

            <div className="flex flex-wrap gap-2 text-xs">
              {[2000, 1600, 1200].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSelectedWidth(w)}
                  className={`px-3 py-1 rounded border ${
                    selectedWidth === w
                      ? "border-yellow-400 bg-yellow-500/10 text-yellow-200"
                      : "border-zinc-700 bg-zinc-900 text-zinc-200"
                  }`}
                >
                  {w}
                </button>
              ))}
              <input
                type="number"
                min={200}
                value={selectedWidth}
                onChange={(e) =>
                  setSelectedWidth(
                    Number(e.target.value) || 2000
                  )
                }
                className="w-28 bg-zinc-800 px-2 py-1 rounded text-xs"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={dontAskResize}
                onChange={(e) =>
                  setDontAskResize(e.target.checked)
                }
                className="accent-purple-500"
              />
              <span>Don't ask again</span>
            </label>

            <div className="text-xs text-zinc-300 space-y-1">
              <div>
                Before: {imageMeta.width} ×{" "}
                {imageMeta.height} —{" "}
                {readable(imageMeta.size)}
              </div>
              <div>
                Target width: {selectedWidth}px
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={applyToAllLarge}
                onChange={(e) =>
                  setApplyToAllLarge(e.target.checked)
                }
                className="accent-purple-500"
              />
              <span>Apply to all large images</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                className="px-3 py-1 bg-zinc-800 rounded text-xs"
                onClick={() => handleResizeChoice("skip")}
              >
                Cancel
              </button>
              <button
                className="px-3 py-1 bg-gray-700 rounded text-xs"
                onClick={() => handleResizeChoice("keep")}
              >
                Optimize without resize
              </button>
              <button
                className="px-3 py-1 bg-green-600 rounded text-xs"
                onClick={() => handleResizeChoice("resize")}
              >
                Resize & Optimize
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
