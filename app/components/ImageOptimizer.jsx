"use client";

import React, { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import createWorkerPool from "../../lib/workerPool";
import {
  getDefaultPresets,
  loadUserPresets,
  saveUserPresets,
} from "../../lib/presets";
import { emitEvent } from "../../lib/analytics";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";

// Example preview
const EXAMPLE_PREVIEW = "/mnt/data/41b59aad-8cd7-4b49-8f3a-425fad81535e.png";

// presets
const DEFAULT = getDefaultPresets();
const USER_PRESETS = typeof window !== "undefined" ? loadUserPresets() : {};
const PRESETS = { ...DEFAULT, ...USER_PRESETS };

const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const ADV_KEY = "colormind_advanced_v1";

// -----------------------
// Toasts Component
// -----------------------
function Toasts({ toasts, dismiss }) {
  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-2 rounded shadow-lg text-sm flex items-center gap-3 ${
            t.type === "error"
              ? "bg-red-600 text-white"
              : t.type === "info"
              ? "bg-indigo-600 text-white"
              : "bg-emerald-600 text-white"
          }`}
        >
          <div className="flex-1">{t.message}</div>
          <button className="font-bold" onClick={() => dismiss(t.id)}>
            ✕
          </button>
        </div>
      ))}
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
  const [presetKey, setPresetKey] = useState("web");
  const [isOptimizing, setIsOptimizing] = useState(false);

  // advanced
  const [poolSize, setPoolSize] = useState(2);
  const [forceServer, setForceServer] = useState(false);
  const [serverThresholdMB, setServerThresholdMB] = useState(2);
  const [autoOptimizeOnUpload, setAutoOptimizeOnUpload] = useState(false);

  // advanced modal
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // resize modal
  const [resizeModalOpen, setResizeModalOpen] = useState(false);
  const [imageMeta, setImageMeta] = useState({ width: 0, height: 0, size: 0 });
  const [currentFileForResize, setCurrentFileForResize] = useState(null);
  const [selectedWidth, setSelectedWidth] = useState(2000);
  const [dontAskResize, setDontAskResize] = useState(false);
  const [previewForResize, setPreviewForResize] = useState(EXAMPLE_PREVIEW);
  const [applyToAllLarge, setApplyToAllLarge] = useState(false);

  // toasts
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const addToast = (msg, type = "success", ttl = 3500) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message: msg, type }]);
    if (ttl) {
      setTimeout(
        () => setToasts((t) => t.filter((x) => x.id !== id)),
        ttl
      );
    }
  };
  const dismissToast = (id) =>
    setToasts((t) => t.filter((x) => x.id !== id));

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

  // stable URLs cleanup (not used directly now but handy if you need)
  const revokeUrlsForItem = (item) => {
    try {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    } catch {}
    try {
      if (item.optimizedUrl) URL.revokeObjectURL(item.optimizedUrl);
    } catch {}
  };

  const setOptimizedResult = (id, blob) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;

        if (f.optimizedUrl) {
          try {
            URL.revokeObjectURL(f.optimizedUrl);
          } catch {}
        }

        if (!blob) {
          // skipped or failed
          return {
            ...f,
            optimizedBlob: null,
            optimizedUrl: null,
            optimizedSize: f.size,
            status: "skipped",
            progress: 0,
          };
        }

        const optimizedUrl = URL.createObjectURL(blob);
        return {
          ...f,
          optimizedBlob: blob,
          optimizedUrl,
          optimizedSize: blob.size,
          status: "done",
          progress: 100,
        };
      })
    );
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
      return { width: bitmap.width, height: bitmap.height, size: file.size };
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
          resolve({ width: 0, height: 0, size: file.size });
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
        output: "same",
        optimizedBlob: null,
        optimizedUrl: null,
        optimizedSize: null,
        status: "pending",
        progress: 0,
        compare: 50,
        usingServer: false,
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
    handleFiles(e.dataTransfer.files);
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

    if (!targetW || !targetH) {
      targetW = Math.max(1, w || 1);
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
      item.output === "same" ? item.file.type : `image/${item.output}`;

    const supportsOffscreen = typeof OffscreenCanvas !== "undefined";
    const bigFile =
      item.size && item.size > serverThresholdMB * 1024 * 1024;
    const wantServer = forceServer || !supportsOffscreen || bigFile;

    // server path
    if (wantServer) {
      updateFile(item.id, {
        progress: 20,
        status: "optimizing",
        usingServer: true,
      });
      const blob = await optimizeServer(
        item.file,
        item.output === "same"
          ? item.file.name.split(".").pop()
          : item.output,
        {
          quality,
          maxDim,
          format: item.output === "same" ? undefined : item.output,
        }
      );
      updateFile(item.id, {
        progress: 100,
        status: "done",
        usingServer: true,
      });
      return blob;
    }

    // no worker → main thread
    if (!poolRef.current) {
      updateFile(item.id, {
        progress: 5,
        status: "optimizing",
        usingServer: false,
      });
      const blob = await compressMainThread(
        item.file,
        outMime,
        quality,
        maxDim
      );
      updateFile(item.id, {
        progress: 100,
        status: "done",
        usingServer: false,
      });
      return blob;
    }

    // worker path with safe fallback
    const ab = await item.file.arrayBuffer();

    return new Promise((resolve, reject) => {
      const fallbackToMain = () => {
        console.warn(
          "[ImageOptimizer] Worker failed, falling back to main thread"
        );
        compressMainThread(item.file, outMime, quality, maxDim)
          .then((blob) => {
            updateFile(item.id, {
              progress: 100,
              status: "done",
              usingServer: false,
            });
            resolve(blob);
          })
          .catch(reject);
      };

      poolRef.current.submit({
        id: item.id,
        ab,
        fileType: item.file.type,
        outMime,
        quality,
        maxDim,
        onMessage: (msg) => {
          if (msg.ok === true && msg.arrayBuffer) {
            const blob = new Blob([msg.arrayBuffer], {
              type: outMime || item.file.type,
            });
            resolve(blob);
            return;
          }

          if (
            msg.ok === false &&
            msg.reason === "NO_OFFSCREEN" &&
            msg.arrayBuffer
          ) {
            console.warn(
              "[ImageOptimizer] Worker NO_OFFSCREEN, main-thread canvas"
            );
            const origBlob = new Blob([msg.arrayBuffer], {
              type: item.file.type,
            });
            compressMainThread(origBlob, outMime, quality, maxDim)
              .then((b2) => resolve(b2))
              .catch(reject);
            return;
          }

          if (msg.ok === false && msg.error) {
            console.warn(
              "[ImageOptimizer] Worker error, falling back:",
              msg.error
            );
            fallbackToMain();
            return;
          }

          console.warn(
            "[ImageOptimizer] Unknown worker response, falling back:",
            msg
          );
          fallbackToMain();
        },
      });
    });
  };

  // -----------------------
  // Re-optimize logic
  // -----------------------
 const reoptimize = async (id, override = null) => {
  const item = files.find((f) => f.id === id);
  if (!item) return;

  const preset = PRESETS[presetKey] || { quality: 0.8, maxDim: null };

  try {
    updateFile(id, { status: "optimizing", progress: 3 });

    let progressTicker = 10;
    const ticker = setInterval(() => {
      progressTicker = Math.min(85, progressTicker + Math.random() * 12);
      updateFile(id, { progress: Math.round(progressTicker) });
    }, 350);

    const params = {
      quality: override?.quality ?? preset.quality,
      maxDim: override?.maxDim ?? null,
    };

    const blob = await submitOptimize(item, params);
    clearInterval(ticker);

    // ✅ Skip ONLY if optimized is strictly bigger
    if (blob.size > item.size) {
      updateFile(id, {
        status: "skipped",
        progress: 0,
        optimizedBlob: null,
        optimizedUrl: null,
        optimizedSize: null
      });

      addToast(
        `${item.name} skipped — optimized file was bigger`,
        "info"
      );

      return null;
    }

    // ✅ Otherwise save it as optimized
    setOptimizedResult(id, blob);

    addToast(`${item.name} optimized ✓`);
    emitEvent("image.optimized", {
      id: item.id,
      originalSize: item.size,
      optimizedSize: blob.size,
    });

    return blob;
  } catch (err) {
    updateFile(id, { status: "pending", progress: 0 });

    addToast(`Failed to optimize ${item.name}`, "error");

    emitEvent("image.optimize_failed", {
      id: item.id,
      error: err?.message || String(err),
    });

    throw err;
  }
};


  const reoptimizeWithOverride = async (id, override) => {
    return reoptimize(id, override);
  };

  const optimizeAll = async () => {
    if (isOptimizing) return;
    setIsOptimizing(true);
    let successCount = 0;
    let failCount = 0;

    try {
      for (const f of [...files]) {
        const current = files.find((x) => x.id === f.id);
        if (!current) continue;
        if (current.status === "done" || current.status === "skipped")
          continue;
        try {
          await reoptimize(current.id);
          successCount++;
        } catch {
          failCount++;
        }
      }
      addToast(
        `Optimize finished: ${successCount} success, ${failCount} failed`
      );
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

    // Prefer optimized blob, otherwise original
    const sourceBlob = item.optimizedBlob || item.file;
    if (!sourceBlob) {
      addToast("No file to download", "error");
      return;
    }

    const ext =
      item.output === "same"
        ? item.file.name.split(".").pop()
        : item.output;

    const url =
      item.optimizedUrl || URL.createObjectURL(sourceBlob);

    const a = document.createElement("a");
    a.href = url;
    a.download = item.name; // keep original filename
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

  const savePreset = (key, data) => {
    const user = loadUserPresets();
    const merged = { ...user, [key]: data };
    saveUserPresets(merged);
    PRESETS[key] = data;
    addToast("Preset saved");
  };

  // totals
  const totalOriginal = files.reduce((s, f) => s + (f.size || 0), 0);
  const totalOptimized = files.reduce(
    (s, f) => s + (f.optimizedSize || f.size || 0),
    0
  );

  // snap compare to center on slide change
  useEffect(() => {
    const f = files[currentIndex];
    if (f) updateFile(f.id, { compare: 50 });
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

  // advanced modal handlers
  const openAdvanced = () => setAdvancedOpen(true);
  const closeAdvanced = () => setAdvancedOpen(false);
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

  // resize modal handlers
  const handleResizeChoice = async (action) => {
    setResizeModalOpen(false);
    if (!currentFileForResize) return;

    const adv = loadAdvanced() || {};
    if (dontAskResize) {
      adv.dontAskResize = true;
      saveAdvanced(adv);
    }

    const target = files.find((f) => f.id === currentFileForResize.id);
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
      const safeWidth = Math.max(200, selectedWidth || 2000);

      reoptimizeWithOverride(target.id, {
        maxDim: safeWidth,
        quality: PRESETS[presetKey]?.quality,
      }).catch(() => {});

      setCurrentFileForResize(null);

      if (applyToAllLarge) {
        const others = files.filter(
          (f) => f.meta && f.meta.width > safeWidth
        );
        others.forEach((o) => {
          reoptimizeWithOverride(o.id, {
            maxDim: safeWidth,
            quality: PRESETS[presetKey]?.quality,
          }).catch(() => {});
        });
      }
      return;
    }
  };

  // -----------------------
  // JSX
  // -----------------------
  return (
    <div className="text-white px-4 py-8">
      <Toasts toasts={toasts} dismiss={dismissToast} />

      {/* Upload */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        className="max-w-4xl mx-auto border-2 border-dashed border-purple-500 rounded-xl p-8 text-center cursor-pointer bg-white/3"
      >
        <input
          id="file-input"
          type="file"
          accept="image/png, image/jpeg, image/jpg, image/webp"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <label htmlFor="file-input" className="block">
          <div className="text-5xl mb-2">🖼️</div>
          <p className="text-xl font-semibold text-yellow-200">
            Drop images here
          </p>
          <p className="text-sm text-purple-300">
            PNG • JPG • WEBP supported — max 20 images
          </p>
        </label>
      </div>

      {/* presets + advanced */}
      <div className="max-w-4xl mx-auto mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="text-sm text-purple-300">Preset:</div>
          {Object.keys(PRESETS).map((k) => (
            <button
              key={k}
              onClick={() => setPresetKey(k)}
              className={`px-3 py-1 rounded-md ${
                presetKey === k
                  ? "bg-yellow-400 text-black shadow-lg"
                  : "bg-zinc-800 text-white"
              }`}
            >
              {PRESETS[k].label ?? k}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openAdvanced}
            className="text-sm text-purple-200 underline"
          >
            Advanced
          </button>
        </div>
      </div>

      {/* actions */}
      {files.length > 0 && (
        <div className="max-w-4xl mx-auto mt-4 flex flex-col md:flex-row items-center gap-3">
          <div className="flex gap-2">
            <button
              onClick={() =>
                document.getElementById("file-input").click()
              }
              className="px-4 py-2 bg-zinc-800 rounded shadow-sm"
            >
              Upload more
            </button>
            <button
              onClick={() => optimizeAll()}
              disabled={isOptimizing}
              className="px-4 py-2 bg-yellow-500 text-black rounded font-bold shadow-md"
            >
              {isOptimizing ? "Working…" : "Optimize All"}
            </button>
            <button
              onClick={() => downloadAllZip()}
              className="px-4 py-2 bg-green-600 rounded shadow-sm"
            >
              Download ZIP
            </button>
          </div>
          <div className="ml-auto text-sm text-purple-300">
            {files.filter((f) => f.status === "done").length} optimized •{" "}
            {readable(totalOriginal)} → {readable(totalOptimized)}
          </div>
        </div>
      )}

      {/* main viewer */}
      {files.length > 0 && (
        <div className="max-w-4xl mx-auto mt-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() =>
                setCurrentIndex((i) => Math.max(0, i - 1))
              }
              className="px-3 py-1 bg-zinc-900 rounded"
            >
              ◀
            </button>
            <div className="text-sm text-purple-200">
              Image {currentIndex + 1} of {files.length}
            </div>
            <button
              onClick={() =>
                setCurrentIndex((i) =>
                  Math.min(files.length - 1, i + 1)
                )
              }
              className="px-3 py-1 bg-zinc-900 rounded"
            >
              ▶
            </button>
          </div>

          <div className="mt-3">
            {files[currentIndex] && (
              <div className="bg-zinc-900 border border-purple-700/20 rounded p-4 shadow-sm">
                <div className="text-center mb-2">
                  <div className="font-semibold truncate">
                    {files[currentIndex].name}
                  </div>
                  <div className="text-xs text-purple-300">
                    Original: {readable(files[currentIndex].size)}{" "}
                    {files[currentIndex].optimizedSize &&
                      files[currentIndex].status === "done" &&
                      `→ ${readable(
                        files[currentIndex].optimizedSize
                      )}`}
                  </div>
                </div>

                <div className="relative w-full rounded-xl overflow-hidden shadow-lg">
                  <ReactCompareSlider
                    itemOne={
                      <ReactCompareSliderImage
                        src={files[currentIndex].previewUrl}
                        alt="Before"
                        className="transition-opacity duration-700"
                      />
                    }
                    itemTwo={
                      <ReactCompareSliderImage
                        src={
                          files[currentIndex].optimizedUrl ||
                          files[currentIndex].previewUrl
                        }
                        alt="After"
                        className="transition-opacity duration-700"
                      />
                    }
                    position={files[currentIndex].compare || 50}
                    onPositionChange={(pos) =>
                      updateFile(files[currentIndex].id, {
                        compare: pos,
                      })
                    }
                    style={{
                      height: "420px",
                      width: "100%",
                      borderRadius: "12px",
                    }}
                  />

                  <div className="absolute top-3 left-3 bg-black/50 backdrop-blur px-3 py-1 text-xs font-bold rounded text-white">
                    BEFORE
                  </div>
                  <div className="absolute top-3 right-3 bg-black/50 backdrop-blur px-3 py-1 text-xs font-bold rounded text-white">
                    AFTER
                  </div>
                </div>

                <div className="mt-3">
                  <div className="h-2 bg-white/10 rounded overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 transition-all"
                      style={{
                        width: `${
                          files[currentIndex].progress || 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-center gap-3">
                  <button
                    onClick={() =>
                      reoptimize(files[currentIndex].id).catch(
                        () => {}
                      )
                    }
                    className="px-3 py-2 bg-purple-700 rounded shadow"
                    disabled={
                      files[currentIndex].status === "optimizing"
                    }
                  >
                    {files[currentIndex].status === "optimizing"
                      ? "Optimizing…"
                      : "Re-optimize"}
                  </button>
                  <select
                    value={files[currentIndex].output}
                    onChange={(e) =>
                      updateFile(files[currentIndex].id, {
                        output: e.target.value,
                      })
                    }
                    className="bg-transparent border border-purple-600 px-2 py-1 rounded"
                  >
                    <option value="same">Same</option>
                    <option value="png">PNG</option>
                    <option value="jpg">JPG</option>
                    <option value="webp">WebP</option>
                  </select>
                  <button
                    onClick={() =>
                      downloadSingle(files[currentIndex].id)
                    }
                    className="px-3 py-2 bg-green-600 rounded shadow"
                    disabled={
                      files[currentIndex].status === "optimizing"
                    }
                  >
                    ⬇ Download
                  </button>
                  <button
                    onClick={() =>
                      removeFile(files[currentIndex].id)
                    }
                    className="px-3 py-2 bg-red-600 rounded shadow"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* thumbnails */}
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {files.map((f, i) => (
              <button
                key={f.id}
                onClick={() => setCurrentIndex(i)}
                className={`w-20 h-20 rounded overflow-hidden border ${
                  i === currentIndex
                    ? "border-yellow-400 ring-2 ring-yellow-300"
                    : "border-purple-600/30"
                }`}
              >
                <img
                  src={f.previewUrl}
                  alt={f.name}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* file list */}
          <div className="mt-6 space-y-3">
            {files.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded bg-white/3 border border-purple-600/20"
              >
                <img
                  src={item.previewUrl}
                  className="w-12 h-12 rounded object-cover"
                  alt={item.name}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="truncate font-semibold">
                      {item.name}
                    </div>
                    <div className="text-right">
                      {item.status === "done" ? (
                        <>
                          <div className="text-green-400 font-black">
                            {Math.max(
  0,
  Math.round(
    (1 - (item.optimizedSize || item.size) / item.size) * 100
  )
)}%
                          </div>
                          <div className="text-xs text-purple-300">
                            {readable(
                              item.optimizedSize || item.size
                            )}
                          </div>
                        </>
                      ) : item.status === "optimizing" ? (
                        <div className="text-yellow-300">
                          Optimizing…
                        </div>
                      ) : item.status === "skipped" ? (
                        <>
                          <div className="text-gray-400 font-black">
                            0%
                          </div>
                          <div className="text-xs text-purple-300">
                            {readable(item.size)}
                          </div>
                        </>
                      ) : item.status === "awaiting_resize" ? (
                        <div className="text-sm text-amber-300">
                          Awaiting resize decision
                        </div>
                      ) : (
                        <div className="text-sm text-purple-300">
                          {readable(item.size)}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <select
                      value={item.output}
                      onChange={(e) =>
                        updateFile(item.id, {
                          output: e.target.value,
                        })
                      }
                      className="bg-transparent border border-purple-600/40 px-2 py-1 rounded text-sm"
                      disabled={item.status === "optimizing"}
                    >
                      <option value="same">Same</option>
                      <option value="png">PNG</option>
                      <option value="jpg">JPG</option>
                      <option value="webp">WebP</option>
                    </select>
                    <button
                      onClick={() =>
                        reoptimize(item.id).catch(() => {})
                      }
                      className="px-3 py-1 bg-zinc-800 rounded"
                      disabled={item.status === "optimizing"}
                    >
                      Re-opt
                    </button>
                    <button
                      onClick={() => downloadSingle(item.id)}
                      className="px-3 py-1 bg-green-600 rounded"
                      disabled={item.status === "optimizing"}
                    >
                      Download
                    </button>
                    <button
                      onClick={() => removeFile(item.id)}
                      className="px-3 py-1 bg-red-600 rounded"
                    >
                      Remove
                    </button>
                    {item.usingServer && (
                      <span className="ml-2 px-2 py-0.5 text-xs bg-zinc-800 rounded text-purple-200">
                        Server
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Advanced modal */}
      {advancedOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={closeAdvanced}
          />
          <div className="relative z-60 max-w-lg w-full bg-zinc-900 border border-purple-700 rounded-lg p-6 shadow-2xl">
            <h3 className="text-lg font-bold mb-3">
              Advanced settings
            </h3>

            <div className="space-y-3 text-sm">
              <label className="flex items-center justify-between">
                <span>Worker pool size</span>
                <select
                  value={poolSize}
                  onChange={(e) =>
                    setPoolSize(Number(e.target.value))
                  }
                  className="bg-zinc-800 px-2 py-1 rounded"
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                </select>
              </label>

              <label className="flex items-center justify-between">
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

              <label className="flex items-center justify-between">
                <span>Server threshold (MB)</span>
                <input
                  type="number"
                  value={serverThresholdMB}
                  min={0}
                  onChange={(e) =>
                    setServerThresholdMB(
                      Number(e.target.value)
                    )
                  }
                  className="w-24 bg-zinc-800 px-2 py-1 rounded text-sm"
                />
              </label>

              <label className="flex items-center justify-between">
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

              <label className="flex items-center justify-between">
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

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={closeAdvanced}
                className="px-3 py-1 bg-zinc-800 rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveAdvancedSettings}
                className="px-3 py-1 bg-green-600 rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resize modal */}
      {resizeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setResizeModalOpen(false)}
          />
          <div className="relative z-60 max-w-2xl w-full bg-zinc-900 border border-purple-700 rounded-lg p-6 shadow-2xl">
            <h3 className="text-lg font-bold mb-2">
              Image is large — choose a width
            </h3>
            <p className="text-sm text-purple-300 mb-4">
              This image is {imageMeta.width}px wide. We recommend
              resizing to reduce file size without visual loss.
            </p>

            <div className="flex gap-4 items-center mb-4">
              <button
                className={`px-3 py-1 rounded ${
                  selectedWidth === 2000
                    ? "bg-yellow-400 text-black"
                    : "bg-zinc-800"
                }`}
                onClick={() => setSelectedWidth(2000)}
              >
                2000
              </button>
              <button
                className={`px-3 py-1 rounded ${
                  selectedWidth === 1600
                    ? "bg-yellow-400 text-black"
                    : "bg-zinc-800"
                }`}
                onClick={() => setSelectedWidth(1600)}
              >
                1600
              </button>
              <button
                className={`px-3 py-1 rounded ${
                  selectedWidth === 1200
                    ? "bg-yellow-400 text-black"
                    : "bg-zinc-800"
                }`}
                onClick={() => setSelectedWidth(1200)}
              >
                1200
              </button>
              <input
                type="number"
                min="200"
                value={selectedWidth}
                onChange={(e) =>
                  setSelectedWidth(
                    Number(e.target.value) || 2000
                  )
                }
                className="w-28 bg-zinc-800 px-2 py-1 rounded text-sm"
              />
              <label className="ml-auto text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={dontAskResize}
                  onChange={(e) =>
                    setDontAskResize(e.target.checked)
                  }
                  className="accent-purple-500"
                />
                Don't ask again
              </label>
            </div>

            <div className="flex gap-4 items-start">
              <div className="flex-1 text-center">
                <div className="text-xs text-purple-300 mb-1">
                  Before
                </div>
                <img
                  src={previewForResize || EXAMPLE_PREVIEW}
                  className="max-h-40 mx-auto object-contain"
                  alt="before"
                />
                <div className="text-xs text-purple-400 mt-1">
                  {imageMeta.width} x {imageMeta.height} —{" "}
                  {readable(imageMeta.size)}
                </div>
              </div>

              <div className="flex-1 text-center">
                <div className="text-xs text-purple-300 mb-1">
                  After (estimate)
                </div>
                <img
                  src={previewForResize || EXAMPLE_PREVIEW}
                  style={{
                    maxWidth: "100%",
                    width: Math.min(selectedWidth, 400),
                  }}
                  className="mx-auto object-contain opacity-95"
                  alt="after"
                />
                <div className="text-xs text-purple-400 mt-1">
                  Target width: {selectedWidth}px
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <label className="text-sm flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={applyToAllLarge}
                  onChange={(e) =>
                    setApplyToAllLarge(e.target.checked)
                  }
                  className="accent-purple-500"
                />{" "}
                Apply to all large images
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => handleResizeChoice("skip")}
                  className="px-3 py-1 bg-zinc-800 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleResizeChoice("keep")}
                  className="px-3 py-1 bg-gray-700 rounded"
                >
                  Optimize without resize
                </button>
                <button
                  onClick={() => handleResizeChoice("resize")}
                  className="px-3 py-1 bg-green-600 rounded"
                >
                  Resize & Optimize
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
