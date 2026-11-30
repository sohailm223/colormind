"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Clock3,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  Link as LinkIcon,
  KeyRound,
  QrCode,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  WifiOff,
  X,
} from "lucide-react";

import { toast } from "sonner";
import ExpiryCountdown from "@/components/filedrops/ExpiryCountdown";
import GlobalFileDropOverlay from "@/components/tools/GlobalFileDropOverlay";
import { ToolStatus } from "@/components/tools/ToolWorkspacePrimitives";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { copyText } from "@/lib/clipboard";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";
import { consumeFileDropHandoff } from "@/lib/filedropHandoff";
import { FILEDROPS_MAX_DROP_BYTES, FILEDROPS_MAX_FILE_BYTES, FILEDROPS_MAX_FILE_LABEL, FILEDROPS_ZIP_MAX_LABEL } from "@/lib/filedropsLimits";
import { shouldChunk, uploadInChunks, uploadSingleShot } from "@/lib/filedropsUpload";

const MAX_FILE_SIZE_BYTES = FILEDROPS_MAX_FILE_BYTES;
/* Vercel's filesystem is temporary and separate function invocations are not
   guaranteed to share it. Production therefore defaults to the durable
   Hostinger store even when the public env variable was missed during a
   deployment. Local development keeps using the built-in Next.js routes. */
const FILEDROPS_API_BASE = (
  process.env.NEXT_PUBLIC_FILEDROPS_API_BASE ||
  (process.env.NODE_ENV === "production" ? "https://filedrop.PixHolm.com" : "")
).replace(/\/+$/, "");
const OWNER_STORAGE_KEY = "filedrops_owner_token";
const RECEIVE_CODE_LENGTH = 6;

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const v = bytes / Math.pow(1024, i);
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDate(ts) {
  if (!ts) return "-";
  return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

const FILEDROP_LIMIT_ROWS = [
  ["Maximum file size", FILEDROPS_MAX_FILE_LABEL, "Per file. Larger files upload in resumable 4 MB parts."],
  ["Maximum per drop", "10 GB", "Total across all files shared through one link or receive key."],
  ["Link lifetime", "1, 5, or 7 days", "Choose the expiry before uploading; the exact date is shown before sharing."],
  ["Download limit", "3 downloads", "The link stops after the third download or at expiry, whichever happens first."],
  ["ZIP bundle", FILEDROPS_ZIP_MAX_LABEL, "Download the complete drop as one ZIP up to this size; larger drops remain available file by file."],
  ["Account required", "No", "Neither the sender nor recipient needs a PixHolm account."],
  ["Browser previews", "Image, video, audio, PDF", "Supported files can be checked before downloading when the browser can display them."],
  ["Owner access", "Browser owner token", "Recent-drop management remains available in the browser that created the drop."],
];

const FILEDROP_COMPARISON_ROWS = [
  ["Free transfer size", "5 GB per file, 10 GB per drop", "3 GB per transfer and per rolling 30-day allowance"],
  ["Account needed to send", "No", "Yes, a free account"],
  ["Link expiry", "Choose 1, 5, or 7 days", "Up to 3 days"],
  ["Download limit", "3 downloads", "No recipient limit stated for link transfers"],
  ["Receive without opening a shared link", "Six-digit key or QR code", "Share link or email delivery"],
  ["Preview before download", "Images, video, audio, and PDF", "Images, video, audio, and PDF"],
  ["Sender download tracking", "Count shown per drop", "Download tracking is available"],
];

function buildShareUrls(absoluteUrl) {
  const u = encodeURIComponent(absoluteUrl);
  const text = encodeURIComponent("Shared via FileDrops on PixHolm.com");
  return {
    whatsapp: `https://wa.me/?text=${text}%20${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${text}`,
    email: `mailto:?subject=${encodeURIComponent("FileDrops download")}&body=${encodeURIComponent(`Hi! Here's your download link: ${absoluteUrl}`)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent("FileDrops on PixHolm.com")}&url=${u}`,
  };
}

function fileDropsEndpoint(localPath, hostingerScript) {
  return FILEDROPS_API_BASE ? `${FILEDROPS_API_BASE}/${hostingerScript}` : localPath;
}

function getStoredOwnerToken() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(OWNER_STORAGE_KEY) || "";
}

function setStoredOwnerToken(token) {
  if (typeof window === "undefined" || !token) return;
  window.localStorage.setItem(OWNER_STORAGE_KEY, token);
}

function getRecentUrl(item) {
  if (!item) return "";
  if (item.publicUrl?.startsWith("http")) return item.publicUrl;
  if (item.publicUrl) return item.publicUrl;
  return FILEDROPS_API_BASE
    ? `${FILEDROPS_API_BASE}/download.php?token=${item.token}`
    : `/tools/filedrops/${item.token}`;
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-[1.35rem] border border-transparent bg-white p-4 shadow-[0_12px_38px_rgba(15,23,42,0.055)] sm:rounded-[1.5rem] sm:border-slate-200 sm:p-6 sm:shadow-[0_24px_70px_rgba(15,23,42,0.06)] ${className}`}
    >
      {children}
    </section>
  );
}

function PanelLabel({ icon: Icon, children }) {
  return (
    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
      {Icon ? <Icon className="h-4 w-4 text-primary" /> : null}
      {children}
    </p>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="border-t border-slate-300/80 pt-4">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

export default function FileDropsToolPage() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const uploadAbortRef = useRef(null);
  const [progressByIndex, setProgressByIndex] = useState({});
  const [error, setError] = useState("");
  const [lastFailureRetryable, setLastFailureRetryable] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [drop, setDrop] = useState(null);
  const [copied, setCopied] = useState(false);
  const [selectedDrop, setSelectedDrop] = useState(null);
  const [ownerReady, setOwnerReady] = useState(false);
  const [dragDepth, setDragDepth] = useState(0);
  const [expiryDays, setExpiryDays] = useState(5);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [receiveCode, setReceiveCode] = useState("");
  const [receiveStatus, setReceiveStatus] = useState("");
  const [receiveError, setReceiveError] = useState("");
  const [regeneratingCode, setRegeneratingCode] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [dashboard, setDashboard] = useState({
    search: "",
    activeUploads: 0,
    storageUsed: 0,
    expiredFiles: 0,
    recentUploads: [],
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const searchMountedRef = useRef(false);
  const folderInputRef = useRef(null);

  const selectedBytes = useMemo(() => files.reduce((sum, item) => sum + item.size, 0), [files]);
  const hasFiles = files.length > 0;
  const expiryPreview = useMemo(
    () =>
      new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    [expiryDays],
  );
  const uploadProgress = useMemo(() => {
    const values = Object.values(progressByIndex).map((item) => item?.pct).filter((value) => Number.isFinite(value));
    if (!uploading && drop?.publicUrl) return 100;
    if (!values.length) return 0;
    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  }, [drop?.publicUrl, progressByIndex, uploading]);
  const shareUrls = useMemo(() => (drop?.publicUrl ? buildShareUrls(drop.publicUrl) : null), [drop?.publicUrl]);
  const detailDrop = selectedDrop || dashboard.recentUploads?.[0] || null;
  const pageDragActive = dragDepth > 0 && !uploading;
  const showSupportingContent = !hasFiles && !uploading && !drop && !showHistory;
  const currentStep = drop?.publicUrl ? 4 : uploading ? 3 : hasFiles ? 2 : 1;
  const visibleDrops = useMemo(() => {
    const list = Array.isArray(dashboard.recentUploads) ? dashboard.recentUploads : [];
    const graded = list.map((item) => ({
      ...item,
      isActive: !item.expiresAt || Date.parse(item.expiresAt) > now,
    }));
    const filtered =
      statusFilter === "all"
        ? graded
        : graded.filter((item) => (statusFilter === "active" ? item.isActive : !item.isActive));
    return filtered.sort((a, b) => {
      const aTime = Date.parse(a.createdAt || a.expiresAt || 0) || 0;
      const bTime = Date.parse(b.createdAt || b.expiresAt || 0) || 0;
      return sortOrder === "newest" ? bTime - aTime : aTime - bTime;
    });
  }, [dashboard.recentUploads, now, sortOrder, statusFilter]);
  /* The QR encodes the key, not the long link: a phone that scans it lands on
     receive.php and is taken straight to the files, and the key is spent. */
  const receiveUrl = useMemo(() => {
    if (!drop?.receiveCode) return drop?.publicUrl || "";
    if (FILEDROPS_API_BASE) return `${FILEDROPS_API_BASE}/receive.php?code=${drop.receiveCode}`;
    if (typeof window === "undefined") return `/api/filedrops/receive/${drop.receiveCode}`;
    return `${window.location.origin}/api/filedrops/receive/${drop.receiveCode}`;
  }, [drop?.publicUrl, drop?.receiveCode]);
  const receiveCodeDigits = String(drop?.receiveCode || "").padStart(RECEIVE_CODE_LENGTH, "0").slice(0, RECEIVE_CODE_LENGTH).split("");
  const codeSecondsLeft = Math.max(0, Math.ceil(((drop?.codeExpiresAt || 0) - now) / 1000));
  const codeActive = codeSecondsLeft > 0;
  const codeMinutes = String(Math.floor(codeSecondsLeft / 60)).padStart(2, "0");
  const codeSeconds = String(codeSecondsLeft % 60).padStart(2, "0");

  const onPickFiles = useCallback((picked) => {
    const next = Array.from(picked || []);
    setError("");
    const normalized = next.map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    }));
    const tooBig = normalized.find((item) => item.size > MAX_FILE_SIZE_BYTES);
    const empty = normalized.find((item) => item.size <= 0);
    if (empty) {
      setError(`"${empty.name}" is empty and cannot be shared.`);
      return;
    }
    if (tooBig) {
      setError(`"${tooBig.name}" is larger than ${FILEDROPS_MAX_FILE_LABEL}.`);
      return;
    }
    const signatures = new Set(
      files.map((item) => `${item.name}:${item.size}:${item.file?.lastModified || 0}`),
    );
    const unique = normalized.filter((item) => {
      const signature = `${item.name}:${item.size}:${item.file?.lastModified || 0}`;
      if (signatures.has(signature)) return false;
      signatures.add(signature);
      return true;
    });
    const combined = [...files, ...unique].slice(0, 50);
    const totalBytes = combined.reduce((sum, item) => sum + item.size, 0);
    if (totalBytes > FILEDROPS_MAX_DROP_BYTES) {
      setError("This drop is larger than the 10 GB total limit. Remove a file and try again.");
      return;
    }
    setFiles(combined);
    setProgressByIndex({});
    setDrop(null);
    setCopied(false);
    trackEvent("file_upload_selected", {
      tool_slug: "filedrops",
      file_count: normalized.length,
      total_bytes: normalized.reduce((sum, item) => sum + item.size, 0),
    });
  }, [files]);

  const removeAt = (index) => {
    setFiles((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
    setProgressByIndex((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const cancelUpload = () => {
    uploadAbortRef.current?.abort();
    uploadAbortRef.current = null;
    setUploadStatus("");
    setUploading(false);
    setLastFailureRetryable(true);
    setError("Upload cancelled. Generate the link again to resume from the last chunk.");
    trackEvent("filedrop_upload_cancelled", { file_count: files.length, total_bytes: selectedBytes });
  };

  const generateUpload = async () => {
    setError("");
    setLastFailureRetryable(false);
    setCopied(false);
    if (!files.length) {
      setError("Select at least one file to upload.");
      return;
    }

    setUploading(true);
    setUploadStatus("");
    setProgressByIndex(Object.fromEntries(files.map((_, index) => [index, { pct: 0 }])));

    const controller = new AbortController();
    uploadAbortRef.current = controller;
    const uploadStartedAt = Date.now();

    const ownerToken = getStoredOwnerToken();
    const headers = ownerToken ? { "X-FileDrops-Owner": ownerToken } : {};
    const endpoints = {
      singleShot: fileDropsEndpoint("/api/filedrops/upload", "upload.php"),
      init: fileDropsEndpoint("/api/filedrops/upload-init", "upload-init.php"),
      chunk: fileDropsEndpoint("/api/filedrops/upload-chunk", "upload-chunk.php"),
      complete: fileDropsEndpoint("/api/filedrops/upload-complete", "upload-complete.php"),
    };

    const onFileProgress = (index, pct) =>
      setProgressByIndex((prev) => ({ ...prev, [index]: { pct } }));

    try {
      /*
       * Anything past the single-shot ceiling is sent chunk by chunk, which is
       * the only way a 5 GB file survives a body-size limit and a flaky
       * connection: each request is at most 4 MB and a retry resumes where the
       * last one stopped.
       */
      /*
       * A remote store is always fed in parts. The store's own upload.php is a
       * black box whose multipart field naming this workspace cannot see, while
       * upload-init/chunk/complete is the contract both stores share and the one
       * that carries a 5 GB file — so every remote upload goes through it, and
       * comes back with a receive key attached.
       */
      const response = shouldChunk(files) || Boolean(FILEDROPS_API_BASE)
        ? await uploadInChunks({
            endpoints,
            headers,
            files,
            expiryDays,
            onFileProgress,
            onStatus: setUploadStatus,
            signal: controller.signal,
          })
        : await uploadSingleShot({
            endpoint: endpoints.singleShot,
            headers,
            files,
            expiryDays,
            onProgress: (pct) =>
              setProgressByIndex(Object.fromEntries(files.map((_, index) => [index, { pct }]))),
            signal: controller.signal,
          });

      setDrop(response);
      setReceiveCode("");
      setReceiveStatus("");
      setReceiveError("");
      trackEvent("filedrop_link_created", {
        file_count: response.files?.length || files.length,
        total_bytes: response.files?.reduce((sum, item) => sum + (item.size || 0), 0) || selectedBytes,
        expiry_days: response.expiryDays || expiryDays,
        duration_ms: Date.now() - uploadStartedAt,
        resumed: Boolean(response.resumed),
      });
      rememberToolHistory("filedrops", {
        label: response.files?.[0]?.name || "New FileDrop",
        fileCount: response.files?.length || files.length,
        size: response.files?.reduce((sum, item) => sum + (item.size || 0), 0) || selectedBytes,
        url: response.publicUrl,
      });
      setSelectedDrop({
        token: response.token,
        displayName: response.files?.[0]?.name || "New FileDrop",
        expiresAt: response.expiresAt,
        expiryDays: response.expiryDays || expiryDays,
        totalBytes: response.files?.reduce((sum, item) => sum + (item.size || 0), 0) || selectedBytes,
        fileCount: response.files?.length || files.length,
        totalDownloads: 0,
        publicUrl: response.publicUrl,
      });
      if (response?.ownerToken) setStoredOwnerToken(response.ownerToken);
      setOwnerReady(true);

      /* Every finished drop should show a key to read out. A drop that arrived
         without one — the store's own upload.php does not issue keys — asks for
         one straight away, so the number and the QR code are always available. */
      if (response?.token && !response?.receiveCode) {
        try {
          const issued = await requestReceiveKey(response.token);
          setDrop((prev) => (prev ? { ...prev, ...issued } : prev));
        } catch (keyError) {
          setReceiveError(keyError?.message || "Could not issue a receive key.");
        }
      }
    } catch (uploadError) {
      const retryable = Boolean(uploadError?.retryable) || uploadError?.name === "AbortError" || !navigator.onLine;
      setLastFailureRetryable(retryable);
      setError(uploadError?.name === "AbortError" ? "Upload paused. Retry to continue from the last saved part." : uploadError?.message || "Upload failed.");
      trackEvent("filedrop_upload_failed", {
        file_count: files.length,
        total_bytes: selectedBytes,
        duration_ms: Date.now() - uploadStartedAt,
        retryable,
        online: navigator.onLine,
        error_name: uploadError?.name || "Error",
      });
    } finally {
      uploadAbortRef.current = null;
      setUploadStatus("");
      setUploading(false);
    }
  };

  const refreshDashboard = async () => {
    try {
      const ownerToken = getStoredOwnerToken();
      if (FILEDROPS_API_BASE && !ownerToken) return;
      const res = await fetch(fileDropsEndpoint("/api/filedrops/owner/stats", "owner-stats.php"), {
        method: "GET",
        headers: ownerToken ? { "X-FileDrops-Owner": ownerToken } : undefined,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not load dashboard.");
      setDashboard((prev) => ({ ...prev, ...json }));
      if (!selectedDrop && json?.recentUploads?.[0]) setSelectedDrop(json.recentUploads[0]);
    } catch {
      // keep silent for guest beta dashboard
    }
  };

  useEffect(() => {
    refreshDashboard();
    if (new URLSearchParams(window.location.search).get("history") === "1") {
      setShowHistory(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;

    const restoreHomepageFiles = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get("handoff") !== "1") return;
        const payload = await consumeFileDropHandoff();
        if (cancelled || !payload?.files?.length) return;
        if (payload.expiryDays) setExpiryDays(payload.expiryDays);
        onPickFiles(payload.files);
        trackEvent("filedrop_homepage_handoff_restored", {
          file_count: payload.files.length,
          expiry_days: payload.expiryDays || 5,
        });
      } catch {
        // Handoff is a convenience path; keep the normal uploader available.
      }
    };

    restoreHomepageFiles();
    return () => {
      cancelled = true;
    };
  }, [onPickFiles]);

  useEffect(() => {
    if (ownerReady) refreshDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerReady]);

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    updateConnection();
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  useEffect(() => {
    if (!uploading) return undefined;
    const warnBeforeLeaving = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const noteVisibility = () => {
      if (document.visibilityState === "hidden") {
        trackEvent("filedrop_upload_backgrounded", { file_count: files.length, total_bytes: selectedBytes });
      }
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    document.addEventListener("visibilitychange", noteVisibility);
    return () => {
      window.removeEventListener("beforeunload", warnBeforeLeaving);
      document.removeEventListener("visibilitychange", noteVisibility);
    };
  }, [files.length, selectedBytes, uploading]);

  useEffect(() => {
    const hasLiveCode = Number(drop?.codeExpiresAt || 0) > Date.now();
    const hasRecentDrops = Boolean(dashboard.recentUploads?.length);
    if (!hasLiveCode && !hasRecentDrops) return undefined;
    const id = window.setInterval(() => setNow(Date.now()), hasLiveCode ? 1000 : 60_000);
    return () => window.clearInterval(id);
  }, [dashboard.recentUploads?.length, drop?.codeExpiresAt]);

  useEffect(() => {
    let cancelled = false;

    const renderQr = async () => {
      if (!receiveUrl || !codeActive) {
        setQrDataUrl("");
        return;
      }

      try {
        const { default: QRCode } = await import("qrcode");
        const dataUrl = await QRCode.toDataURL(receiveUrl, {
          width: 180,
          margin: 1,
          color: {
            dark: "#020617",
            light: "#ffffff",
          },
        });
        if (!cancelled) setQrDataUrl(dataUrl);
      } catch {
        if (!cancelled) setQrDataUrl("");
      }
    };

    renderQr();
    return () => {
      cancelled = true;
    };
  }, [receiveUrl, codeActive]);

  const copyLink = async () => {
    if (!drop?.publicUrl) return;
    await copyText(drop.publicUrl, "FileDrop link copied", {
      tool_slug: "filedrops",
      copy_type: "current_drop_link",
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const downloadByCode = (code) => {
    const normalized = String(code || "").replace(/\D+/g, "").slice(0, RECEIVE_CODE_LENGTH);
    setReceiveCode(normalized);
    setReceiveError("");
    setReceiveStatus("");

    if (normalized.length !== RECEIVE_CODE_LENGTH) return;

    setReceiveStatus("Starting download...");
    trackEvent("filedrop_receive_code_submitted", {
      tool_slug: "filedrops",
      code_length: normalized.length,
    });

    /* Both stores redeem the key the same way: the phone ends up on the
       download itself, with no link to copy. */
    window.location.href = FILEDROPS_API_BASE
      ? `${FILEDROPS_API_BASE}/receive.php?code=${normalized}`
      : `/api/filedrops/receive/${normalized}`;
  };

  /* Issues a key for the current drop. The store calls this "code.php"; the
     built-in store answers on the regenerate route. Both replace any key that
     was already live, so a regenerated key is the only one that works. */
  const requestReceiveKey = async (token) => {
    const ownerToken = getStoredOwnerToken();
    const res = await fetch(
      fileDropsEndpoint(`/api/filedrops/regenerate-code/${token}`, "code.php"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(ownerToken ? { "X-FileDrops-Owner": ownerToken } : {}),
        },
        body: JSON.stringify({ token }),
      },
    );
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error || "Could not issue a receive key.");
    return json;
  };

  const regenerateReceiveCode = async () => {
    if (!drop?.token) return;

    setRegeneratingCode(true);
    setReceiveError("");
    try {
      const json = await requestReceiveKey(drop.token);
      setDrop((prev) => ({
        ...prev,
        receiveCode: json.receiveCode,
        codeExpiresAt: json.codeExpiresAt,
      }));
      setNow(Date.now());
      setReceiveCode("");
      setReceiveStatus("");
      trackEvent("filedrop_receive_code_regenerated", {
        tool_slug: "filedrops",
      });
    } catch (regenerateError) {
      setReceiveError(regenerateError?.message || "Could not regenerate code.");
    } finally {
      setRegeneratingCode(false);
    }
  };

  const copyRecentLink = async (item) => {
    const url = getRecentUrl(item);
    if (!url) return;
    await copyText(url.startsWith("/") ? `${window.location.origin}${url}` : url, "Previous drop link copied", {
      tool_slug: "filedrops",
      copy_type: "recent_drop_link",
    });
  };

  const deleteDrop = async (token) => {
    try {
      const ownerToken = getStoredOwnerToken();
      if (FILEDROPS_API_BASE && !ownerToken) throw new Error("Owner token missing.");
      const res = await fetch(fileDropsEndpoint("/api/filedrops/owner/delete", "owner-delete.php"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(ownerToken ? { "X-FileDrops-Owner": ownerToken } : {}),
        },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Delete failed.");
      if (selectedDrop?.token === token) setSelectedDrop(null);
      trackEvent("filedrop_deleted", {
        token_present: Boolean(token),
      });
      await refreshDashboard();
    } catch (deleteError) {
      setError(deleteError?.message || "Delete failed.");
    }
  };

  const requestDeleteDrop = (item) => {
    if (!item?.token) return;
    setConfirmDelete({
      title: "Delete this FileDrop?",
      description: "This removes the shared link and its files from your owner dashboard.",
      actionLabel: "Delete drop",
      onConfirm: () => deleteDrop(item.token),
    });
  };

  const runDashboardSearch = async (rawTerm) => {
    const term = (rawTerm || "").trim();
    if (!term) {
      await refreshDashboard();
      return;
    }
    try {
      const ownerToken = getStoredOwnerToken();
      if (FILEDROPS_API_BASE && !ownerToken) return;
      const res = await fetch(
        FILEDROPS_API_BASE
          ? `${FILEDROPS_API_BASE}/owner-search.php?query=${encodeURIComponent(term)}`
          : `/api/filedrops/owner/search?query=${encodeURIComponent(term)}`,
        { headers: ownerToken ? { "X-FileDrops-Owner": ownerToken } : undefined },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Search failed.");
      setDashboard((prev) => ({ ...prev, recentUploads: json?.results || [] }));
    } catch {
      // ignore beta search errors
    }
  };

  // The field updates instantly; the request waits until typing settles.
  useEffect(() => {
    if (!searchMountedRef.current) {
      searchMountedRef.current = true;
      return undefined;
    }
    const term = dashboard.search.trim();
    const timer = window.setTimeout(() => runDashboardSearch(term), term ? 320 : 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dashboard.search]);

  const handleSearchChange = (value) => {
    setDashboard((prev) => ({ ...prev, search: value || "" }));
  };

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    if (receiveError) toast.error(receiveError);
    else if (receiveStatus) toast.info(receiveStatus);
  }, [receiveError, receiveStatus]);

  const submitReceiveCode = () => {
    const normalized = String(receiveCode || "").replace(/\D+/g, "").slice(0, RECEIVE_CODE_LENGTH);
    if (normalized.length !== RECEIVE_CODE_LENGTH) {
      setReceiveStatus("");
      setReceiveError(`Enter all ${RECEIVE_CODE_LENGTH} digits of the key.`);
      return;
    }
    downloadByCode(normalized);
  };

  return (
    <div
      className="min-h-screen bg-[#f6f3ee] text-slate-950"
      onDragEnter={(event) => {
        event.preventDefault();
        if (uploading) return;
        setDragDepth((value) => value + 1);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setDragDepth((value) => Math.max(0, value - 1));
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragDepth(0);
        if (uploading) return;
        onPickFiles(event.dataTransfer?.files);
      }}
    >
      <GlobalFileDropOverlay
        active={pageDragActive}
        uploading={uploading}
        progress={uploadProgress}
        subtitle="Release to add files to your FileDrop queue."
        uploadTitle="Creating secure link"
        uploadSubtitle="Keep this tab open while FileDrops uploads your files."
      />

      {/* Compact mode switcher; the shared tool header above carries the page title. */}
      <header className="bg-[#fbfaf7] px-4 py-3 sm:px-6 lg:px-8">
        <h1 className="sr-only">Share files with a private expiring link</h1>
        <div className="mx-auto flex w-full max-w-[1300px] justify-end">
          <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
            <button
              type="button"
              aria-pressed={!showHistory}
              onClick={() => setShowHistory(false)}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                showHistory ? "text-slate-500 hover:text-slate-950" : "bg-slate-950 text-white"
              }`}
            >
              <Upload className="h-4 w-4" />
              New drop
            </button>
            <button
              type="button"
              aria-pressed={showHistory}
              onClick={() => {
                setShowHistory(true);
                trackEvent("filedrop_history_opened", { source: "tab" });
                refreshDashboard();
              }}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                showHistory ? "bg-slate-950 text-white" : "text-slate-500 hover:text-slate-950"
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Your drops
            </button>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------ workspace */}
      <main className="bg-[#f6f5f0] px-3 py-4 sm:bg-[#fbfaf7] sm:px-6 sm:py-8 lg:px-8">
        {!showHistory ? <nav aria-label="FileDrop progress" className="mx-auto mb-4 grid w-full max-w-[1540px] grid-cols-4 gap-1.5 rounded-[1.1rem] bg-white p-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:mb-5 sm:gap-2 sm:rounded-[1.25rem] sm:p-2 sm:ring-1 sm:ring-slate-200">
          {["Add files", "Set expiry", "Upload", "Share"].map((label, index) => { const step = index + 1; const active = step === currentStep; const complete = step < currentStep; return <div key={label} aria-current={active ? "step" : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-center text-[10px] font-semibold leading-none transition sm:flex-row sm:gap-2 sm:px-3 sm:text-xs ${active ? "bg-[#20241c] text-white" : complete ? "bg-primary/10 text-primary" : "text-slate-400"}`}><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[9px] sm:h-6 sm:w-6 sm:text-[10px] ${active ? "bg-[#aab493] text-[#20241c]" : complete ? "bg-primary text-white" : "bg-slate-100"}`}>{complete ? "✓" : step}</span><span>{label}</span></div>; })}
        </nav> : null}
        <div className="mx-auto mb-4 grid w-full max-w-[1540px] gap-3" aria-live="polite">
          {!isOnline ? <ToolStatus tone="warning" title="You are offline"><span className="inline-flex items-center gap-2"><WifiOff className="h-4 w-4" />Your selected files are still here. Reconnect, then retry to continue from the last saved upload part.</span></ToolStatus> : null}
          {error ? <ToolStatus tone="error" title="FileDrop was not completed" action={lastFailureRetryable && isOnline ? <button type="button" onClick={generateUpload} className="rounded-lg bg-rose-900 px-3 py-2 text-xs font-semibold text-white">Retry upload</button> : null}>{error}{lastFailureRetryable ? " Successful parts remain valid and will not be uploaded again." : " Review the message and keep any valid files already in the queue."}</ToolStatus> : null}
        </div>
        <div className="mx-auto grid w-full max-w-[1540px] gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
          {!showHistory && (
            <>
              {/* ---------------- left: files, queue, link */}
              <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
                <Panel className={pageDragActive ? "border-primary/50" : ""}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <PanelLabel icon={Upload}>Add files</PanelLabel>
                    <span className="text-xs font-semibold text-slate-400">
                      {hasFiles
                        ? `${files.length} file${files.length > 1 ? "s" : ""} · ${formatBytes(selectedBytes)}`
                        : "Nothing queued yet"}
                    </span>
                  </div>

                  <input ref={folderInputRef} type="file" aria-label="Choose a folder to share" multiple webkitdirectory="" className="hidden" disabled={uploading} onChange={(event) => { onPickFiles(event.target.files); event.target.value = ""; }} />
                  <label
                    className={`mt-4 block cursor-pointer rounded-[1.25rem] border-2 border-dashed px-4 py-7 text-center transition sm:rounded-[1.35rem] sm:px-6 sm:py-9 ${
                      pageDragActive
                        ? "border-primary bg-primary/10"
                        : "border-primary/25 bg-primary/5 hover:border-primary/60 hover:bg-primary/10"
                    } ${uploading ? "pointer-events-none opacity-60" : ""}`}
                  >
                    <input
                      type="file"
                      aria-label="Choose files to share"
                      multiple
                      disabled={uploading}
                      className="hidden"
                      onChange={(event) => {
                        onPickFiles(event.target.files);
                        event.target.value = "";
                      }}
                    />
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-[0_10px_30px_rgba(15,23,42,0.08)] sm:h-16 sm:w-16 sm:rounded-full">
                      <Upload className="h-7 w-7 text-primary sm:h-8 sm:w-8" />
                    </span>
                    <span className="mt-5 block text-lg font-semibold text-slate-950">
                      {hasFiles ? "Add more files" : "Drop files here or click to browse"}
                    </span>
                    <span className="mt-2 block text-sm font-semibold text-slate-500">
                      Documents, images, videos and ZIPs · up to {FILEDROPS_MAX_FILE_LABEL} per file
                    </span>
                    <span className="mx-auto mt-5 flex max-w-sm flex-col gap-2 sm:flex-row sm:justify-center">
                      <span className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-xs font-semibold text-white"><FileText className="h-4 w-4" />Choose files</span>
                      <button type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); folderInputRef.current?.click(); }} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200"><FileArchive className="h-4 w-4" />Choose folder</button>
                    </span>
                  </label>
                </Panel>

                {hasFiles && !drop?.publicUrl && (
                  <Panel>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <PanelLabel icon={FileArchive}>Queue</PanelLabel>
                      <button
                        type="button"
                        onClick={() => {
                          setFiles([]);
                          setDrop(null);
                          setProgressByIndex({});
                        }}
                        disabled={uploading}
                        className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 disabled:opacity-40"
                      >
                        <X className="h-3.5 w-3.5" />
                        Clear queue
                      </button>
                    </div>

                    <div className="mt-4 max-h-[260px] space-y-2 overflow-y-auto pr-1 thin-scroll">
                      {files.map((item, index) => (
                        <div key={`${item.name}-${index}`} className="rounded-xl border border-slate-200 bg-[#fbfaf7] p-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <FileArchive className="h-5 w-5 shrink-0 text-primary" />
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-slate-950">{item.name}</div>
                                <div className="mt-0.5 text-xs font-semibold text-slate-500">
                                  {formatBytes(item.size)} · {item.type || "unknown"}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeAt(index)}
                              disabled={uploading}
                              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-white hover:text-red-500 disabled:opacity-40"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {uploading && (
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <span
                                className="block h-full rounded-full bg-primary transition-[width] duration-500"
                                style={{ width: `${progressByIndex[index]?.pct || 0}%` }}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </Panel>
                )}

                {(uploading || drop?.publicUrl) && (
                  <Panel>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <PanelLabel icon={Send}>{drop?.publicUrl ? "Upload complete" : "Uploading"}</PanelLabel>
                        <p className="mt-3 text-5xl font-semibold text-slate-950">{uploadProgress}%</p>
                      </div>
                      <div className="max-w-xs">
                        <p className="text-sm font-semibold leading-6 text-slate-500">
                          {drop?.publicUrl
                            ? "Your secure link is ready — copy it below."
                            : `Sending ${files.length} file${files.length > 1 ? "s" : ""} to FileDrops storage.`}
                        </p>
                        {uploading && (
                          <div className="mt-2 flex items-center gap-3">
                            <span className="text-xs font-semibold leading-5 text-slate-400">
                              {uploadStatus || `Up to ${FILEDROPS_MAX_FILE_LABEL} per file, sent in 4 MB parts.`}
                            </span>
                            <button
                              type="button"
                              onClick={cancelUpload}
                              className="shrink-0 rounded-full border border-slate-200 px-3 py-1 text-[15px] font-semibold uppercase tracking-[0.14em] text-slate-500 transition hover:border-red-200 hover:text-red-500"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full bg-primary transition-[width] duration-700 ${uploading ? "animate-pulse" : ""}`}
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </Panel>
                )}

                {drop?.publicUrl && (
                  <Panel>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <PanelLabel icon={LinkIcon}>Your private link</PanelLabel>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[15px] font-semibold uppercase tracking-[0.14em] text-emerald-600">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Live
                      </span>
                    </div>

                    <p className="mt-4 break-all rounded-xl border border-slate-200 bg-[#fbfaf7] px-4 py-3 text-sm font-semibold text-slate-600">
                      {drop.publicUrl}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={copyLink}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-xs font-semibold text-white transition hover:bg-primary"
                      >
                        <Copy className="h-4 w-4" />
                        {copied ? "Copied" : "Copy link"}
                      </button>
                      <a
                        href={FILEDROPS_API_BASE ? drop.publicUrl : `/tools/filedrops/${drop.token}`}
                        target={FILEDROPS_API_BASE ? "_blank" : undefined}
                        rel={FILEDROPS_API_BASE ? "noreferrer" : undefined}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Open link
                      </a>
                      {shareUrls ? <details className="relative"><summary className="inline-flex h-11 cursor-pointer list-none items-center rounded-xl bg-[#eef1e9] px-4 text-xs font-semibold text-slate-700 transition hover:text-primary">More ways to share</summary><div className="mt-2 grid min-w-[190px] gap-1 rounded-xl bg-white p-2 shadow-[0_14px_38px_rgba(15,23,42,0.12)] ring-1 ring-slate-200 sm:absolute sm:right-0 sm:z-10">{[["WhatsApp", shareUrls.whatsapp], ["Telegram", shareUrls.telegram], ["Email", shareUrls.email], ["X", shareUrls.x]].map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer" onClick={() => trackEvent("filedrop_share_opened", { channel: label.toLowerCase() })} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-primary/10 hover:text-primary">{label}</a>)}</div></details> : null}
                    </div>

                    {drop.expiresAt && (
                      <div className="mt-5 border-t border-slate-200 pt-5">
                        <ExpiryCountdown expiresAt={drop.expiresAt} createdAt={Date.now()} compact />
                      </div>
                    )}

                    {Array.isArray(drop.files) && drop.files.length > 0 && (
                      <div className="mt-5 border-t border-slate-200 pt-5">
                        <PanelLabel icon={FileArchive}>Included</PanelLabel>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {drop.files.map((item, index) => (
                            <div
                              key={`${item.name}-${index}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-2.5"
                            >
                              <span className="min-w-0 truncate text-sm font-semibold text-slate-700">{item.name}</span>
                              <span className="shrink-0 text-xs font-semibold text-slate-400">{formatBytes(item.size)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 border-t border-slate-200 pt-5">
                      <button
                        type="button"
                        onClick={() => {
                          setDrop(null);
                          setFiles([]);
                          setProgressByIndex({});
                        }}
                        className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-700 transition hover:border-primary/40 hover:text-primary"
                      >
                        <Upload className="h-4 w-4" />
                        Create another drop
                      </button>
                    </div>
                  </Panel>
                )}

              </div>

              {/* ---------------- right: settings, receive, notes */}
              <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
                {!drop?.publicUrl ? (
                  <>
                    <Panel>
                      <PanelLabel icon={Clock3}>Link settings</PanelLabel>

                      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
                        {[1, 5, 7].map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => setExpiryDays(day)}
                            disabled={uploading}
                            aria-pressed={expiryDays === day}
                            className={`h-11 rounded-lg text-xs font-semibold transition ${
                              expiryDays === day
                                ? "bg-white text-slate-950 shadow-[0_6px_18px_rgba(15,23,42,0.08)]"
                                : "text-slate-500 hover:text-slate-950"
                            }`}
                          >
                            {day} {day === 1 ? "day" : "days"}
                          </button>
                        ))}
                      </div>

                      <p className="mt-3 text-xs font-semibold text-slate-500">
                        Expires <span className="font-semibold text-slate-950">{expiryPreview}</span> · links stop after 3 downloads
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <MiniStat label="Files" value={files.length} />
                        <MiniStat label="Total size" value={formatBytes(selectedBytes)} />
                      </div>

                      <button
                        type="button"
                        onClick={generateUpload}
                        disabled={uploading || !hasFiles}
                        className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-[1rem] bg-slate-950 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                      >
                        <Send className={`h-4 w-4 ${uploading ? "animate-pulse" : ""}`} />
                        {uploading ? "Generating secure link..." : "Generate secure link"}
                      </button>
                      <p className="mt-3 text-xs font-semibold text-slate-400">
                        {hasFiles ? "The link appears here the moment the upload finishes." : "Add at least one file to continue."}
                      </p>
                    </Panel>

                    <Panel>
                      <PanelLabel icon={KeyRound}>Receive a drop</PanelLabel>
                      <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">
                        Got a six-digit key? Type it here to pull the files down without a link.
                      </p>

                      <label htmlFor="filedrops-receive-key" className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Receive key
                      </label>
                      <div
                        className={`mt-2 flex items-center gap-2 rounded-xl border px-3 transition ${
                          receiveError
                            ? "border-red-300 bg-red-50"
                            : "border-slate-200 bg-slate-50 focus-within:border-primary focus-within:bg-white"
                        }`}
                      >
                        <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
                        <input
                          id="filedrops-receive-key"
                          aria-label="Six-digit receive key"
                          value={receiveCode}
                          onChange={(event) => {
                            const digits = event.target.value.replace(/\D+/g, "").slice(0, RECEIVE_CODE_LENGTH);
                            setReceiveCode(digits);
                            setReceiveError("");
                            setReceiveStatus("");
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              submitReceiveCode();
                            }
                          }}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={RECEIVE_CODE_LENGTH}
                          placeholder="000000"
                          aria-describedby="filedrops-receive-help"
                          className="h-12 min-w-0 flex-1 bg-transparent text-lg font-semibold tracking-[0.32em] text-slate-950 placeholder:text-slate-300 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={submitReceiveCode}
                          disabled={receiveCode.length !== RECEIVE_CODE_LENGTH}
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-slate-950 px-3 text-[15px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Get
                        </button>
                      </div>
                      <p id="filedrops-receive-help" className="mt-2 text-xs font-semibold text-slate-400">
                        Six digits, no dashes. Enter starts the download.
                      </p>
                    </Panel>

                    {dashboard.recentUploads?.[0] && (
                      <Panel>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <PanelLabel icon={LinkIcon}>Last drop</PanelLabel>
                          <button
                            type="button"
                            onClick={() => {
                              setShowHistory(true);
                              refreshDashboard();
                            }}
                            className="text-xs font-semibold text-primary transition hover:text-slate-950"
                          >
                            View all
                          </button>
                        </div>
                        <p className="mt-3 truncate text-sm font-semibold text-slate-950">{dashboard.recentUploads[0].displayName}</p>
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          {formatBytes(dashboard.recentUploads[0].totalBytes)} · expires {formatDate(dashboard.recentUploads[0].expiresAt)}
                        </p>
                        <p className="mt-3 break-all rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-2.5 text-xs font-semibold text-slate-500">
                          {getRecentUrl(dashboard.recentUploads[0])}
                        </p>
                      </Panel>
                    )}

                  </>
                ) : (
                  <>
                    <Panel>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <PanelLabel icon={KeyRound}>Receive key</PanelLabel>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[15px] font-semibold uppercase tracking-[0.14em] text-primary">
                          <Clock3 className="h-3.5 w-3.5" />
                          10 min key
                        </span>
                      </div>

                      {drop.receiveCode && codeActive ? (
                        <>
                          <p className="mt-4 text-sm font-semibold text-slate-500">
                            Enter this on the receiving device. Expires in{" "}
                            <span className="font-semibold text-red-500">
                              {codeMinutes}:{codeSeconds}
                            </span>
                            .
                          </p>
                          <div className="mt-4 grid grid-cols-6 gap-2">
                            {receiveCodeDigits.map((digit, index) => (
                              <div
                                key={`${digit}-${index}`}
                                className="grid h-16 place-items-center rounded-xl border border-slate-200 bg-[#fbfaf7] text-3xl font-semibold text-slate-950"
                              >
                                {digit}
                              </div>
                            ))}
                          </div>
                          {qrDataUrl && (
                            <div className="mt-5">
                              <PanelLabel icon={QrCode}>Quick scan</PanelLabel>
                              <p className="mt-2 text-xs font-semibold text-slate-500">
                                Point a phone camera at this and the files open on that device.
                              </p>
                              <Image
                                src={qrDataUrl}
                                alt="FileDrop download QR code"
                                width={168}
                                height={168}
                                sizes="168px"
                                unoptimized
                                className="mt-3 h-[168px] w-[168px] rounded-xl border border-slate-200 bg-white p-2"
                              />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={regenerateReceiveCode}
                            disabled={regeneratingCode}
                            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition hover:border-primary/40 hover:text-primary disabled:cursor-wait disabled:opacity-70"
                          >
                            <Clock3 className="h-4 w-4" />
                            {regeneratingCode ? "Regenerating..." : "Regenerate key"}
                          </button>
                        </>
                      ) : (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                          <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                            <AlertTriangle className="h-4 w-4" />
                            The six-digit key expired.
                          </p>
                          <button
                            type="button"
                            onClick={regenerateReceiveCode}
                            disabled={regeneratingCode}
                            className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-xs font-semibold text-white transition hover:bg-primary disabled:cursor-wait disabled:opacity-70"
                          >
                            <Clock3 className="h-4 w-4" />
                            {regeneratingCode ? "Regenerating..." : "Generate a new key"}
                          </button>
                        </div>
                      )}
                    </Panel>

                    <Panel>
                      <PanelLabel icon={ShieldCheck}>Privacy</PanelLabel>
                      <ul className="mt-4 space-y-3 text-xs font-semibold leading-5 text-slate-500">
                        <li className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          Files are stored only to serve this one link.
                        </li>
                        <li className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          The link dies when it expires or reaches three downloads.
                        </li>
                        <li className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          No account ties the upload to a name or email.
                        </li>
                      </ul>
                    </Panel>
                  </>
                )}
              </div>
            </>
          )}

          {showHistory && (
            <>
              {/* ---------------- left: stats, filters, table */}
              <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
                <Panel>
                  <PanelLabel icon={BarChart3}>Overview</PanelLabel>
                  <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
                    <MiniStat label="Active" value={dashboard.activeUploads} />
                    <MiniStat label="Storage" value={formatBytes(dashboard.storageUsed)} />
                    <MiniStat label="Expires soon" value={dashboard.expiredFiles} />
                    <MiniStat
                      label="Downloads"
                      value={dashboard.recentUploads.reduce((sum, item) => sum + (Number(item.totalDownloads) || 0), 0)}
                    />
                  </div>
                </Panel>

                <Panel>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <PanelLabel icon={FileArchive}>Recent drops</PanelLabel>
                    <span className="text-xs font-semibold text-slate-400">
                      {visibleDrops.length} of {dashboard.recentUploads.length} shown
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px_150px]">
                    <label className="flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-primary focus-within:bg-white">
                      <Search className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        value={dashboard.search}
                        onChange={(event) => handleSearchChange(event.target.value)}
                        placeholder="Search drops by name..."
                        aria-label="Search drops"
                        className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 placeholder:text-slate-400 focus:outline-none"
                      />
                      {dashboard.search ? (
                        <button
                          type="button"
                          onClick={() => handleSearchChange("")}
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-white hover:text-slate-950"
                          aria-label="Clear search"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      aria-label="Filter by status"
                      className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-primary focus:bg-white"
                    >
                      <option value="all">All drops</option>
                      <option value="active">Active</option>
                      <option value="expired">Expired</option>
                    </select>
                    <select
                      value={sortOrder}
                      onChange={(event) => setSortOrder(event.target.value)}
                      aria-label="Sort drops"
                      className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-primary focus:bg-white"
                    >
                      <option value="newest">Sort: newest</option>
                      <option value="oldest">Sort: oldest</option>
                    </select>
                  </div>

                  <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
                    <div className="hidden grid-cols-[1.5fr_0.7fr_0.7fr_0.8fr_0.7fr] bg-[#fbfaf7] px-5 py-3 text-[15px] font-semibold uppercase tracking-[0.16em] text-slate-400 md:grid">
                      <span>Name</span>
                      <span>Status</span>
                      <span>Size</span>
                      <span>Expires</span>
                      <span>Downloads</span>
                    </div>
                    {visibleDrops.length ? (
                      visibleDrops.map((item) => {
                        const active = detailDrop?.token === item.token;
                        return (
                          <button
                            type="button"
                            key={item.token}
                            onClick={() => setSelectedDrop(item)}
                            className={`grid w-full gap-3 border-t border-slate-200 px-5 py-4 text-left transition hover:bg-[#fbfaf7] md:grid-cols-[1.5fr_0.7fr_0.7fr_0.8fr_0.7fr] ${
                              active ? "bg-[#fbfaf7] shadow-[inset_3px_0_0_#708060]" : ""
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <FileArchive className="h-5 w-5 shrink-0 text-primary" />
                              <span className="truncate text-sm font-semibold text-slate-950">{item.displayName}</span>
                            </span>
                            <span
                              className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                                item.isActive ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {item.isActive ? "Active" : "Expired"}
                            </span>
                            <span className="text-sm font-semibold text-slate-700">{formatBytes(item.totalBytes)}</span>
                            <span className="text-sm font-semibold text-slate-700">{formatDate(item.expiresAt)}</span>
                            <span className="text-sm font-semibold text-slate-950">{item.totalDownloads || 0} / 3</span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="border-t border-slate-200 px-5 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-950">
                          {dashboard.recentUploads.length ? "No drops match these filters." : "No drops yet."}
                        </p>
                        <p className="mx-auto mt-2 max-w-sm text-sm font-semibold leading-6 text-slate-500">
                          {dashboard.recentUploads.length
                            ? "Try a different status, or clear the search field."
                            : "Upload a file and it will appear here with its link, expiry and download count."}
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowHistory(false)}
                          className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-5 text-xs font-semibold text-white transition hover:bg-primary"
                        >
                          <Upload className="h-4 w-4" />
                          Create a drop
                        </button>
                      </div>
                    )}
                  </div>
                </Panel>
              </div>

              {/* ---------------- right: drop details */}
              <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
                <Panel>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <PanelLabel icon={LinkIcon}>Drop details</PanelLabel>
                    {detailDrop && (
                      <span
                        className={`rounded-full px-3 py-1 text-[15px] font-semibold uppercase tracking-[0.14em] ${
                          !detailDrop.expiresAt || Date.parse(detailDrop.expiresAt) > now
                            ? "bg-primary/10 text-primary"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {!detailDrop.expiresAt || Date.parse(detailDrop.expiresAt) > now ? "Active" : "Expired"}
                      </span>
                    )}
                  </div>

                  {detailDrop ? (
                    <>
                      <div className="mt-4 flex items-center gap-3">
                        <FileArchive className="h-9 w-9 shrink-0 text-primary" />
                        <h3 className="min-w-0 truncate text-lg text-slate-950">{detailDrop.displayName}</h3>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <MiniStat label="Files" value={detailDrop.fileCount || 1} />
                        <MiniStat label="Size" value={formatBytes(detailDrop.totalBytes)} />
                        <MiniStat label="Downloads" value={`${detailDrop.totalDownloads || 0} / 3`} />
                        <MiniStat label="Expires" value={formatDate(detailDrop.expiresAt)} />
                      </div>

                      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Share link</p>
                      <p className="mt-2 break-all rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-2.5 text-xs font-semibold text-slate-600">
                        {getRecentUrl(detailDrop)}
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => copyRecentLink(detailDrop)}
                          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 text-xs font-semibold text-white transition hover:bg-primary"
                        >
                          <Copy className="h-4 w-4" />
                          Copy link
                        </button>
                        <a
                          href={getRecentUrl(detailDrop)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Open
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => requestDeleteDrop(detailDrop)}
                        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-50 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete drop
                      </button>

                      <div className="mt-6 border-t border-slate-200 pt-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Download activity</p>
                        <div className="mt-4 flex h-20 items-end gap-2">
                          {[18, 32, 24, 22, 58, 52, 57].map((height, index) => (
                            <span key={index} className="flex-1 rounded-t-full bg-primary/30" style={{ height: `${height}%` }} />
                          ))}
                        </div>
                        <p className="mt-3 text-xs font-semibold text-slate-500">
                          {detailDrop.totalDownloads || 0} total downloads · links stop after 3.
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-[#fbfaf7] p-5">
                      <p className="text-sm font-semibold leading-6 text-slate-500">
                        Pick a drop from the list to inspect its share link, expiry, size and download activity.
                      </p>
                    </div>
                  )}
                </Panel>

                <Panel className="bg-transparent shadow-none">
                  <PanelLabel icon={CalendarDays}>Retention</PanelLabel>
                  <ul className="mt-4 space-y-3 text-xs font-semibold leading-5 text-slate-500">
                    <li className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      Links stop after their expiry date or three downloads, whichever lands first.
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      Deleting a drop removes the shared link and its files together.
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      This dashboard is scoped to the owner token stored in this browser.
                    </li>
                  </ul>
                </Panel>
              </div>
            </>
          )}
        </div>
      </main>

      {showSupportingContent ? (
        <>
          {/* ------------------------------------------------ how it works */}
          <section className="bg-[#fbfaf7] px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8">
            <div className="mx-auto w-full max-w-[1540px]">
              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <PanelLabel icon={ShieldCheck}>How it works</PanelLabel>
                  <span className="text-xs font-semibold text-slate-400">
                    Three steps, no account, nothing installed
                  </span>
                </div>
                <ol className="mt-5 grid gap-6 sm:grid-cols-3">
                  {[
                    ["Add files", "Everything is queued in this browser tab first, so you can drop or remove files before anything is sent."],
                    ["Set the expiry", "Choose one, five, or seven days. The link stops working after the last allowed download, whichever comes first."],
                    ["Send the link", "Copy it, open the share buttons, or read the six-digit key aloud to the person receiving the files."],
                  ].map(([title, body], index) => (
                    <li key={title} className="flex gap-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 text-[15px] font-semibold text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-slate-950">{title}</span>
                        <span className="mt-1 block text-xs font-semibold leading-5 text-slate-500">{body}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section className="bg-[#f6f3ee] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="mx-auto w-full max-w-[1280px] space-y-14">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Limits</p>
                <h2 className="mt-3 font-heading text-3xl text-slate-950 sm:text-4xl">Every FileDrops limit, in one table</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                  These are the limits enforced by the current uploader and download workflow, so you can decide whether a drop fits before sending anything.
                </p>
                <div className="mt-7 overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.05)]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left">
                      <caption className="sr-only">Current FileDrops upload, expiry, download, preview, and account limits</caption>
                      <thead className="bg-[#fbfaf7] text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        <tr>
                          <th scope="col" className="px-5 py-4">Limit</th>
                          <th scope="col" className="px-5 py-4">FileDrops</th>
                          <th scope="col" className="px-5 py-4">What it means</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {FILEDROP_LIMIT_ROWS.map(([label, value, meaning]) => (
                          <tr key={label} className="align-top">
                            <th scope="row" className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-950">{label}</th>
                            <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-primary">{value}</td>
                            <td className="px-5 py-4 text-sm leading-6 text-slate-600">{meaning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Compare</p>
                <h2 className="mt-3 font-heading text-3xl text-slate-950 sm:text-4xl">FileDrops compared with WeTransfer Free</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                  FileDrops is designed for temporary, no-account transfers with a receive key or QR code. WeTransfer Free offers a different workflow with an account for senders and links available for up to three days.
                </p>
                <div className="mt-7 overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.05)]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left">
                      <caption className="sr-only">Feature comparison between FileDrops and the WeTransfer Free plan</caption>
                      <thead className="bg-[#fbfaf7] text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        <tr>
                          <th scope="col" className="px-5 py-4">Feature</th>
                          <th scope="col" className="bg-primary/[0.06] px-5 py-4 text-primary">FileDrops</th>
                          <th scope="col" className="px-5 py-4">WeTransfer Free</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {FILEDROP_COMPARISON_ROWS.map(([feature, fileDrops, competitor]) => (
                          <tr key={feature} className="align-top">
                            <th scope="row" className="px-5 py-4 text-sm font-semibold text-slate-950">{feature}</th>
                            <td className="bg-primary/[0.035] px-5 py-4 text-sm font-semibold leading-6 text-slate-950">{fileDrops}</td>
                            <td className="px-5 py-4 text-sm leading-6 text-slate-600">{competitor}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="border-t border-slate-200 px-5 py-4 text-xs leading-5 text-slate-500">
                    WeTransfer Free information was checked on November 30, 2026 against its official{" "}
                    <a href="https://wetransfer.com/help-center/subscriptions/plan-limits" target="_blank" rel="noreferrer" className="font-semibold text-primary underline decoration-primary/30 underline-offset-4">plan limits</a>{" "}
                    and{" "}
                    <a href="https://wetransfer.com/help-center/how-to/transfer-availability" target="_blank" rel="noreferrer" className="font-semibold text-primary underline decoration-primary/30 underline-offset-4">transfer availability</a>, and{" "}
                    <a href="https://wetransfer.com/resources/free-file-transfer/wetransfer-free-plan" target="_blank" rel="noreferrer" className="font-semibold text-primary underline decoration-primary/30 underline-offset-4">Free plan</a> documentation. Provider limits can change.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="bg-[#f6f3ee]">
            <ToolSeoContent {...TOOL_SEO["filedrops"]} />
          </div>
        </>
      ) : null}

      {confirmDelete && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 px-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-[1.5rem] border border-slate-200 bg-white p-6 text-center">
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-50 text-slate-500 transition hover:text-slate-950"
              aria-label="Close delete confirmation"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl text-slate-950">{confirmDelete.title}</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm font-semibold leading-6 text-slate-500">{confirmDelete.description}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="h-12 rounded-xl bg-slate-100 text-sm font-semibold text-slate-600 transition hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const action = confirmDelete.onConfirm;
                  setConfirmDelete(null);
                  await action?.();
                }}
                className="h-12 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                {confirmDelete.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
