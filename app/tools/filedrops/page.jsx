"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Clock3,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileImage,
  FileText,
  HardDrive,
  Link as LinkIcon,
  KeyRound,
  QrCode,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";

import ExpiryCountdown from "@/components/filedrops/ExpiryCountdown";
import GlobalFileDropOverlay from "@/components/tools/GlobalFileDropOverlay";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { copyText } from "@/lib/clipboard";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";
import { consumeFileDropHandoff } from "@/lib/filedropHandoff";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 * 1024;
const FILEDROPS_API_BASE = (process.env.NEXT_PUBLIC_FILEDROPS_API_BASE || "").replace(/\/+$/, "");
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

function buildShareUrls(absoluteUrl) {
  const u = encodeURIComponent(absoluteUrl);
  const text = encodeURIComponent("Shared via FileDrops on ColorMind.space");
  return {
    whatsapp: `https://wa.me/?text=${text}%20${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${text}`,
    email: `mailto:?subject=${encodeURIComponent("FileDrops download")}&body=${encodeURIComponent(`Hi! Here's your download link: ${absoluteUrl}`)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent("FileDrops on ColorMind.space")}&url=${u}`,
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

export default function FileDropsToolPage() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progressByIndex, setProgressByIndex] = useState({});
  const [error, setError] = useState("");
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

  const selectedBytes = useMemo(() => files.reduce((sum, item) => sum + item.size, 0), [files]);
  const hasFiles = files.length > 0;
  const uploadProgress = useMemo(() => {
    const values = Object.values(progressByIndex).map((item) => item?.pct).filter((value) => Number.isFinite(value));
    if (!uploading && drop?.publicUrl) return 100;
    if (!values.length) return 0;
    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  }, [drop?.publicUrl, progressByIndex, uploading]);
  const shareUrls = useMemo(() => (drop?.publicUrl ? buildShareUrls(drop.publicUrl) : null), [drop?.publicUrl]);
  const detailDrop = selectedDrop || dashboard.recentUploads?.[0] || null;
  const pageDragActive = dragDepth > 0 && !uploading;
  const receiveUrl = useMemo(() => {
    if (!drop?.publicUrl) return "";
    if (FILEDROPS_API_BASE || !drop?.receiveCode) return drop.publicUrl;
    if (typeof window === "undefined") return `/api/filedrops/receive/${drop.receiveCode}`;
    return `${window.location.origin}/api/filedrops/receive/${drop.receiveCode}`;
  }, [drop?.publicUrl, drop?.receiveCode]);
  const receiveCodeDigits = String(drop?.receiveCode || "").padStart(RECEIVE_CODE_LENGTH, "0").slice(0, RECEIVE_CODE_LENGTH).split("");
  const codeSecondsLeft = Math.max(0, Math.ceil(((drop?.codeExpiresAt || 0) - now) / 1000));
  const codeActive = codeSecondsLeft > 0;
  const codeMinutes = String(Math.floor(codeSecondsLeft / 60)).padStart(2, "0");
  const codeSeconds = String(codeSecondsLeft % 60).padStart(2, "0");

  const onPickFiles = (picked) => {
    const next = Array.from(picked || []);
    setError("");
    const normalized = next.map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    }));
    const tooBig = normalized.find((item) => item.size > MAX_FILE_SIZE_BYTES);
    if (tooBig) {
      setError(`"${tooBig.name}" is larger than 5GB.`);
      return;
    }
    setFiles((prev) => [...prev, ...normalized].slice(0, 50));
    setProgressByIndex({});
    setDrop(null);
    setCopied(false);
    trackEvent("file_upload_selected", {
      tool_slug: "filedrops",
      file_count: normalized.length,
      total_bytes: normalized.reduce((sum, item) => sum + item.size, 0),
    });
  };

  const removeAt = (index) => {
    setFiles((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
    setProgressByIndex((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const requestRemoveFile = (index) => {
    const item = files[index];
    if (!item) return;
    setConfirmDelete({
      title: "Remove this file?",
      description: `${item.name} will be removed from the selected queue.`,
      actionLabel: "Remove file",
      onConfirm: () => removeAt(index),
    });
  };

  const generateUpload = async () => {
    setError("");
    setCopied(false);
    if (!files.length) {
      setError("Select at least one file to upload.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(({ file }) => formData.append("files", file, file.name));
      formData.append("expiryDays", String(expiryDays));
      const xhr = new XMLHttpRequest();
      xhr.open("POST", fileDropsEndpoint("/api/filedrops/upload", "upload.php"), true);
      const ownerToken = getStoredOwnerToken();
      if (ownerToken) xhr.setRequestHeader("X-FileDrops-Owner", ownerToken);
      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;
        const pct = Math.round((event.loaded / event.total) * 100);
        setProgressByIndex(() => Object.fromEntries(files.map((_, index) => [index, { pct }])));
      };
      const response = await new Promise((resolve, reject) => {
        xhr.onreadystatechange = () => {
          if (xhr.readyState !== 4) return;
          try {
            const json = JSON.parse(xhr.responseText || "{}");
            if (xhr.status >= 200 && xhr.status < 300) resolve(json);
            else reject(new Error(json?.error || `Upload failed (${xhr.status}).`));
          } catch (eventError) {
            reject(eventError);
          }
        };
        xhr.onerror = () => reject(new Error("Upload network error."));
        xhr.onabort = () => reject(new Error("Upload aborted."));
        xhr.send(formData);
      });
      setDrop(response);
      setReceiveCode("");
      setReceiveStatus("");
      setReceiveError("");
      trackEvent("filedrop_link_created", {
        file_count: response.files?.length || files.length,
        total_bytes: response.files?.reduce((sum, item) => sum + (item.size || 0), 0) || selectedBytes,
        expiry_days: response.expiryDays || expiryDays,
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
    } catch (uploadError) {
      setError(uploadError?.message || "Upload failed.");
    } finally {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ownerReady) refreshDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerReady]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const renderQr = async () => {
      if (!receiveUrl || !codeActive) {
        setQrDataUrl("");
        return;
      }

      try {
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

    if (FILEDROPS_API_BASE) {
      setReceiveError("Code download is available on this site after the remote FileDrops API is updated.");
      return;
    }

    setReceiveStatus("Starting download...");
    trackEvent("filedrop_receive_code_submitted", {
      tool_slug: "filedrops",
      code_length: normalized.length,
    });
    window.location.href = `/api/filedrops/receive/${normalized}`;
  };

  const regenerateReceiveCode = async () => {
    if (!drop?.token) return;

    if (FILEDROPS_API_BASE) {
      setReceiveError("Code regeneration is available after the remote FileDrops API is updated.");
      return;
    }

    setRegeneratingCode(true);
    setReceiveError("");
    try {
      const ownerToken = getStoredOwnerToken();
      const res = await fetch(`/api/filedrops/regenerate-code/${drop.token}`, {
        method: "POST",
        headers: ownerToken ? { "X-FileDrops-Owner": ownerToken } : undefined,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not regenerate code.");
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

  const handleSearchChange = async (value) => {
    const term = value || "";
    setDashboard((prev) => ({ ...prev, search: term }));
    if (!term.trim()) {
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

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-white text-slate-950"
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
      <div className="relative z-10 mx-auto max-w-[1540px] pb-12 md:pb-16 lg:pb-20">
        {!showHistory && (
        <section className="relative min-h-[760px] overflow-hidden px-4 py-8 md:px-8 lg:px-14 xl:px-16 xl:py-14">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(112,128,96,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(112,128,96,0.055)_1px,transparent_1px)] bg-[size:34px_34px]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_12%,rgba(112,128,96,0.10),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.72),#fff_72%)]" />
          <FileText className="pointer-events-none absolute left-[50%] top-40 hidden h-14 w-14 -rotate-12 text-primary/20 lg:block" />
          <FileArchive className="pointer-events-none absolute bottom-28 right-20 hidden h-16 w-16 rotate-12 text-primary/20 lg:block" />
          <FileImage className="pointer-events-none absolute right-8 top-[46%] hidden h-14 w-14 -rotate-12 text-primary/20 xl:block" />

          <div className="relative z-10 flex flex-col items-stretch gap-14 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl lg:w-[52%]">
              <div className="inline-flex items-center gap-3 rounded-full bg-primary/10 px-5 py-3 text-[12px] font-black uppercase tracking-[0.22em] text-primary">
                <Shield className="h-4 w-4" />
                Private file sharing
              </div>
              <h1 className="tool-startup-title mt-8 max-w-3xl text-slate-950">
                Share files with a private expiring link.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 md:text-lg md:leading-8">
                Upload files, set an expiry, and create one secure link for clients, teams, or collaborators.
              </p>
              <div className="mt-9 flex flex-wrap gap-3 text-sm font-black text-slate-900">
                {[
                  [UserRound, "No signup"],
                  [HardDrive, "Up to 5 GB"],
                  [BarChart3, "Download tracking"],
                ].map(([Icon, label]) => (
                  <span key={label} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/78 px-4 ring-1 ring-slate-200/80">
                    <Icon className="h-4 w-4 text-primary" />
                    {label}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowHistory(true);
                  trackEvent("filedrop_history_opened", { source: "hero" });
                  refreshDashboard();
                }}
                className="mt-8 inline-flex h-12 items-center gap-3 rounded-lg bg-white/80 px-5 text-sm font-black text-slate-950 ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:bg-white"
              >
                <BarChart3 className="h-4 w-4 text-primary" />
                View drop history
              </button>

              {(uploading || drop?.publicUrl) && (
                <div className="mt-10 max-w-2xl">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">Upload progress</p>
                      <div className="mt-2 text-5xl font-black text-slate-950">{uploadProgress}%</div>
                    </div>
                    <p className="max-w-xs text-sm font-semibold leading-6 text-slate-500">
                      {drop?.publicUrl ? "Your secure link is ready." : "Uploading to FileDrops storage..."}
                    </p>
                  </div>
                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-primary via-lime-400 to-amber-400 transition-[width] duration-700 ${uploading ? "animate-pulse" : ""}`}
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {drop?.publicUrl && (
                <div className="mt-8 max-w-2xl">
                  <div className="rounded-xl bg-white/80 p-5 shadow-[0_18px_60px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setDrop(null);
                            setFiles([]);
                            setProgressByIndex({});
                          }}
                          className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
                          aria-label="Create another FileDrop"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">Waiting</p>
                        <h2 className="mt-1 text-3xl font-black text-slate-950">Enter this key on the receiving device</h2>
                        <p className="mt-2 text-sm font-semibold text-slate-500">
                          Expires in <span className="font-black text-red-500">{codeMinutes}:{codeSeconds}</span>
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-black text-primary">
                        <Clock3 className="h-4 w-4" />
                        10 min key
                      </span>
                    </div>

                    {drop.receiveCode && codeActive ? (
                      <>
                        <div className="mt-6 grid grid-cols-6 gap-2">
                          {receiveCodeDigits.map((digit, index) => (
                            <div key={`${digit}-${index}`} className="grid h-16 place-items-center bg-slate-50 text-3xl font-black text-slate-900 sm:h-20 sm:text-4xl">
                              {digit}
                            </div>
                          ))}
                        </div>
                        {qrDataUrl && (
                          <div className="mt-8 flex justify-center">
                            <img
                              src={qrDataUrl}
                              alt="FileDrop download QR code"
                              className="h-[180px] w-[180px] bg-white p-2"
                            />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={regenerateReceiveCode}
                          disabled={regeneratingCode}
                          className="mx-auto mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-slate-100 px-4 text-xs font-black text-slate-600 transition hover:bg-slate-950 hover:text-white disabled:cursor-wait disabled:opacity-70"
                        >
                          <Clock3 className="h-4 w-4" />
                          {regeneratingCode ? "Regenerating..." : "Regenerate key"}
                        </button>
                      </>
                    ) : (
                      <div className="mt-6 rounded-2xl bg-red-50 p-4">
                        <p className="text-sm font-black text-red-700">
                          The 6-digit receive key expired.
                        </p>
                        <button
                          type="button"
                          onClick={regenerateReceiveCode}
                          disabled={regeneratingCode}
                          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-red-600 px-5 text-xs font-black text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-70"
                        >
                          <Clock3 className="h-4 w-4" />
                          {regeneratingCode ? "Regenerating..." : "Regenerate code"}
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="mt-6 text-[11px] font-black uppercase tracking-[0.22em] text-primary">Secure link</p>
                  <p className="mt-3 break-all rounded-2xl bg-white/70 p-4 text-sm font-semibold text-slate-700">{drop.publicUrl}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={copyLink} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-slate-950 px-5 text-xs font-black text-white transition hover:bg-primary">
                      <Copy className="h-4 w-4" />
                      {copied ? "Copied" : "Copy"}
                    </button>
                    <a
                      href={FILEDROPS_API_BASE ? drop.publicUrl : `/tools/filedrops/${drop.token}`}
                      target={FILEDROPS_API_BASE ? "_blank" : undefined}
                      rel={FILEDROPS_API_BASE ? "noreferrer" : undefined}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary/10 px-5 text-xs font-black text-primary transition hover:bg-primary hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open
                    </a>
                    {shareUrls &&
                      [
                        ["WA", shareUrls.whatsapp],
                        ["TG", shareUrls.telegram],
                        ["Mail", shareUrls.email],
                        ["X", shareUrls.x],
                      ].map(([label, href]) => (
                        <a key={label} href={href} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center rounded-full bg-white/60 px-4 text-xs font-black text-slate-500 transition hover:text-primary">
                          {label}
                        </a>
                      ))}
                  </div>
                </div>
              )}

              {drop?.expiresAt && (
                <div className="mt-6 max-w-2xl">
                  <ExpiryCountdown expiresAt={drop.expiresAt} createdAt={Date.now()} compact />
                </div>
              )}

              <div className="mt-12 h-px max-w-xl bg-primary/20" />
            </div>

            <aside className="relative lg:w-[47%]">
              <div className="mb-6 flex flex-wrap items-center justify-center gap-5">
                <span className="inline-flex items-center gap-3 text-2xl font-black text-slate-950">
                  <Cloud className="h-8 w-8 text-primary" />
                  FileDrops
                </span>
                <span className="hidden h-8 w-px bg-primary/25 sm:block" />
                <span className="inline-flex h-11 items-center gap-2 rounded-full bg-primary/10 px-4 text-sm font-black text-primary">
                  <ShieldCheck className="h-4 w-4" />
                  Secure sharing
                </span>
              </div>

              <div
                className={`relative flex min-h-[360px] items-center justify-center rounded-xl border-2 border-dashed border-primary/55 bg-white px-4 py-10 text-center shadow-[0_24px_80px_rgba(15,23,42,0.06)] transition md:min-h-[420px] md:px-6 md:py-12 ${
                  pageDragActive ? "scale-[1.01] bg-primary/10" : ""
                }`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setDragDepth(0);
                  if (!uploading) onPickFiles(event.dataTransfer?.files);
                }}
              >
                <span className="absolute -right-5 -bottom-5 flex h-20 w-20 items-center justify-center rounded-full bg-white text-primary shadow-[0_18px_45px_rgba(15,23,42,0.14)]">
                  <LinkIcon className="h-6 w-6" />
                </span>
                <div>
                  <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-[1.6rem] bg-white text-primary shadow-[0_18px_55px_rgba(15,23,42,0.08)]">
                    <Upload className="h-12 w-12" />
                  </span>
                  <h2 className="mt-7 text-3xl font-black text-slate-950 md:text-4xl">{hasFiles ? "Add another file" : "Drop files here"}</h2>
                  <p className="mt-3 text-base font-semibold text-slate-500">
                    {hasFiles ? "Drag more files in or click to browse from your device." : "or click to browse from your device"}
                  </p>
                  <div className="mx-auto mt-7 inline-flex max-w-full items-center gap-2 rounded-full bg-white/76 px-4 py-3 text-sm font-semibold text-slate-600 ring-1 ring-slate-200/80">
                    <FileText className="h-4 w-4 text-primary" />
                    Documents, images, videos, ZIPs and more - max 5 GB
                  </div>
                  {!drop?.publicUrl && (
                    <label className={`mt-7 inline-flex cursor-pointer items-center gap-3 rounded-lg bg-slate-950 px-8 py-4 text-base font-black text-white transition hover:-translate-y-0.5 hover:bg-primary ${uploading ? "cursor-not-allowed opacity-60" : ""}`}>
                      <input
                        type="file"
                        multiple
                        disabled={uploading}
                        className="hidden"
                        onChange={(event) => {
                          onPickFiles(event.target.files);
                          event.target.value = "";
                        }}
                      />
                      <Upload className="h-5 w-5" />
                      {hasFiles ? "Add more files" : "Choose files"}
                    </label>
                  )}
                </div>
              </div>

              {!drop?.publicUrl && (
                <div className="relative mx-auto -mt-3 max-w-md rounded-[1.25rem] bg-white/90 p-5 shadow-[0_18px_60px_rgba(15,23,42,0.10)] ring-1 ring-slate-200/80">
                  <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-950">
                    <Shield className="h-4 w-4 text-primary" />
                    Set link expiry
                  </div>
                  <div className="flex overflow-hidden rounded-xl ring-1 ring-slate-200">
                    {[1, 5, 7].map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setExpiryDays(day)}
                        disabled={uploading}
                        className={`h-12 flex-1 text-sm font-black transition ${
                          expiryDays === day
                            ? "bg-primary text-white"
                            : "bg-white text-slate-700 hover:bg-primary/10"
                        }`}
                      >
                        {day} {day === 1 ? "day" : "days"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-white/60 px-4 py-3 text-sm font-semibold text-slate-500">
                <FileArchive className="h-4 w-4 text-primary" />
                {hasFiles ? `${files.length} file${files.length > 1 ? "s" : ""} ready / ${formatBytes(selectedBytes)}` : "Your queue is empty"}
              </div>

              <div className="mt-4 rounded-[1.25rem] bg-white/90 p-5 shadow-[0_18px_60px_rgba(15,23,42,0.10)] ring-1 ring-slate-200/80">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-950">
                    <KeyRound className="h-4 w-4 text-primary" />
                    Receive
                  </div>
                  <QrCode className="h-4 w-4 text-slate-400" />
                </div>
                <label className="mt-4 flex h-14 items-center gap-3 rounded-xl bg-slate-100 px-4">
                  <input
                    value={receiveCode}
                    onChange={(event) => downloadByCode(event.target.value)}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={RECEIVE_CODE_LENGTH}
                    placeholder="Input key"
                    className="min-w-0 flex-1 bg-transparent text-lg font-black tracking-[0.28em] text-slate-950 placeholder:text-base placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none"
                    aria-label="Enter FileDrop receive key"
                  />
                  <button
                    type="button"
                    onClick={() => downloadByCode(receiveCode)}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-white hover:text-primary"
                    aria-label="Download FileDrop by key"
                  >
                    <Download className="h-5 w-5" />
                  </button>
                </label>
                {(receiveStatus || receiveError) && (
                  <p className={`mt-3 text-xs font-black ${receiveError ? "text-red-600" : "text-primary"}`}>
                    {receiveError || receiveStatus}
                  </p>
                )}
              </div>

              {!drop?.publicUrl && files.length > 0 && (
                <div className="mt-4 max-h-[220px] space-y-2 overflow-y-auto pr-1 thin-scroll">
                  {files.map((item, index) => (
                    <div key={`${item.name}-${index}`} className="rounded-xl bg-white/70 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-black text-slate-950">{item.name}</div>
                          <div className="mt-1 text-xs font-semibold text-slate-500">{formatBytes(item.size)} / {item.type || "unknown"}</div>
                        </div>
                        <button type="button" onClick={() => requestRemoveFile(index)} disabled={uploading} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-slate-400 transition hover:text-red-500 disabled:opacity-40" aria-label={`Remove ${item.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {uploading && (
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${progressByIndex[index]?.pct || 0}%` }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {error && <div className="mt-4 rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}
              {hasFiles && !drop?.publicUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setFiles([]);
                    setDrop(null);
                    setProgressByIndex({});
                  }}
                  disabled={uploading}
                  className="mt-3 w-full rounded-xl bg-white/60 px-4 py-3 text-xs font-black text-slate-500 transition hover:text-slate-950 disabled:opacity-40"
                >
                  Clear queue
                </button>
              )}
              {hasFiles && !drop?.publicUrl && (
                <div className="mt-6 rounded-[1.25rem] bg-primary/10 p-2">
                  <button
                    type="button"
                    onClick={generateUpload}
                    disabled={uploading}
                    className="group relative inline-flex h-16 w-full items-center justify-center gap-3 overflow-hidden rounded-[1rem] bg-slate-950 px-6 text-base font-black text-white transition hover:-translate-y-0.5 hover:bg-primary disabled:cursor-wait disabled:opacity-75"
                  >
                    <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition duration-700 group-hover:translate-x-[120%]" />
                    <Send className={`relative h-5 w-5 ${uploading ? "animate-pulse" : ""}`} />
                    <span className="relative">
                      {uploading ? "Generating secure link..." : "Generate secure link"}
                    </span>
                  </button>
                  <p className="mt-3 text-center text-xs font-semibold text-primary">
                    Your private link will be ready after upload completes.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </section>
        )}

        {showHistory && (
        <section className="rounded-[2rem] bg-[#fbf7ef] px-5 py-8 md:px-8 lg:px-10">
          <div className="mb-7 flex flex-wrap items-start justify-between gap-5">
            <div>
              <h1 className="font-heading text-5xl leading-none text-slate-950 md:text-6xl">Your drops</h1>
              <p className="mt-3 text-base font-semibold text-slate-500">Manage, monitor, and share your uploaded files.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-slate-950 px-5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-primary"
            >
              <Upload className="h-4 w-4" />
              Create new drop
            </button>
          </div>

          <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_420px]">
            <div>
              <div className="grid overflow-hidden rounded-[1.2rem] border border-primary/15 bg-white/55 md:grid-cols-4">
                {[
                  [UserRound, "Active", dashboard.activeUploads],
                  [HardDrive, "Storage", formatBytes(dashboard.storageUsed)],
                  [Clock3, "Expires soon", dashboard.expiredFiles],
                  [Download, "Downloads", dashboard.recentUploads.reduce((sum, item) => sum + (Number(item.totalDownloads) || 0), 0)],
                ].map(([Icon, label, value], index) => (
                  <div key={label} className={`flex items-center gap-4 px-5 py-5 ${index > 0 ? "border-t border-primary/10 md:border-l md:border-t-0" : ""}`}>
                    <Icon className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-xs font-semibold text-slate-500">{label}</p>
                      <p className="mt-1 text-2xl font-black text-slate-950">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h2 className="font-heading text-3xl text-slate-950">Recent drops</h2>
                <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_160px_160px]">
                  <label className="flex h-12 items-center gap-2 rounded-xl border border-primary/15 bg-white/70 px-3">
                    <Search className="h-4 w-4 text-slate-400" />
                    <input
                      value={dashboard.search}
                      onChange={(event) => handleSearchChange(event.target.value)}
                      placeholder="Search drops..."
                      className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 placeholder:text-slate-400 focus:outline-none"
                    />
                  </label>
                  <select className="h-12 rounded-xl border border-primary/15 bg-white/70 px-3 text-sm font-black text-slate-700 outline-none">
                    <option>Active</option>
                    <option>Expired</option>
                  </select>
                  <select className="h-12 rounded-xl border border-primary/15 bg-white/70 px-3 text-sm font-black text-slate-700 outline-none">
                    <option>Sort: newest</option>
                    <option>Sort: oldest</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 overflow-hidden rounded-[1.2rem] border border-primary/15 bg-white/65">
                <div className="hidden grid-cols-[1.5fr_0.7fr_0.7fr_0.8fr_0.7fr] px-6 py-4 text-[11px] font-black uppercase tracking-[0.16em] text-slate-400 md:grid">
                  <span>Name</span>
                  <span>Status</span>
                  <span>Size</span>
                  <span>Expires</span>
                  <span>Downloads</span>
                </div>
                {dashboard.recentUploads?.length ? (
                  dashboard.recentUploads.map((item) => {
                    const active = detailDrop?.token === item.token;
                    return (
                      <button
                        type="button"
                        key={item.token}
                        onClick={() => setSelectedDrop(item)}
                        className={`grid w-full gap-3 border-t border-primary/10 px-6 py-4 text-left transition hover:bg-primary/5 md:grid-cols-[1.5fr_0.7fr_0.7fr_0.8fr_0.7fr] ${
                          active ? "bg-primary/8 shadow-[inset_3px_0_0_rgba(112,128,96,1)]" : ""
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <FileArchive className="h-8 w-8 shrink-0 text-primary" />
                          <span className="truncate text-sm font-black text-slate-950">{item.displayName}</span>
                        </span>
                        <span className="w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-black text-primary">Active</span>
                        <span className="text-sm font-semibold text-slate-700">{formatBytes(item.totalBytes)}</span>
                        <span className="text-sm font-semibold text-slate-700">{formatDate(item.expiresAt)}</span>
                        <span className="text-sm font-black text-slate-950">{item.totalDownloads || 0} / 3</span>
                      </button>
                    );
                  })
                ) : (
                  <div className="border-t border-primary/10 p-10 text-center text-sm font-semibold text-slate-500">
                    Upload a drop to see recent files here.
                  </div>
                )}
              </div>
            </div>

            <aside className="rounded-[1.35rem] border border-primary/15 bg-white/70 p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-3xl text-slate-950">Drop details</h2>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-black text-primary">Active</span>
              </div>
              {detailDrop ? (
                <>
                  <div className="mt-8 flex items-center gap-4">
                    <FileArchive className="h-14 w-14 shrink-0 text-primary" />
                    <h3 className="min-w-0 truncate font-heading text-2xl text-slate-950">{detailDrop.displayName}</h3>
                  </div>
                  <div className="mt-6 grid overflow-hidden rounded-xl border border-primary/15 sm:grid-cols-2">
                    {[
                      [FileText, "Files", detailDrop.fileCount || 1],
                      [HardDrive, "Size", formatBytes(detailDrop.totalBytes)],
                      [Download, "Downloads", `${detailDrop.totalDownloads || 0} / 3`],
                      [CalendarDays, "Expires", formatDate(detailDrop.expiresAt)],
                    ].map(([Icon, label, value], index) => (
                      <div key={label} className={`flex items-center gap-3 p-4 ${index > 1 ? "border-t border-primary/10" : ""} ${index % 2 ? "sm:border-l sm:border-primary/10" : ""}`}>
                        <Icon className="h-6 w-6 text-primary" />
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">{label}</p>
                          <p className="mt-1 text-sm font-black text-slate-950">{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-6 text-sm font-black text-slate-950">Share link</p>
                  <div className="mt-3 flex gap-2">
                    <p className="min-w-0 flex-1 break-all rounded-xl border border-primary/15 bg-white px-4 py-3 text-sm font-semibold text-slate-600">{getRecentUrl(detailDrop)}</p>
                    <button onClick={() => copyRecentLink(detailDrop)} className="inline-flex w-32 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-xs font-black text-white transition hover:bg-primary">
                      <Copy className="h-4 w-4" />
                      Copy link
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <a href={getRecentUrl(detailDrop)} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/15 bg-white text-xs font-black text-primary transition hover:bg-primary hover:text-white">
                      <ExternalLink className="h-4 w-4" />
                      Open link
                    </a>
                    <button onClick={() => requestDeleteDrop(detailDrop)} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-red-50 text-xs font-black text-red-600 transition hover:bg-red-100">
                      <Trash2 className="h-4 w-4" />
                      Delete drop
                    </button>
                  </div>
                  <div className="mt-8 border-t border-primary/10 pt-5">
                    <p className="text-sm font-black text-slate-950">Download activity</p>
                    <div className="mt-4 flex h-24 items-end gap-2">
                      {[18, 32, 24, 22, 58, 52, 57].map((height, index) => (
                        <span key={index} className="flex-1 rounded-t-full bg-primary/30" style={{ height: `${height}%` }} />
                      ))}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-slate-500">{detailDrop.totalDownloads || 0} total downloads. Links stop after 3 downloads.</p>
                  </div>
                </>
              ) : (
                <p className="mt-6 rounded-xl bg-primary/5 p-5 text-sm font-semibold leading-6 text-slate-500">
                  Select or upload a drop to inspect its share link, expiry, size, and download activity.
                </p>
              )}
            </aside>
          </div>
        </section>
        )}
      </div>
      <div className="relative z-10 bg-white">
        <ToolSeoContent {...TOOL_SEO["filedrops"]} />
      </div>
      {confirmDelete && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 px-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-[2rem] bg-white p-6 text-center">
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-50 text-slate-500 transition hover:text-slate-950"
              aria-label="Close delete confirmation"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h2 className="mt-5 font-heading text-3xl text-slate-950">{confirmDelete.title}</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm font-semibold leading-6 text-slate-500">
              {confirmDelete.description}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="h-12 rounded-2xl bg-slate-50 text-sm font-black text-slate-600 transition hover:bg-slate-100"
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
                className="h-12 rounded-2xl bg-red-600 text-sm font-black text-white transition hover:bg-red-700"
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
