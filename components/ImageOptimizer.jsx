"use client";

import React, { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import createWorkerPool from "@/lib/workerPool";
import { emitEvent } from "@/lib/analytics";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";
import {
  Upload,
  Download,
  FileImage,
} from "lucide-react";

const EXAMPLE_PREVIEW = "/optimizer-og.png";
const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const ADV_KEY = "colormind_advanced_v1";
const DEFAULT_QUALITY = 0.82;
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const MAX_FILE_COUNT = 20;

const normalizeMime = (type) => {
  if (type === "image/jpg" || type === "image/pjpeg") return "image/jpeg";
  if (type === "image/jpeg") return "image/jpeg";
  if (type === "image/png") return "image/png";
  if (type === "image/webp") return "image/webp";
  return type;
};

const outputToMime = (output, fallbackType = "image/jpeg") => {
  if (output === "jpg") return "image/jpeg";
  if (output === "png") return "image/png";
  if (output === "webp") return "image/webp";
  return normalizeMime(fallbackType);
};

const mimeToOutput = (mime) => {
  const safe = normalizeMime(String(mime || "").toLowerCase());
  if (safe === "image/png") return "png";
  if (safe === "image/webp") return "webp";
  return "jpg";
};

const outputToExtension = (output, fallbackExt = "jpg") => {
  if (output === "png") return "png";
  if (output === "webp") return "webp";
  if (output === "jpg") return "jpg";
  return fallbackExt;
};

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
              x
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
  const filesRef = useRef([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [lastReport, setLastReport] = useState(null);

  // global output for all images
  const [globalOutput, setGlobalOutput] = useState("same");
  const [quality, setQuality] = useState(DEFAULT_QUALITY);

  // advanced
  const [poolSize, setPoolSize] = useState(2);
  const [forceServer, setForceServer] = useState(false);
  const [serverThresholdMB, setServerThresholdMB] = useState(2);
  const [autoOptimizeOnUpload, setAutoOptimizeOnUpload] = useState(true);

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
  const [isPageDragging, setIsPageDragging] = useState(false);

  // toasts
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const handleFilesRef = useRef(null);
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

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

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
    setFiles((prev) => {
      let changed = false;
      const next = prev.map((f) => {
        if (f.id !== id) return f;
        const hasDiff = Object.keys(patch).some((key) => f[key] !== patch[key]);
        if (!hasDiff) return f;
        changed = true;
        return { ...f, ...patch };
      });
      return changed ? next : prev;
    });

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
      setAutoOptimizeOnUpload(
        typeof adv.autoOptimizeOnUpload === "boolean"
          ? adv.autoOptimizeOnUpload
          : true
      );
      if (typeof adv.dontAskResize === "boolean") {
        setDontAskResize(Boolean(adv.dontAskResize));
      }
    } else {
      setPoolSize(suggested);
      setForceServer(false);
      setServerThresholdMB(2);
      setAutoOptimizeOnUpload(true);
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
    const existingCount = filesRef.current.length;
    let slotsLeft = MAX_FILE_COUNT - existingCount;

    if (slotsLeft <= 0) {
      addToast(`Maximum ${MAX_FILE_COUNT} images allowed`, "error");
      return;
    }

    for (let f of list) {
      if (slotsLeft <= 0) {
        addToast(`Only ${MAX_FILE_COUNT} images can be uploaded at once`, "error");
        break;
      }
      if (!f || !f.type) continue;
      const mime = normalizeMime(f.type);
      if (!allowed.includes(mime)) {
        addToast(`Unsupported file type: ${f.name}`, "error");
        continue;
      }
      if (f.size > MAX_UPLOAD_SIZE) {
        addToast(`File exceeds 10MB limit: ${f.name}`, "error");
        continue;
      }

      const safeFile =
        mime === f.type
          ? f
          : new File([f], f.name, {
              type: mime,
              lastModified: f.lastModified,
            });

      const pUrl = URL.createObjectURL(safeFile);
      const id = crypto.randomUUID();
      const fileObj = {
        id,
        file: safeFile,
        inputMime: mime,
        previewUrl: pUrl,
        name: safeFile.name,
        size: safeFile.size,
        output: globalOutput, // use current global format
        optimizedFormat: null,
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

      const meta = await readImageMeta(safeFile);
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
        slotsLeft -= 1;
        continue;
      }

      arr.push(fileObj);
      toAutoOptimizeIds.push(id);
      slotsLeft -= 1;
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

  handleFilesRef.current = handleFiles;

  useEffect(() => {
    let dragDepth = 0;
    const hasFiles = (e) => {
      const types = e.dataTransfer?.types;
      if (!types) return false;
      return Array.from(types).includes("Files");
    };

    const onWindowDragEnter = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth += 1;
      setIsPageDragging(true);
    };

    const onWindowDragOver = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
    };

    const onWindowDragLeave = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) setIsPageDragging(false);
    };

    const onWindowDrop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      setIsPageDragging(false);
      if (e.dataTransfer?.files?.length) {
        handleFilesRef.current?.(e.dataTransfer.files);
      }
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
      cache: "no-store",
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

    const primaryBlob = await new Promise((res) =>
      cnv.toBlob(
        (b) => res(b),
        outMime || normalizeMime(fileLike.type),
        quality
      )
    );
    if (primaryBlob) return primaryBlob;

    return await new Promise((res) =>
      cnv.toBlob(
        (b) => res(b),
        "image/jpeg",
        quality
      )
    );
  };

  const submitOptimize = async (item, { quality, maxDim = null }) => {
    const preferServer = true;
    const toSteps = (values) =>
      [...new Set(values.map((q) => Number(q.toFixed(2))).filter((q) => Number.isFinite(q)))];

    const optimizeWithOutput = async (outputChoice, steps) => {
      const outMime = outputToMime(outputChoice, item.inputMime || item.file.type);
      let bestBlob = null;
      let usedServer = false;
      let serverAvailable = preferServer;

      for (const q of steps) {
        let candidate = null;

        if (serverAvailable) {
          try {
            candidate = await optimizeServer(item.file, outputChoice, {
              quality: q,
              maxDim,
            });
            usedServer = true;
          } catch (serverErr) {
            console.warn("Server optimize failed, fallback to client:", serverErr);
            serverAvailable = false;
          }
        }

        if (!candidate) {
          candidate = await compressMainThread(item.file, outMime, q, maxDim);
          if (candidate) usedServer = false;
        }

        if (candidate && (!bestBlob || candidate.size < bestBlob.size)) {
          bestBlob = candidate;
        }

        if (bestBlob && bestBlob.size <= item.size * 0.72) {
          break;
        }
      }

      return { blob: bestBlob, usedServer };
    };

    try {
      updateFile(item.id, {
        status: "optimizing",
        progress: 10,
        usingServer: preferServer,
        message: "",
        messageType: "",
      });

      const primarySteps =
        item.output === "same"
          ? toSteps([
              quality,
              Math.max(0.7, quality - 0.08),
              Math.max(0.62, quality - 0.16),
              0.55,
            ])
          : toSteps([quality]);

      let resolvedOutput = item.output;
      let { blob, usedServer } = await optimizeWithOutput(item.output, primarySteps);

      if (item.output === "same" && blob && blob.size >= item.size) {
        const sourceOutput = mimeToOutput(item.inputMime || item.file.type);
        const fallbackFormats = ["webp", "jpg"].filter((fmt) => fmt !== sourceOutput);
        const fallbackSteps = toSteps([
          quality,
          Math.max(0.72, quality - 0.1),
          Math.max(0.62, quality - 0.18),
          0.55,
        ]);

        for (const fallbackFormat of fallbackFormats) {
          const fallbackResult = await optimizeWithOutput(fallbackFormat, fallbackSteps);
          if (!fallbackResult.blob) continue;
          if (
            fallbackResult.blob.size < item.size &&
            (!blob || fallbackResult.blob.size < blob.size)
          ) {
            blob = fallbackResult.blob;
            usedServer = fallbackResult.usedServer;
            resolvedOutput = fallbackFormat;
          }
          if (blob && blob.size <= item.size * 0.72) {
            break;
          }
        }
      }

      if (!blob) throw new Error("No output produced");
      updateFile(item.id, { usingServer: usedServer });

      const allowLargerBecauseConverted = item.output !== "same";
      if (blob.size >= item.size && !allowLargerBecauseConverted) {
        if (item.optimizedUrl) {
          try {
            URL.revokeObjectURL(item.optimizedUrl);
          } catch {}
        }

        updateFile(item.id, {
          status: "skipped",
          progress: 100,
          optimizedFormat: null,
          optimizedBlob: null,
          optimizedUrl: null,
          optimizedSize: item.size,
          message: "No smaller result found. Try WEBP/JPG or lower quality.",
          messageType: "info",
        });
        return null;
      }

      if (item.optimizedUrl) {
        try {
          URL.revokeObjectURL(item.optimizedUrl);
        } catch {}
      }
      const optimizedUrl = URL.createObjectURL(blob);

      updateFile(item.id, {
        status: "done",
        progress: 100,
        optimizedFormat: resolvedOutput === "same" ? null : resolvedOutput,
        optimizedBlob: blob,
        optimizedUrl,
        optimizedSize: blob.size,
        message:
          blob.size > item.size && allowLargerBecauseConverted
            ? "Converted successfully (size increased)"
            : resolvedOutput !== item.output && resolvedOutput !== "same"
              ? `Optimized successfully (auto-converted to ${resolvedOutput.toUpperCase()})`
              : "Optimized successfully",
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
    const item = filesRef.current.find((f) => f.id === id);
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
      quality: override?.quality ?? quality,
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
      const snapshot = [...filesRef.current];
      for (const f of snapshot) {
        const current = snapshot.find((x) => x.id === f.id);
        if (!current) continue;
        if (current.status === "optimizing")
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
  const detectFileExtension = (item, sourceBlob) => {
    const originalExt = (item.name.split(".").pop() || "jpg").toLowerCase();
    if (!item.optimizedBlob) return originalExt;
    if (item.optimizedFormat) {
      return outputToExtension(item.optimizedFormat, originalExt);
    }
    const mimeBased = mimeToOutput(sourceBlob?.type || item.inputMime);
    return outputToExtension(mimeBased, originalExt);
  };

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
    const base = item.name.replace(/\.[^/.]+$/, "");
    const ext = detectFileExtension(item, sourceBlob);
    a.download = `${base}.${ext}`;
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
      const ext = detectFileExtension(item, blob);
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

    addToast("ZIP downloaded successfully");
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

  const clearAllFiles = () => {
    setFiles((prev) => {
      prev.forEach((f) => {
        try {
          if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
        } catch {}
        try {
          if (f.optimizedUrl) URL.revokeObjectURL(f.optimizedUrl);
        } catch {}
      });
      return [];
    });
    setCurrentIndex(0);
    setLastReport(null);
  };

  const setFileOutput = (id, value) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        if (f.output === value) return f;
        if (f.optimizedUrl) {
          try {
            URL.revokeObjectURL(f.optimizedUrl);
          } catch {}
        }
        return {
          ...f,
          output: value,
          optimizedFormat: null,
          optimizedBlob: null,
          optimizedUrl: null,
          optimizedSize: null,
          status: "pending",
          progress: 0,
          message: null,
          messageType: null,
        };
      })
    );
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
      filesRef.current.forEach((f) => {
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

    const target = filesRef.current.find(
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
        const others = filesRef.current.filter(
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
      prev.map((f) => {
        if (f.optimizedUrl) {
          try {
            URL.revokeObjectURL(f.optimizedUrl);
          } catch {}
        }
        return {
          ...f,
          output: value,
          optimizedFormat: null,
          optimizedBlob: null,
          optimizedUrl: null,
          optimizedSize: null,
          status: "pending",
          progress: 0,
          message: null,
          messageType: null,
        };
      })
    );
  };

  const netDelta = totalOriginal - totalOptimized;
  const isNetSaved = netDelta >= 0;
  const netDeltaAbs = Math.abs(netDelta);
  const netDeltaPercent = totalOriginal
    ? Math.round((netDeltaAbs / totalOriginal) * 100)
    : 0;
  const optimizedCount = files.filter((f) => f.status === "done").length;
  const failedCount = files.filter((f) => f.status === "error").length;
  const skippedCount = files.filter((f) => f.status === "skipped").length;
  const processingCount = files.filter((f) => f.status === "optimizing").length;

  // -----------------------
  // JSX
  // -----------------------
  return (
    <>
      <Toasts toasts={toasts} dismiss={dismissToast} />

      {isPageDragging && (
        <div className="pointer-events-none fixed inset-0 z-[65] flex items-center justify-center bg-blue-500/12 backdrop-blur-[1px]">
          <div className="rounded-2xl border border-blue-300/50 bg-[#081021]/90 px-6 py-4 text-sm font-semibold text-blue-100 shadow-xl">
            Drop images anywhere to upload
          </div>
        </div>
      )}

      <div className="mb-4 overflow-hidden rounded-[26px] border border-white/15 bg-[#060d19] shadow-[0_20px_80px_rgba(6,16,34,0.55)]">
        <div className="border-b border-white/10 bg-[radial-gradient(circle_at_18%_18%,rgba(120,164,255,0.2),transparent_42%),radial-gradient(circle_at_82%_14%,rgba(62,214,205,0.18),transparent_45%),#081225] p-5 md:p-7">
          <label className="block cursor-pointer rounded-2xl border border-dashed border-white/35 bg-black/35 px-4 py-10 text-center transition hover:border-blue-500">
            <input
              id="file-input-hero"
              type="file"
              accept={allowed.join(",")}
              multiple
              className="hidden"
              onChange={(e) =>
                e.target.files && handleFiles(e.target.files)
              }
            />
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-blue-300/60 bg-blue-300/10">
              <Upload className="h-5 w-5 text-blue-200" />
            </div>
            <h2 className="text-3xl font-semibold text-white md:text-4xl">Drop your images here</h2>
            <p className="mt-2 text-sm text-zinc-300">
              Up to {MAX_FILE_COUNT} images, max 10MB each
            </p>
          </label>
        </div>

        <div className="space-y-4 bg-[#0a1528] p-4 md:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAutoOptimizeOnUpload((p) => !p)}
              className={`relative h-7 w-12 rounded-full transition ${autoOptimizeOnUpload ? "bg-emerald-500" : "bg-zinc-600"}`}
              aria-label="Toggle auto optimize"
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${autoOptimizeOnUpload ? "left-6" : "left-1"}`}
              />
            </button>
            <span className="text-sm text-zinc-100">Convert my images automatically</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { value: "same", label: "Same" },
              { value: "jpg", label: "JPEG" },
              { value: "png", label: "PNG" },
              { value: "webp", label: "WEBP" },
            ].map((fmt) => (
              <button
                key={fmt.value}
                type="button"
                onClick={() => applyGlobalOutput(fmt.value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
                  globalOutput === fmt.value
                    ? "border-blue-300 bg-blue-300/20 text-blue-100"
                    : "border-white/30 bg-white/10 text-zinc-200 hover:bg-white/20"
                }`}
              >
                {fmt.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <label className="space-y-2 text-sm text-zinc-200">
              <span className="block text-xs uppercase tracking-wide text-zinc-300">Quality {quality.toFixed(2)}</span>
              <input
                type="range"
                min="0.5"
                max="0.95"
                step="0.01"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-400"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-xl bg-blue-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-blue-300 disabled:opacity-60"
                onClick={optimizeAll}
                disabled={isOptimizing || files.length === 0}
              >
                {isOptimizing ? "Optimizing..." : "Optimize All"}
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                onClick={() => document.getElementById("file-input-hero")?.click()}
              >
                Upload Images
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
                onClick={downloadAllZip}
                disabled={files.length === 0}
              >
                Download ZIP
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                onClick={() => setAdvancedOpen(true)}
              >
                Advanced
              </button>
              <button
                type="button"
                className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-500/20 disabled:opacity-60"
                onClick={clearAllFiles}
                disabled={files.length === 0}
              >
                Clear
              </button>
            </div>
          </div>

          {files.length > 0 && (
            <div className="rounded-xl border border-white/10 bg-[#101c31] px-4 py-3">
              <p className={`text-xl font-semibold ${isNetSaved ? "text-emerald-300" : "text-amber-300"}`}>
                {isNetSaved ? `You saved ${netDeltaPercent}% overall` : `Overall size increased ${netDeltaPercent}%`}
              </p>
              <p className="mt-1 text-sm text-zinc-200">
                {optimizedCount} optimized, {skippedCount} unchanged, {failedCount} failed, {processingCount} running
              </p>
              <p className="mt-1 text-sm text-zinc-300">
                Original {readable(totalOriginal)} {"->"} Result {readable(totalOptimized)} ({isNetSaved ? "-" : "+"}
                {readable(netDeltaAbs)})
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-[28px] border border-blue-500/35 bg-[#050814]/88 p-3 shadow-[0_16px_40px_rgba(8,16,32,0.5)] backdrop-blur-xl md:p-4">
        <div className="grid gap-4">
          <aside className="hidden self-start space-y-4 rounded-2xl border border-blue-400/30 bg-[#050b17] p-4 xl:sticky xl:top-24">
            <label
              className="block cursor-pointer rounded-xl border border-dashed border-blue-500/60 bg-[#091220] p-5 text-center transition hover:border-blue-300"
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
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-blue-400/60 bg-blue-400/10">
                <Upload className="h-5 w-5 text-blue-300" />
              </div>
              <p className="text-sm font-medium text-zinc-100">Drag and drop images</p>
              <p className="mt-2 text-xs text-zinc-400">JPG, PNG, WEBP | Max 10MB each</p>
            </label>

            <button
              type="button"
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-3 py-2.5 text-sm font-semibold text-white transition hover:from-blue-500 hover:to-blue-400"
              onClick={() => document.getElementById("file-input")?.click()}
            >
              Upload Images
            </button>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <button
                type="button"
                className="w-full rounded-xl bg-blue-400 px-3 py-2.5 text-sm font-semibold text-black transition hover:bg-blue-300 disabled:opacity-60"
                onClick={optimizeAll}
                disabled={isOptimizing || files.length === 0}
              >
                {isOptimizing ? "Optimizing..." : "Optimize All"}
              </button>
              <button
                type="button"
                className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-3 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-white/[0.08]"
                onClick={downloadAllZip}
                disabled={files.length === 0}
              >
                Download ZIP
              </button>
              <button
                type="button"
                className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-3 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-white/[0.08]"
                onClick={() => setAdvancedOpen(true)}
              >
                Advanced Settings
              </button>
              <button
                type="button"
                className="w-full rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20 disabled:opacity-60"
                onClick={clearAllFiles}
                disabled={files.length === 0}
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Total images</span>
                <span className="font-semibold text-white">{files.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Net change</span>
                <span className={`font-semibold ${isNetSaved ? "text-emerald-300" : "text-amber-300"}`}>
                  {isNetSaved ? "-" : "+"}
                  {netDeltaPercent}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">{isNetSaved ? "File size reduced" : "File size increased"}</span>
                <span className={`font-semibold ${isNetSaved ? "text-emerald-300" : "text-amber-300"}`}>
                  {readable(netDeltaAbs)}
                </span>
              </div>
            </div>
          </aside>

          <section className="space-y-4 rounded-2xl border border-white/12 bg-[#050b17] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-white">Live Preview</h2>
              {currentFile && (
                <div className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-200">
                  {readable(currentFile.size)} {"->"} {readable(currentFile.optimizedSize || currentFile.size)}
                </div>
              )}
            </div>

            {currentFile ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1 text-zinc-100 hover:bg-white/[0.1]"
                      onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                      disabled={currentIndex === 0}
                    >
                      Prev
                    </button>
                    <span>
                      {currentIndex + 1} / {files.length}
                    </span>
                    <button
                      type="button"
                      className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1 text-zinc-100 hover:bg-white/[0.1]"
                      onClick={() => setCurrentIndex((i) => Math.min(files.length - 1, i + 1))}
                      disabled={currentIndex === files.length - 1}
                    >
                      Next
                    </button>
                  </div>
                  <span className="max-w-[52ch] truncate text-right text-zinc-400">{currentFile.name}</span>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/35 p-2">
                  <ReactCompareSlider
                    itemOne={<ReactCompareSliderImage src={currentFile.previewUrl} alt="Original" />}
                    itemTwo={
                      <ReactCompareSliderImage
                        src={
                          currentFile.optimizedBlob
                            ? currentFile.optimizedUrl || currentFile.previewUrl
                            : currentFile.previewUrl
                        }
                        alt="Optimized"
                      />
                    }
                    position={currentFile.compare ?? 50}
                    onPositionChange={(pos) => {
                      const next = Math.max(0, Math.min(100, Math.round(pos)));
                      if (next !== (currentFile.compare ?? 50)) {
                        updateFile(currentFile.id, { compare: next });
                      }
                    }}
                    style={{ height: "420px", width: "100%", borderRadius: "12px" }}
                  />
                  <div className="mt-2 flex justify-between text-xs uppercase tracking-wider text-zinc-500">
                    <span>Original</span>
                    <span>After</span>
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {files.map((f, i) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCurrentIndex(i)}
                      className={`h-16 w-24 flex-none overflow-hidden rounded-md border ${
                        i === currentIndex ? "border-blue-400 ring-2 ring-blue-300/70" : "border-white/15"
                      }`}
                    >
                      {f.previewUrl ? (
                        <img src={f.previewUrl} alt={f.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-zinc-900">
                          <FileImage className="h-4 w-4 text-zinc-400" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-[480px] items-center justify-center rounded-xl border border-dashed border-white/20 bg-black/20 text-zinc-400">
                Upload images to start previewing optimization.
              </div>
            )}

            {files.length > 0 && (
              <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-3">
                {files.map((item) => {
                  const percent =
                    item.status === "done" && item.optimizedSize
                      ? Math.max(0, Math.round((1 - (item.optimizedSize || item.size) / item.size) * 100))
                      : 0;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-xl border border-white/8 bg-[#0a1222]/80 p-3 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-zinc-100">{item.name}</span>
                          {item.usingServer && (
                            <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-2 py-0.5 text-[10px] text-blue-200">
                              Server
                            </span>
                          )}
                        </div>
                        {item.message && <div className="mt-1 text-xs text-zinc-400">{item.message}</div>}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-md border border-white/10 bg-black/25 px-2 py-1 text-zinc-300">
                          {item.status === "done" ? `${percent}% saved` : item.status}
                        </span>
                        <span className="rounded-md border border-white/10 bg-black/25 px-2 py-1 text-zinc-300">
                          {readable(item.optimizedSize || item.size)}
                        </span>
                        <select
                          value={item.output}
                          onChange={(e) => setFileOutput(item.id, e.target.value)}
                          className="rounded-md border border-white/15 bg-black/35 px-2 py-1 text-zinc-100"
                          disabled={item.status === "optimizing"}
                        >
                          <option value="same">Same</option>
                          <option value="png">PNG</option>
                          <option value="jpg">JPG</option>
                          <option value="webp">WebP</option>
                        </select>
                        <button
                          type="button"
                          className="rounded-md border border-white/15 bg-white/[0.05] px-2.5 py-1 text-zinc-100 hover:bg-white/[0.12]"
                          onClick={() => reoptimize(item.id).catch(() => {})}
                          disabled={item.status === "optimizing"}
                        >
                          Re-opt
                        </button>
                        <button
                          type="button"
                          className="rounded-md bg-emerald-600 px-2.5 py-1 text-white hover:bg-emerald-500"
                          onClick={() => downloadSingle(item.id)}
                          disabled={item.status === "optimizing"}
                        >
                          Download
                        </button>
                        <button
                          type="button"
                          className="rounded-md bg-red-600 px-2.5 py-1 text-white hover:bg-red-500"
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
          </section>

          <aside className="hidden space-y-4 rounded-2xl border border-white/12 bg-[#050b17] p-4">
            <h3 className="text-lg font-semibold text-white">Quality Controls</h3>

            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-zinc-400">
                Quality: {quality.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.5"
                max="0.95"
                step="0.01"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-zinc-400">
                Output Format
              </label>
              <select
                value={globalOutput}
                onChange={(e) => applyGlobalOutput(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/35 px-3 py-2 text-sm text-zinc-100"
              >
                <option value="same">Same (original)</option>
                <option value="jpg">JPG</option>
                <option value="png">PNG</option>
                <option value="webp">WEBP</option>
              </select>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["jpg", "png", "webp"].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => applyGlobalOutput(fmt)}
                    className={`rounded-md border px-2 py-1 text-xs font-semibold uppercase ${
                      globalOutput === fmt
                        ? "border-blue-400 bg-blue-400/15 text-blue-200"
                        : "border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Auto optimize on upload</span>
                <button
                  type="button"
                  onClick={() => setAutoOptimizeOnUpload((p) => !p)}
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    autoOptimizeOnUpload ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-700/60 text-zinc-300"
                  }`}
                >
                  {autoOptimizeOnUpload ? "ON" : "OFF"}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Force server fallback</span>
                <button
                  type="button"
                  onClick={() => setForceServer((p) => !p)}
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    forceServer ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-700/60 text-zinc-300"
                  }`}
                >
                  {forceServer ? "ON" : "OFF"}
                </button>
              </div>
              <button
                type="button"
                className="mt-1 w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-zinc-100 hover:bg-white/[0.12]"
                onClick={() => setAdvancedOpen(true)}
              >
                Open Advanced
              </button>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/30 p-3">
              <p className="mb-3 text-sm font-semibold text-white">Optimization Report</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-zinc-300">
                  <span>Total size</span>
                  <span>{readable(totalOriginal)}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-300">
                  <span>Optimized size</span>
                  <span>{readable(totalOptimized)}</span>
                </div>
                <div className="flex items-center justify-between text-emerald-300">
                  <span>{isNetSaved ? "Total saved" : "Total increased"}</span>
                  <span>
                    {readable(netDeltaAbs)} ({netDeltaPercent}%)
                  </span>
                </div>
              </div>
            </div>

            {lastReport && (
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <p className="mb-2 text-sm font-semibold text-white">Latest Batch</p>
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="Total" value={lastReport.total} />
                  <Stat label="Success" value={lastReport.success} highlight />
                  <Stat label="Failed" value={lastReport.failed} />
                  <Stat
                    label={lastReport.original >= lastReport.optimized ? "Saved" : "Increased"}
                    value={readable(Math.abs(lastReport.original - lastReport.optimized))}
                    highlight={lastReport.original >= lastReport.optimized}
                  />
                </div>
              </div>
            )}
          </aside>
        </div>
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
                x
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
                  className="accent-blue-400"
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
                  className="accent-blue-400"
                />
              </label>

              <label className="flex items-center justify-between gap-3">
                <span>Don&apos;t ask about large images</span>
                <input
                  type="checkbox"
                  checked={dontAskResize}
                  onChange={(e) =>
                    setDontAskResize(e.target.checked)
                  }
                  className="accent-blue-400"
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
                className="px-3 py-1 bg-emerald-600 rounded text-xs"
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
                Image is large - choose a width
              </h2>
              <button
                className="text-xs text-zinc-400"
                onClick={() => setResizeModalOpen(false)}
              >
                x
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
                      ? "border-blue-400 bg-blue-400/10 text-blue-200"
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
                className="accent-blue-400"
              />
              <span>Don&apos;t ask again</span>
            </label>

            <div className="text-xs text-zinc-300 space-y-1">
              <div>
                Before: {imageMeta.width} x {imageMeta.height} -{" "}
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
                className="accent-blue-400"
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
                className="px-3 py-1 bg-emerald-600 rounded text-xs"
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




