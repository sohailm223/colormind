"use client";

import React, { useEffect, useRef, useState } from "react";
import NextImage from "next/image";
import Link from "next/link";
import JSZip from "jszip";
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
import {
  RESIZER_TO_OPTIMIZER_KEY,
  loadImageHandoff,
} from "@/lib/browserImageHandoff";
import { imageUrlToFile } from "@/lib/imageUrlToFile";
import { rememberToolHistory } from "@/lib/toolActivity";
import { ToolMobileActionBar } from "@/components/tools/ToolWorkspacePrimitives";

const EXAMPLE_PREVIEW = "/optimizer-og.png";
const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/avif"];
const ADV_KEY = "pixholm_advanced_v1";
const DEFAULT_QUALITY = 0.82;
const fileSignature = (file) => `${String(file?.name || "").toLowerCase()}:${file?.size || 0}:${file?.lastModified || 0}`;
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
    const adv = loadAdvanced();
    if (adv) {
      setForceServer(Boolean(adv.forceServer));
      setServerThresholdMB(adv.serverThresholdMB ?? 2);
      setAutoOptimizeOnUpload(
        typeof adv.autoOptimizeOnUpload === "boolean" ? adv.autoOptimizeOnUpload : true
      );
      if (typeof adv.dontAskResize === "boolean") {
        setDontAskResize(Boolean(adv.dontAskResize));
      }
    } else {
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
        const img = new window.Image();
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
    const existingSignatures = new Set(filesRef.current.map((item) => fileSignature(item.file)));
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
      const signature = fileSignature(f);
      if (existingSignatures.has(signature)) {
        addToast(`Duplicate skipped: ${f.name}`, "error");
        continue;
      }
      existingSignatures.add(signature);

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
        const existing = new Set(prev.map((item) => fileSignature(item.file)));
        const toAdd = arr.filter((item) => {
          const signature = fileSignature(item.file);
          if (existing.has(signature)) return false;
          existing.add(signature);
          return true;
        });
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
    const preferServer = forceServer || item.size >= serverThresholdMB * 1024 * 1024;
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

  useEffect(() => {
    document.body.classList.toggle("optimizer-workspace-active", files.length > 0);
    return () => document.body.classList.remove("optimizer-workspace-active");
  }, [files.length]);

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
      <h1 className="sr-only">Image Optimizer</h1>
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
          outputFormat={globalOutput}
          onOutputFormatChange={setGlobalOutput}
          autoOptimizeOnUpload={autoOptimizeOnUpload}
          onAutoOptimizeChange={setAutoOptimizeOnUpload}
          onUrlImport={importImageUrl}
          urlImporting={isImportingUrl}
        />
      ) : (
        <div className="optimizer-workspace grid min-h-screen gap-3 bg-[#eeede6] p-2 text-slate-950 sm:p-3 lg:h-screen lg:min-h-0 lg:grid-cols-[280px_minmax(0,1fr)_320px] lg:overflow-hidden xl:grid-cols-[300px_minmax(0,1fr)_350px]">
        {/* Left Panel - Controls */}
        <div className="flex min-h-0 flex-col rounded-[1.25rem] bg-[#fbfaf7]">
          {/* Scrollable Content */}
          <div className="optimizer-panel flex-1 overflow-y-auto rounded-[1.25rem] bg-[#fbfaf7] p-4 shadow-[0_10px_35px_rgba(24,32,22,0.05)]">
            {/* Upload Area - Drag Enabled */}
            <div
              className={`mb-3 transition-all ${isPageDragging ? "border-primary " : ""}`}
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
              <label className="block cursor-pointer rounded-xl bg-primary/[0.06] p-3 text-center transition hover:bg-primary/10">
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
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Upload className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm font-semibold text-slate-950">Add more images</p>
                <p className="mt-1 text-xs text-slate-500">Drop or browse · JPG, PNG, WebP</p>
              </label>
            </div>

            {/* Quick Stats */}
            {files.length > 0 && (
              <div className="mb-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#f0efe9] px-3 py-2.5">
                  <p className="text-[11px] leading-none text-slate-500">Files</p>
                  <p className="mt-1 font-heading text-2xl font-normal leading-none text-slate-950">{files.length}</p>
                  <p className="mt-1 text-[10px] leading-none text-slate-400">image{files.length !== 1 ? "s" : ""}</p>
                </div>
                <div className="rounded-xl bg-[#e5ebdf] px-3 py-2.5">
                  <p className="text-[11px] leading-none text-primary">Saved</p>
                  <p className="mt-1 font-heading text-2xl font-normal leading-none text-primary">{netDeltaPercent}%</p>
                  <p className="mt-1 text-[10px] leading-none text-primary/65">space saved</p>
                </div>
                <div className="rounded-xl bg-[#f0efe9] px-3 py-2.5">
                  <p className="text-[11px] leading-none text-slate-500">Original</p>
                  <p className="mt-1 text-sm font-semibold leading-tight text-slate-950">{readable(totalOriginal)}</p>
                </div>
                <div className="rounded-xl bg-[#f0efe9] px-3 py-2.5">
                  <p className="text-[11px] leading-none text-slate-500">Optimized</p>
                  <p className="mt-1 text-sm font-semibold leading-tight text-primary">{readable(totalOptimized)}</p>
                </div>
              </div>
            )}

            {/* Controls */}
            {files.length > 0 && (
              <div className="space-y-4 border-t border-slate-200 pt-3">
                {/* Presets */}
                <div>
                  <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">Optimization Preset</label>
                  <div className="grid grid-cols-3 gap-1">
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
                      className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition ${
                        Math.abs(quality - 0.75) < 0.01
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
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
                      className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition ${
                        Math.abs(quality - 0.82) < 0.01
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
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
                      className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition ${
                        Math.abs(quality - 0.90) < 0.01
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
                      }`}
                    >
                      High
                    </button>
                  </div>
                </div>

                {/* Compression Quality Slider */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-base font-semibold">Quality</span>
                    <span className="text-sm font-semibold text-primary">{Math.round(quality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Optimization quality"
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
                  <label className="mb-3 block text-base font-semibold">Format</label>
                  <div className="grid grid-cols-5 gap-1">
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
                      className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                        globalOutput === "same"
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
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
                      className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                        globalOutput === "jpg"
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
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
                      className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                        globalOutput === "png"
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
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
                      className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                        globalOutput === "webp"
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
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
                      className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                        globalOutput === "avif"
                          ? "bg-primary text-white shadow-sm"
                          : "bg-[#f0efe8] text-slate-950 hover:bg-primary/10"
                      }`}
                    >
                      AVIF
                    </button>
                  </div>
                </div>

                {/* Options */}
                <div className="grid gap-1 border-t border-slate-200 pt-2">
                  <label className="flex min-h-9 cursor-pointer items-center gap-2 text-xs transition hover:text-primary">
                    <input
                      type="checkbox"
                      aria-label="Keep aspect ratio"
                      checked={keepAspectRatio}
                      onChange={(e) => setKeepAspectRatio(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span>Aspect Ratio</span><span aria-hidden="true" className="relative ml-auto h-5 w-9 rounded-full bg-slate-300 transition peer-checked:bg-primary after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-4" />
                  </label>
                  <label className="flex min-h-9 cursor-pointer items-center gap-2 text-xs transition hover:text-primary">
                    <input
                      type="checkbox"
                      aria-label="Remove image metadata"
                      checked={removeMetadata}
                      onChange={(e) => setRemoveMetadata(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span>Remove Metadata</span><span aria-hidden="true" className="relative ml-auto h-5 w-9 rounded-full bg-slate-300 transition peer-checked:bg-primary after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-4" />
                  </label>
                  <label className="flex min-h-9 cursor-pointer items-center gap-2 text-xs transition hover:text-primary">
                    <input
                      type="checkbox"
                      aria-label="Use next-generation format"
                      checked={convertNextGen}
                      onChange={(e) => setConvertNextGen(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span>Next-Gen Format</span><span aria-hidden="true" className="relative ml-auto h-5 w-9 rounded-full bg-slate-300 transition peer-checked:bg-primary after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-4" />
                  </label>
                  <label className="flex min-h-9 cursor-pointer items-center gap-2 text-xs transition hover:text-primary">
                    <input
                      type="checkbox"
                      aria-label="Optimize automatically after upload"
                      checked={autoOptimizeOnUpload}
                      onChange={(e) => setAutoOptimizeOnUpload(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span>Auto Optimize</span><span aria-hidden="true" className="relative ml-auto h-5 w-9 rounded-full bg-slate-300 transition peer-checked:bg-primary after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-4" />
                  </label>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Center Panel - Preview & Files */}
        <div className="optimizer-panel optimizer-preview-panel min-h-0 overflow-y-auto rounded-[1.25rem] bg-[#fbfaf7] p-4 shadow-[0_10px_35px_rgba(24,32,22,0.05)] lg:h-full">
          {currentFile ? (
            <div className="space-y-3">
              {/* Preview Section */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-xl">
                    <FileImage className="h-5 w-5 text-primary" />
                    Preview
                  </h2>
                  <div className="flex items-center gap-2">
                    {currentFile.meta?.width > 0 && currentFile.meta?.height > 0 && <span className="hidden text-xs tabular-nums text-zinc-500 sm:inline">{currentFile.meta.width} × {currentFile.meta.height}</span>}
                    {currentFile.status !== "done" && <button type="button" onClick={optimizeAll} disabled={isOptimizing} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"><Zap className="h-3.5 w-3.5" />{isOptimizing ? "Optimizing" : "Optimize"}</button>}
                    {currentFile.status === "done" && <button type="button" onClick={() => downloadSingle(currentFile.id)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white transition hover:bg-primary/90"><Download className="h-3.5 w-3.5" />Download</button>}
                    {files.length > 1 && optimizedCount > 0 && <button type="button" onClick={downloadAllZip} className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-primary/30 hover:text-primary sm:inline-flex"><Package className="h-3.5 w-3.5" />All</button>}
                    <button type="button" onClick={() => setAdvancedOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-primary/30 hover:text-primary" aria-label="Advanced settings"><Settings className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="flex justify-center rounded-2xl bg-[#efeee7] p-3">
                  <div
                    className="w-full overflow-hidden rounded-2xl bg-white shadow-[0_18px_55px_rgba(15,23,42,0.08)]"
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
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center bg-white px-4 py-3 text-sm">
                      <span>
                        <span className="block text-slate-600">Original</span>
                        <strong className="text-slate-950">{readable(currentFile.size)}</strong>
                      </span>
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{currentFile.optimizedSize ? Math.max(0, Math.round((1 - currentFile.optimizedSize / currentFile.size) * 100)) : 0}% saved</span>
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
                <div className="rounded-xl border border-primary/20 bg-primary/[0.06] p-3 sm:p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-xs sm:text-sm font-medium">{currentFile.message || "Optimizing..."}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-300"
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

              {/* File List */}
              {files.length > 1 && (
                <div className="border-t border-slate-200 pt-3">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">All images</p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {files.map((f, i) => (
                      <button
                        key={f.id}
                        onClick={() => setCurrentIndex(i)}
                        className={`shrink-0 overflow-hidden rounded-lg p-0.5 transition ${
                          i === currentIndex
                            ? "bg-primary/15 ring-2 ring-primary shadow-[0_8px_20px_rgba(86,105,70,0.22)]"
                            : "bg-slate-100 hover:bg-primary/10"
                        }`}
                      >
                        <div>
                          {/* Thumbnail */}
                          {f.previewUrl && (
                            <div className="flex-shrink-0">
                              <NextImage
                                src={f.previewUrl}
                                alt={`${f.name} preview`}
                                width={64}
                                height={64}
                                sizes="(max-width: 640px) 48px, 64px"
                                unoptimized
                                className="h-14 w-14 rounded-md object-cover"
                              />
                            </div>
                          )}
                          {/* Info */}
                          <div className="sr-only">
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
        <aside className="optimizer-panel min-h-0 overflow-y-auto rounded-[1.25rem] bg-[#fbfaf7] p-4 shadow-[0_10px_35px_rgba(24,32,22,0.05)] lg:h-full lg:flex lg:flex-col">
          <div className="mb-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-sm text-slate-800">
                <FileImage className="h-4 w-4 text-primary" />
                Files & progress
              </h3>
              <button
                type="button"
                onClick={clearAllFiles}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                aria-label="Remove all files"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove all
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {optimizedCount} optimized, {processingCount} processing, {failedCount} failed
            </p>
          </div>

          <div className="space-y-2">
            {files.map((f, i) => {
              const savedPercent = f.optimizedSize && f.size
                ? Math.max(0, Math.round((1 - f.optimizedSize / f.size) * 100))
                : 0;
              const isActive = i === currentIndex;

              return (
                <div
                  key={f.id}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-full cursor-pointer rounded-xl p-2.5 text-left transition ${
                    isActive
                      ? "bg-primary/15 ring-2 ring-primary shadow-[0_10px_28px_rgba(86,105,70,0.18)]"
                      : "bg-[#f0efe8] hover:bg-primary/10"
                  }`}
                >
                  <div className="flex gap-2">
                    {f.previewUrl ? (
                      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-white">
                        <NextImage src={f.previewUrl} alt={`${f.name} preview`} width={48} height={48} sizes="48px" unoptimized className="h-full w-full object-cover" />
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
                          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-950">
                            {f.name}
                          </span>
                        )}
                        <span className="flex shrink-0 items-center gap-1.5">
                          {f.status === "done" && <CheckCircle2 className="h-4 w-4 text-primary" />}
                          {f.status === "optimizing" && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                          {f.status === "error" && <AlertCircle className="h-4 w-4 text-red-500" />}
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

                      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="line-through opacity-70">{readable(f.size)}</span>
                        {f.status === "done" && (
                          <span className="font-semibold text-primary">
                            {readable(f.optimizedSize || f.size)} · {savedPercent}% saved
                          </span>
                        )}
                        {f.status === "error" && <span className="font-semibold text-red-500">Failed</span>}
                        {f.status === "optimizing" && <span className="font-semibold text-primary">{f.progress || 0}%</span>}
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

          <div className="hidden">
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
                    <span className="text-4xl font-semibold text-primary">{performanceScore}</span>
                    <span className="text-xs text-slate-500 mt-1">Score</span>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="space-y-4 border-t border-slate-200 pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[15px]">✓</div>
                  <span className="text-xs">Well Compressed</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[15px]">✓</div>
                  <span className="text-xs">Optimized Size</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[15px]">✓</div>
                  <span className="text-xs">Web Ready</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[15px]">✓</div>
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
                    <span className="text-2xl font-semibold text-primary">95</span>
                  </div>
                </div>
                <p className="text-center text-xs text-zinc-500 mt-2">/100</p>
              </div>

              {/* Export Options */}
              <div className="border-t border-slate-200 pt-6 space-y-2">
                <button className="w-full rounded-xl border border-primary/20 bg-primary/[0.06] px-3 py-3 text-xs font-semibold text-primary hover:bg-primary/10 transition flex items-center justify-center gap-2">
                  <Package className="h-3.5 w-3.5" />
                  Export Settings
                </button>
                <button className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-950 hover:bg-slate-50 transition">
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
          <ToolMobileActionBar>
              <button
                type="button"
                className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition ${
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
                className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition ${
                  isOptimizationComplete && optimizedCount > 0
                    ? "cursor-pointer bg-slate-950 text-white hover:bg-primary"
                    : "cursor-not-allowed bg-slate-100 text-slate-400"
                }`}
                onClick={downloadAllZip}
                disabled={!isOptimizationComplete || optimizedCount === 0}
              >
                <Download className="h-4 w-4" />
                Download All
              </button>

              <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ece9e1] text-slate-700 transition hover:bg-primary/10 hover:text-primary" onClick={() => setAdvancedOpen(true)} aria-label="Open advanced settings">
                <Settings className="h-4 w-4" />
              </button>
          </ToolMobileActionBar>
        )}
        </div>
      )}

      {files.length === 0 && !isReadingFiles && !isOptimizing && !isImportingUrl ? (
        <section className="">
          <div className="mx-auto container">
            <div className="mx-auto grid max-w-7xl gap-3 px-4 pt-10 md:grid-cols-3 md:px-6">
              <Link
                href="/tools/image-compressor"
                className="rounded-2xl border border-slate-200 bg-white/80 p-5 transition hover:border-primary/35 hover:bg-white"
              >
                <h2 className="text-lg text-slate-950">Compress to a target KB size</h2>
                <p className="mt-2 text-[15px] leading-6 text-slate-600">
                  Use the target-size compressor for limits such as 100KB or 200KB.
                </p>
              </Link>
              <Link
                href="/tools/image-resizer"
                className="rounded-2xl border border-slate-200 bg-white/80 p-5 transition hover:border-primary/35 hover:bg-white"
              >
                <h2 className="text-lg text-slate-950">Resize or crop dimensions</h2>
                <p className="mt-2 text-[15px] leading-6 text-slate-600">
                  Set exact pixels, aspect ratios, and destination presets before optimization.
                </p>
              </Link>
              <Link
                href="/tools/image-converter"
                className="rounded-2xl border border-slate-200 bg-white/80 p-5 transition hover:border-primary/35 hover:bg-white"
              >
                <h2 className="text-lg text-slate-950">Convert image formats</h2>
                <p className="mt-2 text-[15px] leading-6 text-slate-600">
                  Use the converter when changing formats is the primary goal.
                </p>
              </Link>
            </div>
            <ToolSeoContent {...TOOL_SEO["image-optimizer"]} />
          </div>
        </section>
      ) : null}

      {advancedOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121711]/65 p-4 backdrop-blur-md">
          <section role="dialog" aria-modal="true" aria-labelledby="optimizer-settings-title" className="w-full max-w-xl overflow-hidden rounded-[1.75rem] bg-[#f7f5ef] shadow-[0_32px_100px_rgba(8,12,7,0.42)]">
            <header className="relative overflow-hidden bg-[linear-gradient(130deg,#1b2419_0%,#34422e_100%)] px-6 py-5 text-white sm:px-7">
              <span aria-hidden="true" className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-[#b6c5a4]/20 blur-3xl" />
              <div className="relative flex items-start justify-between gap-5">
                <div>
                  <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c8d7ba]"><Settings className="h-3.5 w-3.5" /> Image processing</p>
                  <h2 id="optimizer-settings-title" className="mt-2 font-heading text-2xl font-normal leading-tight">Advanced settings</h2>
                  <p className="mt-1.5 max-w-md text-sm leading-5 text-white/62">Choose where large files are processed and how the optimizer handles oversized images.</p>
                </div>
              <button
                type="button"
                aria-label="Close advanced settings"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-sm text-white/65 transition hover:bg-white/20 hover:text-white"
                onClick={() => setAdvancedOpen(false)}
              >
                ✕
              </button>
              </div>
            </header>

            <div className="space-y-3 p-5 sm:p-6">
              <label className="flex cursor-pointer items-start gap-4 rounded-2xl bg-white p-4 shadow-[0_8px_28px_rgba(24,32,22,0.05)]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Zap className="h-4.5 w-4.5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-950">Prefer server processing</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">When enabled, every image is sent to PixHolm’s optimizer first. Turn it off to process smaller images locally in your browser.</span>
                </span>
                <input
                  type="checkbox"
                  checked={forceServer}
                  onChange={(e) => setForceServer(e.target.checked)}
                  className="peer sr-only"
                />
                <span aria-hidden="true" className="relative mt-1 h-6 w-11 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-primary after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-5" />
              </label>

              <div className={`flex items-start gap-4 rounded-2xl bg-white p-4 shadow-[0_8px_28px_rgba(24,32,22,0.05)] transition ${forceServer ? "opacity-45" : ""}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Package className="h-4.5 w-4.5" /></span>
                <div className="min-w-0 flex-1">
                  <label htmlFor="optimizer-server-threshold" className="block text-sm font-semibold text-slate-950">Large-file threshold</label>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Files at or above this size use the server first. Smaller files stay in the browser. This setting is ignored when server processing is always preferred.</p>
                  <div className="mt-3 flex items-center gap-2">
                    <input id="optimizer-server-threshold" type="number" min={1} max={10} step={1} disabled={forceServer} value={serverThresholdMB} onChange={(e) => setServerThresholdMB(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} className="h-10 w-20 rounded-xl bg-[#efeee7] px-3 text-sm font-semibold text-slate-950 outline-none focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed" />
                    <span className="text-xs font-medium text-slate-500">MB per image</span>
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-4 rounded-2xl bg-white p-4 shadow-[0_8px_28px_rgba(24,32,22,0.05)]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><FileImage className="h-4.5 w-4.5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-950">Skip the large-image resize question</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">Images wider than 2,000px will keep their original dimensions instead of asking whether you want a smaller, faster web version.</span>
                </span>
                <input
                  type="checkbox"
                  checked={dontAskResize}
                  onChange={(e) => setDontAskResize(e.target.checked)}
                  className="peer sr-only"
                />
                <span aria-hidden="true" className="relative mt-1 h-6 w-11 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-primary after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-5" />
              </label>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="h-11 rounded-xl px-5 text-sm font-medium text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-950"
                onClick={() => setAdvancedOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(86,105,70,0.24)] transition hover:bg-[#526348]"
                onClick={saveAdvancedSettings}
              >
                <CheckCircle2 className="h-4 w-4" /> Save settings
              </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
