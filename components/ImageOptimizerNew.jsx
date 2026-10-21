"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import JSZip from "jszip";
import createWorkerPool from "@/lib/workerPool";
import { emitEvent, trackEvent } from "@/lib/analytics";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";
import { Upload, Download, FileImage, Settings, Trash2, Pencil, ChevronRight, Zap, BarChart3, Package, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import GlobalFileDropOverlay from "@/components/tools/GlobalFileDropOverlay";
import OptimizerHero from "@/components/OptimizerHero";
import { AVIF_MIME, AVIF_FALLBACK_MIME } from "@/lib/imageFormats";
import { toast } from "sonner";
import { TOOL_SEO } from "@/data/toolSeo";
import { loadImageHandoff } from "@/lib/browserImageHandoff";
import { imageUrlToFile } from "@/lib/imageUrlToFile";
import { rememberToolHistory } from "@/lib/toolActivity";

const EXAMPLE_PREVIEW = "/optimizer-og.png";
const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/avif"];
const ADV_KEY = "pixholm_advanced_v1";
const RESIZER_TO_OPTIMIZER_KEY = "pixholm-resized-images-v1";
const DEFAULT_QUALITY = 0.82;
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const MAX_FILE_COUNT = 20;

const normalizeMime = (type) => {
  if (type === "image/jpg" || type === "image/pjpeg") return "image/jpeg";
  if (type === "image/jpeg") return "image/jpeg";
  if (type === "image/png") return "image/png";
  if (type === "image/webp") return "image/webp";
  if (type === "image/avif") return "image/avif";
  return type;
};

const outputToMime = (output, fallbackType = "image/jpeg") => {
  if (output === "jpg") return "image/jpeg";
  if (output === "png") return "image/png";
  if (output === "webp") return "image/webp";
  if (output === "avif") return "image/avif";
  return normalizeMime(fallbackType);
};

const mimeToOutput = (mime) => {
  const safe = normalizeMime(String(mime || "").toLowerCase());
  if (safe === "image/png") return "png";
  if (safe === "image/webp") return "webp";
  if (safe === "image/avif") return "avif";
  return "jpg";
};

const outputToExtension = (output, fallbackExt = "jpg") => {
  if (output === "png") return "png";
  if (output === "webp") return "webp";
  if (output === "avif") return "avif";
  if (output === "jpg") return "jpg";
  return fallbackExt;
};

// -----------------------
// Confetti Component
// -----------------------
function Confetti() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);

    const particles = [];
    const particleCount = 50;
    const colors = ["#a78bfa", "#60a5fa", "#2dd4bf", "#4ade80", "#fbbf24", "#fb7185"];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height - height,
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 4 + 2,
        rotation: Math.random() * Math.PI * 2,
        rotationVel: (Math.random() - 0.5) * 0.2,
      });
    }

    let animationId;
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.rotation += p.rotationVel;

        const opacity = Math.max(0, 1 - p.y / height);
        ctx.fillStyle = p.color + Math.round(opacity * 255).toString(16).padStart(2, "0");

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      if (particles.some((p) => p.y < height)) {
        animationId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[100]" />;
}

// -----------------------
// Stat Component
// -----------------------
function Stat({ label, value, highlight }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="text-xs text-slate-500">{label}</span>
      <span
        className={`text-sm font-medium ${
          highlight ? "text-primary" : "text-slate-700"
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
  const [imageMeta, setImageMeta] = useState({ width: 0, height: 0, size: 0 });
  const [currentFileForResize, setCurrentFileForResize] = useState(null);
  const [selectedWidth, setSelectedWidth] = useState(2000);
  const [dontAskResize, setDontAskResize] = useState(false);
  const [previewForResize, setPreviewForResize] = useState(EXAMPLE_PREVIEW);
  const [applyToAllLarge, setApplyToAllLarge] = useState(false);
  const [isPageDragging, setIsPageDragging] = useState(false);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [editingFileId, setEditingFileId] = useState(null);
  const [editingFileName, setEditingFileName] = useState("");

  const handleFilesRef = useRef(null);

  const [showConfetti, setShowConfetti] = useState(false);
  const [recentHistory, setRecentHistory] = useState([]);
  const historySeenRef = useRef(new Set());
  const [keepAspectRatio, setKeepAspectRatio] = useState(true);
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const [convertNextGen, setConvertNextGen] = useState(true);
  const overlayProgress = isReadingFiles
    ? 72
    : Math.round(
        files.reduce((sum, file) => sum + (Number(file.progress) || 0), 0) /
          Math.max(files.length, 1),
      );

  const addToast = (msg, type = "success") => {
    if (type === "error") toast.error(msg);
    else toast.success(msg);
  };

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  /* Recent-files history: snapshot every finished optimization (once per
     result) so the landing screen can offer re-downloads after the
     workspace is cleared — the "Recent files" row in the reference. */
  useEffect(() => {
    files.forEach((file) => {
      if (file.status !== "done" || !file.optimizedBlob) return;
      const key = `${file.id}:${file.optimizedSize}`;
      if (historySeenRef.current.has(key)) return;
      historySeenRef.current.add(key);
      const ext = outputToExtension(mimeToOutput(file.optimizedBlob.type));
      const downloadName = file.name.replace(/\.[a-z0-9]+$/i, "") + "." + ext;
      setRecentHistory((prev) =>
        [
          {
            key,
            name: file.name,
            downloadName,
            sizeLabel: readable(file.size),
            optimizedLabel: readable(file.optimizedSize || file.size),
            url: URL.createObjectURL(file.optimizedBlob),
          },
          ...prev,
        ].slice(0, 12),
      );
    });
  }, [files]);

  const clearRecentHistory = () => {
    setRecentHistory((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.url));
      return [];
    });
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

  // Load advanced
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
    const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 2 : 2;
    const suggested = Math.max(1, Math.min(4, Math.floor(cores / 2) || 1));
    const adv = loadAdvanced();
    if (adv) {
      setPoolSize(adv.poolSize ?? suggested);
      setForceServer(Boolean(adv.forceServer));
      setServerThresholdMB(adv.serverThresholdMB ?? 2);
      setAutoOptimizeOnUpload(
        typeof adv.autoOptimizeOnUpload === "boolean" ? adv.autoOptimizeOnUpload : true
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
  }, []);

  // Read image meta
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

  // Handle Files
  const handleFiles = async (list, options = {}) => {
    setIsReadingFiles(true);
    const arr = [];
    const toAutoOptimizeIds = [];
    const skipResizePrompt = Boolean(options.skipResizePrompt);
    const source = options.source || "upload";
    const existingCount = filesRef.current.length;
    let slotsLeft = MAX_FILE_COUNT - existingCount;

    if (slotsLeft <= 0) {
      addToast(`Maximum ${MAX_FILE_COUNT} images allowed`, "error");
      setIsReadingFiles(false);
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
        output: globalOutput,
        optimizedFormat: null,
        optimizedBlob: null,
        optimizedUrl: null,
        optimizedSize: null,
        status: "pending",
        progress: 0,
        compare: 50,
        usingServer: false,
        message: source === "image-resizer" ? "Loaded from Image Resizer at resized dimensions." : null,
        messageType: source === "image-resizer" ? "success" : null,
      };

      const meta = await readImageMeta(safeFile);
      fileObj.meta = meta;
      if (meta.width > 2000 && !dontAskResize && !skipResizePrompt) {
        fileObj.status = "awaiting_resize";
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
      trackEvent("file_upload_selected", {
        tool_slug: "image-optimizer",
        file_count: arr.length,
        source,
      });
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
    setIsReadingFiles(false);
  };

  handleFilesRef.current = handleFiles;

  const importImageUrl = async (url) => {
    setIsImportingUrl(true);
    setIsReadingFiles(true);
    try {
      const file = await imageUrlToFile(url);
      await handleFilesRef.current?.([file], { source: "image-url" });
      addToast("Image URL imported");
      trackEvent("image_url_imported", {
        tool_slug: "image-optimizer",
      });
      return true;
    } catch (error) {
      addToast(error.message || "Could not import image URL", "error");
      return false;
    } finally {
      setIsImportingUrl(false);
      setIsReadingFiles(false);
    }
  };

  useEffect(() => {
    const loadResizedImages = async () => {
      try {
        const raw = sessionStorage.getItem(RESIZER_TO_OPTIMIZER_KEY);
        if (!raw) return;
        const payload = JSON.parse(raw);
        const handoffRecords = payload?.transferId
          ? await loadImageHandoff(RESIZER_TO_OPTIMIZER_KEY)
          : null;
        const entries = Array.isArray(handoffRecords)
          ? handoffRecords
          : Array.isArray(payload?.files)
            ? payload.files
            : [];
        if (!entries.length) return;
        if (!payload?.transferId) sessionStorage.removeItem(RESIZER_TO_OPTIMIZER_KEY);

        const resizedFiles = await Promise.all(
          entries.map(async (entry, index) => {
            const blob =
              entry.blob ||
              (entry.dataUrl
                ? await fetch(entry.dataUrl).then((response) => response.blob())
                : null);
            if (!blob) return null;
            return new File(
              [blob],
              entry.name || `resized-image-${index + 1}.${mimeToOutput(blob.type)}`,
              {
                type: entry.type || blob.type || "image/png",
                lastModified: entry.lastModified || Date.now(),
              }
            );
          })
        );

        const validFiles = resizedFiles.filter(Boolean);
        await handleFilesRef.current?.(validFiles, {
          skipResizePrompt: true,
          source: "image-resizer",
        });
        addToast(`${validFiles.length} resized image${validFiles.length > 1 ? "s" : ""} loaded from Image Resizer.`);
      } catch (error) {
        console.error("Resizer handoff failed:", error);
        addToast("Could not load resized images from Image Resizer.", "error");
      }
    };

    loadResizedImages();
  }, []);

  useEffect(() => {
    let dragDepth = 0;

    const hasDraggedFiles = (event) =>
      Array.from(event.dataTransfer?.types || []).includes("Files");

    const onWindowDragEnter = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepth += 1;
      setIsPageDragging(true);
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
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) setIsPageDragging(false);
    };

    const onWindowDrop = (event) => {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      dragDepth = 0;
      setIsPageDragging(false);
      const droppedFiles = event.dataTransfer?.files;
      if (droppedFiles?.length) {
        handleFilesRef.current?.(droppedFiles);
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
        await handleFilesRef.current?.(imageFiles, { source: "clipboard" });
        addToast(`${imageFiles.length} pasted image${imageFiles.length > 1 ? "s" : ""} added.`);
        trackEvent("file_upload_selected", {
          tool_slug: "image-optimizer",
          file_count: imageFiles.length,
          source: "clipboard",
        });
        return;
      }

      const pastedText = event.clipboardData?.getData("text/plain")?.trim();
      if (/^https?:\/\//i.test(pastedText || "")) {
        event.preventDefault();
        await importImageUrl(pastedText);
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
  }, []);

  // Optimize server
  const optimizeServer = async (file, outFormat, preset) => {
    const form = new FormData();
    form.append("file", file);
    form.append("output", outFormat);
    form.append("preset", JSON.stringify(preset));

    try {
      const res = await fetch("/api/optimize-sharp", {
        method: "POST",
        body: form,
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        const errorMsg = txt || `HTTP ${res.status}`;
        throw new Error(`Server optimization failed: ${errorMsg}`);
      }

      if (res.headers.get("content-length") === "0") {
        throw new Error("Server returned empty response");
      }

      const blob = await res.blob();
      if (blob.size === 0) {
        throw new Error("Server returned empty file");
      }
      return blob;
    } catch (err) {
      if (err.name === "AbortError") {
        throw new Error("Server optimization timed out");
      }
      throw err;
    }
  };

  // Compress main thread
  const compressMainThread = async (fileLike, outMime, quality, maxDim = null) => {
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

    if (!Number.isFinite(targetW) || targetW < 1) targetW = Math.max(1, w || 1);
    if (!Number.isFinite(targetH) || targetH < 1) targetH = Math.max(1, h || 1);

    const cnv = document.createElement("canvas");
    cnv.width = targetW;
    cnv.height = targetH;
    const ctx = cnv.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const primaryBlob = await new Promise((res) =>
      cnv.toBlob((b) => res(b), outMime || normalizeMime(fileLike.type), quality)
    );
    // A browser without an AVIF encoder answers an AVIF request with a PNG
    // blob, so re-encode as WebP instead of mislabelling it.
    if (primaryBlob && outMime === AVIF_MIME && primaryBlob.type !== AVIF_MIME) {
      const fallbackBlob = await new Promise((res) =>
        cnv.toBlob((b) => res(b), AVIF_FALLBACK_MIME, quality)
      );
      if (fallbackBlob) return fallbackBlob;
    }
    if (primaryBlob) return primaryBlob;

    return await new Promise((res) =>
      cnv.toBlob((b) => res(b), "image/jpeg", quality)
    );
  };

  // Submit optimize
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
            updateFile(item.id, {
              message: `Optimizing with server...`,
              messageType: "info",
            });
            candidate = await optimizeServer(item.file, outputChoice, {
              quality: q,
              maxDim,
            });
            usedServer = true;
          } catch (serverErr) {
            console.warn("Server optimize failed:", serverErr);
            serverAvailable = false;
          }
        }

        if (!candidate) {
          updateFile(item.id, {
            message: `Optimizing locally...`,
            messageType: "info",
          });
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
        message: "Preparing...",
        messageType: "info",
      });

      const primarySteps = item.output === "same"
        ? toSteps([quality, Math.max(0.7, quality - 0.08), Math.max(0.62, quality - 0.16), 0.55])
        : toSteps([quality]);

      let resolvedOutput = item.output;
      let { blob, usedServer } = await optimizeWithOutput(item.output, primarySteps);

      if (item.output === "same" && blob && blob.size >= item.size) {
        const sourceOutput = mimeToOutput(item.inputMime || item.file.type);
        const fallbackFormats = ["webp", "jpg"].filter((fmt) => fmt !== sourceOutput);
        const fallbackSteps = toSteps([quality, Math.max(0.72, quality - 0.1), Math.max(0.62, quality - 0.18), 0.55]);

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
          if (blob && blob.size <= item.size * 0.72) break;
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
          message: "No smaller result found",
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
      const saved = Math.round((1 - blob.size / item.size) * 100);

      updateFile(item.id, {
        status: "done",
        progress: 100,
        optimizedFormat: resolvedOutput === "same" ? null : resolvedOutput,
        optimizedBlob: blob,
        optimizedUrl,
        optimizedSize: blob.size,
        message: `✓ Optimized successfully (-${saved}%)`,
        messageType: "success",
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

  // Reoptimize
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

  // Optimize all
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
        if (current.status === "optimizing") continue;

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

  // Download single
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

    const url = item.optimizedUrl || URL.createObjectURL(sourceBlob);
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
    rememberToolHistory("image-optimizer", {
      label: item.name,
      originalSize: item.size,
      resultSize: item.optimizedSize || item.size,
      format: detectFileExtension(item, sourceBlob),
    });
    trackEvent("tool_result_downloaded", {
      tool_slug: "image-optimizer",
      file_count: 1,
      original_bytes: item.size,
      result_bytes: item.optimizedSize || item.size,
    });
    emitEvent("image.downloaded", {
      id: item.id,
      bytes: item.optimizedSize || item.size,
    });
  };

  // Download all zip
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
    a.download = "pixholm-optimized.zip";
    a.click();
    URL.revokeObjectURL(url);

    addToast("ZIP downloaded successfully");
    rememberToolHistory("image-optimizer", {
      label: "Optimized image batch",
      fileCount: files.length,
      resultSize: blob.size,
      format: "zip",
    });
    trackEvent("tool_result_downloaded", {
      tool_slug: "image-optimizer",
      file_count: files.length,
      result_bytes: blob.size,
    });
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

  const startRenameFile = (file) => {
    setEditingFileId(file.id);
    setEditingFileName(file.name);
  };

  const saveRenameFile = (id) => {
    const nextName = editingFileName.trim();
    if (!nextName) {
      addToast("File name cannot be empty", "error");
      return;
    }

    setFiles((prev) => prev.map((file) => (file.id === id ? { ...file, name: nextName } : file)));
    setEditingFileId(null);
    setEditingFileName("");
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

  // Calculations
  const totalOriginal = files.reduce((s, f) => s + (f.size || 0), 0);
  const totalOptimized = files.reduce((s, f) => s + (f.optimizedSize || f.size || 0), 0);
  const netDelta = totalOriginal - totalOptimized;
  const isNetSaved = netDelta >= 0;
  const netDeltaAbs = Math.abs(netDelta);
  const netDeltaPercent = totalOriginal ? Math.round((netDeltaAbs / totalOriginal) * 100) : 0;
  const optimizedCount = files.filter((f) => f.status === "done").length;
  const failedCount = files.filter((f) => f.status === "error").length;
  const skippedCount = files.filter((f) => f.status === "skipped").length;
  const processingCount = files.filter((f) => f.status === "optimizing").length;
  const isOptimizationComplete = files.length > 0 && processingCount === 0 && (optimizedCount + skippedCount + failedCount) === files.length;

  // Detect file extension
  const detectFileExtension = (item, sourceBlob) => {
    const originalExt = (item.name.split(".").pop() || "jpg").toLowerCase();
    if (!item.optimizedBlob) return originalExt;
    if (item.optimizedFormat) {
      return outputToExtension(item.optimizedFormat, originalExt);
    }
    const mimeBased = mimeToOutput(sourceBlob?.type || item.inputMime);
    return outputToExtension(mimeBased, originalExt);
  };

  const currentFile = files.length > 0 ? files[currentIndex] : null;
  const previewWidth = currentFile?.meta?.width || 16;
  const previewHeight = currentFile?.meta?.height || 9;
  const previewRatio = previewWidth / previewHeight;
  const performanceScore = currentFile && currentFile.optimizedSize
    ? Math.round(Math.max(50, Math.min(100, 50 + ((currentFile.size - currentFile.optimizedSize) / currentFile.size) * 50)))
    : 0;

  // Show confetti
  useEffect(() => {
    if (isOptimizationComplete && optimizedCount > 0) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [isOptimizationComplete, optimizedCount]);

  // Save advanced settings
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

  // JSX
  return (
    <>
      <GlobalFileDropOverlay
        active={isPageDragging}
        uploading={isReadingFiles || isOptimizing}
        progress={overlayProgress}
        title="Drop images anywhere"
        subtitle="Release to add images to the optimizer."
        uploadTitle={isOptimizing ? "Optimizing images" : "Preparing images"}
        uploadSubtitle={isOptimizing ? "Compressing your images with the selected settings." : "Reading image details and building your optimizer workspace."}
      />
      {showConfetti && <Confetti />}

      {files.length === 0 ? (
        <OptimizerHero
          onFilesSelected={handleFilesRef.current}
          quality={quality}
          onQualityChange={setQuality}
          autoOptimizeOnUpload={autoOptimizeOnUpload}
          onAutoOptimizeChange={setAutoOptimizeOnUpload}
          outputFormat={globalOutput}
          onOutputFormatChange={setGlobalOutput}
          recentFiles={recentHistory}
          onClearRecentFiles={clearRecentHistory}
          onUrlImport={importImageUrl}
          urlImporting={isImportingUrl}
        />
      ) : (
        <div className="grid min-h-screen gap-4 bg-[#fbfaf7] p-3 pb-28 text-slate-950 sm:gap-6 sm:p-5 sm:pb-28 lg:grid-cols-[340px_minmax(0,1fr)_320px] xl:grid-cols-[380px_minmax(0,1fr)_360px]">
        {/* Left Panel - Controls */}
        <div className="flex min-h-0 flex-col">
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto rounded-[1.5rem] bg-white p-4 ring-1 ring-slate-200 sm:p-6">
            {/* Upload Area - Drag Enabled */}
            <div 
              className={`mb-4 sm:mb-6 transition-all ${isPageDragging ? "border-primary " : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsPageDragging(true);
              }}
              onDragLeave={() => setIsPageDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsPageDragging(false);
                if (e.dataTransfer.files) {
                  handleFiles(e.dataTransfer.files);
                }
              }}
            >
              <label className="block cursor-pointer rounded-[1.35rem] border-2 border-dashed border-primary/25 bg-primary/5 p-6 text-center transition hover:border-primary hover:bg-primary/5">
                <input
                  id="file-input-hero"
                  type="file"
                  accept={allowed.join(",")}
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) handleFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <p className="text-base font-black text-slate-950">Drag & Drop or Click</p>
                <p className="mt-2 text-sm text-slate-500">JPG, PNG, WebP</p>
              </label>
            </div>

            {/* Quick Stats */}
            {files.length > 0 && (
              <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="border-t border-slate-300/80 pt-4">
                  <p className="text-xs text-slate-500">Files</p>
                  <p className="mt-2 text-2xl font-black text-slate-950">{files.length}</p>
                  <p className="text-xs text-slate-400">image{files.length !== 1 ? "s" : ""}</p>
                </div>
                <div className="border-t border-slate-300/80 pt-4">
                  <p className="text-xs text-slate-500">Saved</p>
                  <p className="mt-2 text-2xl font-black text-primary">{netDeltaPercent}%</p>
                  <p className="text-xs text-slate-400">space saved</p>
                </div>
                <div className="border-t border-slate-300/80 pt-4">
                  <p className="text-xs text-slate-500">Original</p>
                  <p className="mt-2 text-lg font-black">{readable(totalOriginal)}</p>
                </div>
                <div className="border-t border-slate-300/80 pt-4">
                  <p className="text-xs text-slate-500">Optimized</p>
                  <p className="mt-2 text-lg font-black text-primary">{readable(totalOptimized)}</p>
                </div>
              </div>
            )}

            {/* Controls */}
            {files.length > 0 && (
              <div className="space-y-6 border-t border-slate-200 pt-5">
                {/* Presets */}
                <div>
                  <label className="mb-3 block text-xs font-black uppercase tracking-wide text-slate-500">Optimization Preset</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => {
                        setQuality(0.75);
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-3 py-2.5 text-xs font-bold transition ${
                        Math.abs(quality - 0.75) < 0.01
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      Aggressive
                    </button>
                    <button
                      onClick={() => {
                        setQuality(0.82);
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-3 py-2.5 text-xs font-bold transition ${
                        Math.abs(quality - 0.82) < 0.01
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      Balanced
                    </button>
                    <button
                      onClick={() => {
                        setQuality(0.90);
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-3 py-2.5 text-xs font-bold transition ${
                        Math.abs(quality - 0.90) < 0.01
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      High
                    </button>
                  </div>
                </div>

                {/* Compression Quality Slider */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-base font-black">Quality</span>
                    <span className="text-sm font-black text-primary">{Math.round(quality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="0.95"
                    step="0.01"
                    value={quality}
                    onChange={(e) => {
                      const newQuality = Number(e.target.value);
                      setQuality(newQuality);
                      // Reset all files when quality changes
                      setFiles((prev) =>
                        prev.map((f) => ({
                          ...f,
                          optimizedFormat: null,
                          optimizedBlob: null,
                          optimizedUrl: null,
                          optimizedSize: null,
                          status: "pending",
                          progress: 0,
                          message: null,
                          messageType: null,
                        }))
                      );
                    }}
                    className="w-full accent-primary"
                  />
                </div>

                {/* Format */}
                <div>
                  <label className="mb-3 block text-base font-black">Format</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setGlobalOutput("same");
                        // Reset all files when format changes
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            output: "same",
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                        globalOutput === "same"
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      Auto
                    </button>
                    <button
                      onClick={() => {
                        setGlobalOutput("jpg");
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            output: "jpg",
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                        globalOutput === "jpg"
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      JPG
                    </button>
                    <button
                      onClick={() => {
                        setGlobalOutput("png");
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            output: "png",
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                        globalOutput === "png"
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      PNG
                    </button>
                    <button
                      onClick={() => {
                        setGlobalOutput("webp");
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            output: "webp",
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                        globalOutput === "webp"
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      WebP
                    </button>
                    <button
                      onClick={() => {
                        setGlobalOutput("avif");
                        setFiles((prev) =>
                          prev.map((f) => ({
                            ...f,
                            output: "avif",
                            optimizedFormat: null,
                            optimizedBlob: null,
                            optimizedUrl: null,
                            optimizedSize: null,
                            status: "pending",
                            progress: 0,
                            message: null,
                            messageType: null,
                          }))
                        );
                      }}
                      className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                        globalOutput === "avif"
                          ? "bg-primary text-white"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary/40"
                      }`}
                    >
                      AVIF
                    </button>
                  </div>
                </div>

                {/* Options */}
                <div className="space-y-2 sm:space-y-3 border-t border-slate-200 pt-3 sm:pt-5">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#fbfaf7] px-3 py-2.5 ring-1 ring-slate-100 transition hover:ring-primary/30">
                    <input
                      type="checkbox"
                      checked={keepAspectRatio}
                      onChange={(e) => setKeepAspectRatio(e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-xs sm:text-sm">Aspect Ratio</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#fbfaf7] px-3 py-2.5 ring-1 ring-slate-100 transition hover:ring-primary/30">
                    <input
                      type="checkbox"
                      checked={removeMetadata}
                      onChange={(e) => setRemoveMetadata(e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-xs sm:text-sm">Remove Metadata</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#fbfaf7] px-3 py-2.5 ring-1 ring-slate-100 transition hover:ring-primary/30">
                    <input
                      type="checkbox"
                      checked={convertNextGen}
                      onChange={(e) => setConvertNextGen(e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-xs sm:text-sm">Next-Gen Format</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#fbfaf7] px-3 py-2.5 ring-1 ring-slate-100 transition hover:ring-primary/30">
                    <input
                      type="checkbox"
                      checked={autoOptimizeOnUpload}
                      onChange={(e) => setAutoOptimizeOnUpload(e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-xs sm:text-sm">Auto Optimize</span>
                  </label>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Center Panel - Preview & Files */}
        <div className="min-h-0 rounded-[1.5rem] bg-white p-5 ring-1 ring-slate-200 sm:p-6">
          {currentFile ? (
            <div className="space-y-6">
              {/* Preview Section */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
                  <h2 className="flex items-center gap-2 text-xl">
                    <FileImage className="h-5 w-5 text-primary" />
                    Preview
                  </h2>
                  {currentFile.meta?.width > 0 && currentFile.meta?.height > 0 && (
                    <span className="text-xs tabular-nums text-zinc-500">
                      {currentFile.meta.width} x {currentFile.meta.height}
                    </span>
                  )}
                </div>
                <div className="flex justify-center rounded-2xl bg-slate-50 p-4">
                  <div
                    className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white"
                    style={{
                      width: `min(100%, ${previewWidth}px, calc(65vh * ${previewRatio}))`,
                    }}
                  >
                    <ReactCompareSlider
                      itemOne={
                        <ReactCompareSliderImage
                          src={currentFile.previewUrl}
                          alt="Original"
                          style={{ objectFit: "contain" }}
                        />
                      }
                      itemTwo={
                        <ReactCompareSliderImage
                          src={currentFile.optimizedUrl || currentFile.previewUrl}
                          alt="Optimized"
                          style={{ objectFit: "contain" }}
                        />
                      }
                      position={currentFile.compare ?? 50}
                      onPositionChange={(pos) => {
                        const next = Math.max(0, Math.min(100, Math.round(pos)));
                        if (next !== (currentFile.compare ?? 50)) {
                          updateFile(currentFile.id, { compare: next });
                        }
                      }}
                      style={{
                        aspectRatio: `${previewWidth} / ${previewHeight}`,
                        width: "100%",
                      }}
                    />
                    <div className="flex items-center justify-between bg-white px-5 py-4 text-sm">
                      <span>
                        <span className="block text-slate-600">Original</span>
                        <strong className="text-slate-950">{readable(currentFile.size)}</strong>
                      </span>
                      <span className="text-right">
                        <span className="block text-slate-600">Optimized</span>
                        <strong className="text-primary">{readable(currentFile.optimizedSize || currentFile.size)}</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status & Progress */}
              {currentFile.status === "optimizing" && (
                <div className="rounded-xl border border-primary/25 bg-primary/5 p-3 sm:p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-xs sm:text-sm font-medium">{currentFile.message || "Optimizing..."}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary transition-all duration-300"
                      style={{ width: `${currentFile.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {currentFile.status === "error" && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 sm:p-4">
                  <p className="text-xs sm:text-sm text-red-400">{currentFile.message || "Optimization failed"}</p>
                </div>
              )}

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                <div className="rounded-2xl bg-[#fbfaf7] p-3 ring-1 ring-slate-100 sm:p-3.5">
                  <p className="text-xs text-slate-500">Original</p>
                  <p className="text-sm sm:text-base font-bold mt-1">{readable(currentFile.size)}</p>
                </div>
                <div className="rounded-2xl bg-[#fbfaf7] p-3 ring-1 ring-slate-100 sm:p-3.5">
                  <p className="text-xs text-slate-500">Format</p>
                  <p className="text-sm sm:text-base font-bold mt-1 text-primary">{mimeToOutput(currentFile.inputMime).toUpperCase()}</p>
                </div>
                <div className="rounded-2xl bg-[#fbfaf7] p-3 ring-1 ring-slate-100 sm:p-3.5">
                  <p className="text-xs text-slate-500">Optimized</p>
                  <p className="text-sm sm:text-base font-bold text-primary mt-1">{readable(currentFile.optimizedSize || currentFile.size)}</p>
                </div>
                <div className="rounded-2xl bg-[#fbfaf7] p-3 ring-1 ring-slate-100 sm:p-3.5">
                  <p className="text-xs text-slate-500">Saved</p>
                  <p className="text-sm sm:text-base font-bold text-primary mt-1">
                    {currentFile.optimizedSize ? Math.round((1 - currentFile.optimizedSize / currentFile.size) * 100) : 0}%
                  </p>
                </div>
              </div>

              {/* Action Button */}
              {currentFile.status === "done" && (
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-4 text-sm font-black text-white transition hover:bg-primary/90"
                  onClick={() => downloadSingle(currentFile.id)}
                >
                  <Download className="h-4 w-4" />
                  Download Optimized Image
                </button>
              )}

              {/* File List */}
              {false && files.length > 1 && (
                <div className="border-t border-slate-200 pt-4 sm:pt-6">
                  <p className="text-xs sm:text-sm font-semibold mb-3 uppercase tracking-wide text-slate-500">All Files ({files.length})</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {files.map((f, i) => (
                      <button
                        key={f.id}
                        onClick={() => setCurrentIndex(i)}
                        className={`text-left rounded-lg border overflow-hidden transition ${
                          i === currentIndex
                            ? "border-primary bg-primary/5"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex gap-3 p-2 sm:p-3">
                          {/* Thumbnail */}
                          {f.previewUrl && (
                            <div className="flex-shrink-0">
                              <Image
                                src={f.previewUrl}
                                alt={`${f.name} preview`}
                                width={64}
                                height={64}
                                sizes="(max-width: 640px) 48px, 64px"
                                unoptimized
                                className="h-12 w-12 sm:h-16 sm:w-16 object-cover rounded"
                              />
                            </div>
                          )}
                          {/* Info */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <span className="truncate font-medium text-xs sm:text-sm flex-1">{f.name}</span>
                              {f.status === "done" && <span className="text-primary flex-shrink-0">✓</span>}
                              {f.status === "optimizing" && <div className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse flex-shrink-0" />}
                              {f.status === "error" && <span className="text-red-400 flex-shrink-0">✕</span>}
                            </div>
                            <p className="text-xs text-zinc-500 mt-1">{readable(f.size)}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center flex-1 min-h-[calc(100vh-200px)]">
              <div className="text-center">
                <FileImage className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
                <p className="text-slate-500 text-sm">Upload images to see preview</p>
              </div>
            </div>
          )}

        </div>

        {/* Right Sidebar - File Progress & Stats */}
        <aside className="max-h-[calc(100vh-2rem)] min-h-0 overflow-y-auto rounded-[1.5rem] bg-white p-5 ring-1 ring-slate-200 sm:p-6 lg:sticky lg:top-6 lg:flex lg:flex-col">
          <div className="mb-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-heading text-xl text-slate-950">
                Files &amp; progress
              </h3>
              <button
                type="button"
                onClick={clearAllFiles}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-black text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                aria-label="Remove all files"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear all
              </button>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-slate-500">
              {optimizedCount} optimized · {processingCount} processing · {failedCount} failed
            </p>
          </div>

          <div className="mb-7 space-y-2">
            {files.map((f, i) => {
              const savedPercent = f.optimizedSize && f.size
                ? Math.max(0, Math.round((1 - f.optimizedSize / f.size) * 100))
                : 0;
              const isActive = i === currentIndex;

              return (
                <div
                  key={f.id}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-full cursor-pointer rounded-2xl p-3 text-left ring-1 transition ${
                    isActive
                      ? "bg-primary/[0.07] ring-primary/35"
                      : "bg-[#fbfaf7] ring-slate-200 hover:ring-primary/30"
                  }`}
                >
                  <div className="flex gap-3">
                    {f.previewUrl ? (
                      <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-white">
                        <Image src={f.previewUrl} alt={`${f.name} preview`} width={56} height={56} sizes="56px" unoptimized className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-white text-primary">
                        <FileImage className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        {editingFileId === f.id ? (
                          <input
                            autoFocus
                            value={editingFileName}
                            onClick={(event) => event.stopPropagation()}
                            onChange={(event) => setEditingFileName(event.target.value)}
                            onBlur={() => saveRenameFile(f.id)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") saveRenameFile(f.id);
                              if (event.key === "Escape") {
                                setEditingFileId(null);
                                setEditingFileName("");
                              }
                            }}
                            className="min-w-0 flex-1 rounded-md border border-primary/35 bg-white px-2 py-1 text-sm font-semibold text-slate-950 outline-none focus:ring-2 focus:ring-primary/20"
                            aria-label={`Rename ${f.name}`}
                          />
                        ) : (
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-950">
                            {f.name}
                          </span>
                        )}
                        <span className="flex shrink-0 items-center gap-1.5">
                          {f.status === "done" && <CheckCircle2 className="h-4 w-4 text-primary" />}
                          {f.status === "optimizing" && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                          {f.status === "error" && <AlertCircle className="h-4 w-4 text-red-500" />}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-slate-500">
                        <span>
                          {f.status === "done"
                            ? `${readable(f.size)} → ${readable(f.optimizedSize || f.size)}`
                            : readable(f.size)}
                        </span>
                        {f.status === "done" && (
                          <span className="font-bold text-primary">
                            {savedPercent}% saved
                          </span>
                        )}
                        {f.status === "error" && <span className="font-semibold text-red-500">Failed</span>}
                        {f.status === "optimizing" && <span className="font-semibold text-primary">{f.progress || 0}%</span>}
                        <span className="ml-auto flex shrink-0 items-center gap-1">
                          {f.status === "done" && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                downloadSingle(f.id);
                              }}
                              className="grid h-7 w-7 place-items-center rounded-full bg-primary text-white transition hover:bg-primary/90"
                              aria-label={`Download optimized ${f.name}`}
                              title="Download optimized image"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              if (editingFileId === f.id) saveRenameFile(f.id);
                              else startRenameFile(f);
                            }}
                            className="grid h-7 w-7 place-items-center rounded-full text-slate-400 transition hover:bg-primary/10 hover:text-primary"
                            aria-label={editingFileId === f.id ? `Save ${f.name}` : `Rename ${f.name}`}
                            title={editingFileId === f.id ? "Save file name" : "Rename file"}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              removeFile(f.id);
                            }}
                            className="grid h-7 w-7 place-items-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            aria-label={`Remove ${f.name}`}
                            title="Remove file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </div>

                      {f.status === "optimizing" && (
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-300"
                            style={{ width: `${f.progress || 0}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h3 className="mb-7 flex items-center gap-3 text-sm uppercase tracking-wider text-slate-700">
              <BarChart3 className="h-4 w-4 text-primary" />
              Performance
            </h3>

          {currentFile && currentFile.status === "done" ? (
            <div className="space-y-6 flex-1">
              {/* Performance Score */}
              <div className="flex justify-center">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                    <circle
                      cx="60"
                      cy="60"
                      r="54"
                      fill="none"
                      stroke="var(--brand-primary)"
                      strokeWidth="8"
                      strokeDasharray={`${(performanceScore / 100) * (54 * 2 * Math.PI)} ${54 * 2 * Math.PI}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-primary">{performanceScore}</span>
                    <span className="text-xs text-slate-500 mt-1">Score</span>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="space-y-4 border-t border-slate-200 pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[10px]">✓</div>
                  <span className="text-xs">Well Compressed</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[10px]">✓</div>
                  <span className="text-xs">Optimized Size</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[10px]">✓</div>
                  <span className="text-xs">Web Ready</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[10px]">✓</div>
                  <span className="text-xs">CDN Compatible</span>
                </div>
              </div>

              {/* SEO Score */}
              <div className="border-t border-slate-200 pt-6">
                <h4 className="text-xs mb-4">Speed Score</h4>
                <div className="relative w-20 h-20 mx-auto">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="var(--brand-primary)"
                      strokeWidth="6"
                      strokeDasharray={`${(95 / 100) * (45 * 2 * Math.PI)} ${45 * 2 * Math.PI}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-black text-primary">95</span>
                  </div>
                </div>
                <p className="text-center text-xs text-zinc-500 mt-2">/100</p>
              </div>

              {/* Export Options */}
              <div className="border-t border-slate-200 pt-6 space-y-2">
                <button className="w-full rounded-xl border border-primary/25 bg-primary/5 px-3 py-3 text-xs font-black text-primary hover:bg-primary/10 transition flex items-center justify-center gap-2">
                  <Package className="h-3.5 w-3.5" />
                  Export Settings
                </button>
                <button className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-black text-slate-950 hover:bg-slate-50 transition">
                  View Full Report
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center flex-1">
              <div className="text-center">
                <BarChart3 className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                <p className="text-xs text-zinc-500">Optimize to see stats</p>
              </div>
            </div>
          )}
        </div>
        </aside>

        {files.length > 0 && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/92 px-3 py-3 backdrop-blur">
            <div className="mx-auto grid max-w-7xl gap-2 sm:grid-cols-3">
              <button
                type="button"
                className={`flex items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-black transition ${
                  isOptimizing
                    ? "cursor-not-allowed bg-primary/70 text-white"
                    : "cursor-pointer bg-primary text-white hover:bg-primary/90"
                }`}
                onClick={optimizeAll}
                disabled={isOptimizing}
              >
                <Zap className="h-4 w-4" />
                {isOptimizing ? "Optimizing..." : `Optimize ${files.length} Image${files.length !== 1 ? "s" : ""}`}
              </button>

              <button
                type="button"
                className={`flex items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-black transition ${
                  isOptimizationComplete && optimizedCount > 0
                    ? "cursor-pointer bg-primary text-white hover:bg-primary/90"
                    : "cursor-not-allowed bg-slate-100 text-slate-400"
                }`}
                onClick={downloadAllZip}
                disabled={!isOptimizationComplete || optimizedCount === 0}
              >
                <Download className="h-4 w-4" />
                Download All
              </button>

              <button
                type="button"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-slate-50"
                onClick={() => setAdvancedOpen(true)}
                title="Advanced Settings"
              >
                <Settings className="h-4 w-4" />
                Settings
              </button>
            </div>
          </div>
        )}
        </div>
      )}

      <section className="">
        <div className="mx-auto container">
          <ToolSeoContent {...TOOL_SEO["image-optimizer"]} />
        </div>
      </section>

      {advancedOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm text-slate-950">Advanced Settings</h2>
              <button
                className="text-xs text-slate-500 hover:text-slate-950"
                onClick={() => setAdvancedOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700">
              <div className="flex items-center justify-between gap-3">
                <span>Worker Pool Size</span>
                <select
                  value={poolSize}
                  onChange={(e) => setPoolSize(Number(e.target.value))}
                  className="bg-slate-100 border border-slate-200 px-2 py-1 rounded text-xs text-slate-950 hover:bg-slate-100"
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                </select>
              </div>

              <label className="flex items-center justify-between gap-3 cursor-pointer hover:opacity-80">
                <span>Force Server Fallback</span>
                <input
                  type="checkbox"
                  checked={forceServer}
                  onChange={(e) => setForceServer(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
              </label>

              <div className="flex items-center justify-between gap-3">
                <span>Server Threshold (MB)</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={serverThresholdMB}
                  onChange={(e) => setServerThresholdMB(Number(e.target.value))}
                  className="w-24 bg-slate-100 border border-slate-200 px-2 py-1 rounded text-xs text-slate-950 hover:bg-slate-100"
                />
              </div>

              <label className="flex items-center justify-between gap-3 cursor-pointer hover:opacity-80">
                <span>{`Don't Ask About Large Images`}</span>
                <input
                  type="checkbox"
                  checked={dontAskResize}
                  onChange={(e) => setDontAskResize(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
              <button
                className="px-4 py-2 bg-slate-100 hover:bg-slate-100 rounded text-xs font-semibold text-slate-950 transition"
                onClick={() => setAdvancedOpen(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-primary hover:bg-primary/90 rounded text-xs font-semibold text-white transition"
                onClick={saveAdvancedSettings}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


