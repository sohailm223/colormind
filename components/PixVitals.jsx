"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileJson,
  Gauge,
  Globe,
  HeartPulse,
  History,
  ImageOff,
  Info,
  Loader2,
  ShieldCheck,
  Sparkles,
  Activity,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/clipboard";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";

const HISTORY_KEY = "pixholm:pixvitals-history";
const LEGACY_HISTORY_KEY = "pixholm:image-doctor-history";
const HISTORY_LIMIT = 6;
const STAGES = ["Validating the URL", "Detecting the platform", "Rendering pages & fetching images", "Running 20+ checks", "Scoring the report"];

const CATEGORY_LABELS = {
  delivery: "Image Delivery",
  seo: "Image SEO",
  a11y: "Accessibility",
  visual: "Visual QA",
};

const SEVERITY_STYLES = {
  critical: "bg-rose-600 text-white",
  high: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  medium: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  low: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

const LABEL_STYLES = {
  FAIL: "text-rose-700",
  WARN: "text-amber-700",
  REVIEW: "text-slate-500",
};

const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${Math.round(bytes)} B`;
};

const timeAgo = (at) => {
  const seconds = Math.max(1, Math.round((Date.now() - at) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
};

const scoreTone = (score) =>
  score >= 90 ? "#059669" : score >= 75 ? "#5d6a4a" : score >= 60 ? "#d97706" : score >= 40 ? "#ea580c" : "#dc2626";

function ScoreRing({ score, label, sub, large = false }) {
  const radius = large ? 44 : 30;
  const circumference = 2 * Math.PI * radius;
  const size = large ? 112 : 76;
  const value = typeof score === "number" ? score : null;
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e7e5df" strokeWidth={large ? 9 : 7} />
          {value !== null ? (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={scoreTone(value)}
              strokeWidth={large ? 9 : 7}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (value / 100) * circumference}
            />
          ) : null}
        </svg>
        <span className={`absolute inset-0 grid place-items-center font-heading ${large ? "text-3xl" : "text-xl"} text-slate-950`}>
          {value !== null ? value : "—"}
        </span>
      </div>
      <p className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">{label}</p>
      {sub ? <p className="-mt-1 max-w-[11rem] text-[11px] font-semibold leading-4 text-slate-400">{sub}</p> : null}
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-black transition ${
        active ? "bg-slate-950 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:text-slate-950"
      }`}
    >
      {children}
    </button>
  );
}

function Thumb({ src, className = "h-14 w-20" }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <span className={`grid ${className} shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-300 ring-1 ring-slate-200`}>
        <ImageOff className="h-5 w-5" />
      </span>
    );
  }
  return (
    // Remote, arbitrary-origin thumbnails: plain img, never next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setBroken(true)}
      className={`${className} shrink-0 rounded-xl object-cover ring-1 ring-slate-900/10`}
    />
  );
}

const downloadBlob = (content, filename, type) => {
  const blob = new Blob([content], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

function buildCsv(report) {
  const header = ["rule", "category", "severity", "confidence", "image_url", "page_url", "evidence", "fix", "est_bytes_saved"];
  const rows = report.issues.map((issue) =>
    [issue.ruleId, issue.category, issue.severity, issue.label, issue.imageUrl, issue.pageUrl, issue.evidence, issue.fix, issue.estBytesSaved]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}

function buildSummary(report) {
  const lines = [
    `# PixVitals Website Image Audit — ${report.host}`,
    `Scanned ${new Date(report.scannedAt).toLocaleString()} · ${report.coverage.pagesScanned} page(s), ${report.coverage.uniqueImages} unique images · State: ${report.state}`,
    `Platform: ${report.platform?.label || "Unknown"} · Mode: ${report.mode === "browser-rendered" ? "browser-rendered" : "static HTML + embedded data"}`,
    "",
    `PixVitals Score ${report.scores.health}/100 · Delivery ${report.scores.delivery} · SEO ${report.scores.seo} · Accessibility ${report.scores.a11y} · Visual QA: ${typeof report.scores.visual === "number" ? `${report.scores.visual}` : "not assessed (needs a browser render)"}`,
    `Issues: ${report.totals.issues} (${report.totals.bySeverity.critical} critical, ${report.totals.bySeverity.high} high, ${report.totals.bySeverity.medium} medium, ${report.totals.bySeverity.low} low, ${report.totals.review} for human review)`,
    `Image weight measured: ${formatBytes(report.totals.totalBytes)} · Estimated savings: ${formatBytes(report.totals.estSavings)}`,
    "",
    "## Top fixes",
  ];
  report.issues.slice(0, 10).forEach((issue) => {
    lines.push(`- [${issue.severity.toUpperCase()}] ${issue.ruleId} ${issue.title} — ${issue.fix}${issue.estBytesSaved ? ` (≈${formatBytes(issue.estBytesSaved)})` : ""}`);
  });
  lines.push("", report.disclaimer);
  return lines.join("\n");
}

export default function PixVitals({ initialUrl = "" }) {
  const [url, setUrl] = useState(initialUrl);
  const [scanning, setScanning] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [history, setHistory] = useState([]);
  const [severityFilter, setSeverityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showInventory, setShowInventory] = useState(false);
  const [copied, setCopied] = useState("");
  const stageTimer = useRef(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(HISTORY_KEY) || window.localStorage.getItem(LEGACY_HISTORY_KEY) || "[]";
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) setHistory(parsed.slice(0, HISTORY_LIMIT));
    } catch {
      /* corrupted storage is not worth a broken tool */
    }
  }, []);

  useEffect(() => () => window.clearInterval(stageTimer.current), []);

  const rememberScan = (nextReport) => {
    setHistory((prev) => {
      const prior = prev.find((entry) => entry.host === nextReport.host);
      if (prior && prior.at !== nextReport.scannedAt) setPrevious(prior.summary);
      const entry = {
        at: Date.parse(nextReport.scannedAt) || Date.now(),
        host: nextReport.host,
        url: nextReport.url,
        summary: {
          health: nextReport.scores.health,
          issues: nextReport.totals.issues,
          totalBytes: nextReport.totals.totalBytes,
          estSavings: nextReport.totals.estSavings,
        },
        report: nextReport,
      };
      const next = [entry, ...prev.filter((item) => item.at !== entry.at)].slice(0, HISTORY_LIMIT);
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* a very large report may exceed quota — the session still works */
        try {
          window.localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(next.map(({ report: _report, ...rest }) => rest)),
          );
        } catch {
          /* ignore */
        }
      }
      return next;
    });
  };

  const runScan = async (event) => {
    event?.preventDefault();
    const target = url.trim();
    if (!target || scanning) return;
    setError("");
    setPrevious(null);
    setScanning(true);
    setStage(0);
    stageTimer.current = window.setInterval(() => {
      setStage((current) => Math.min(current + 1, STAGES.length - 1));
    }, 2600);

    try {
      const response = await fetch("/api/website-image-audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The scan could not be completed.");
      setReport(data);
      setSeverityFilter("all");
      setCategoryFilter("all");
      rememberScan(data);
      rememberToolHistory("website-image-audit", { label: `Scanned ${data.host}`, format: "scan" });
      trackEvent("pixvitals_scan_complete", { host: data.host, health: data.scores.health });
    } catch (scanError) {
      setError(scanError.message || "The scan could not be completed.");
    } finally {
      window.clearInterval(stageTimer.current);
      setScanning(false);
      setStage(0);
    }
  };

  const openHistory = (entry) => {
    if (!entry.report) return;
    setReport(entry.report);
    setUrl(entry.url);
    setError("");
    setPrevious(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* ignore */
    }
  };

  const filteredIssues = useMemo(() => {
    if (!report) return [];
    return report.issues.filter((issue) => {
      if (severityFilter !== "all" && issue.severity !== severityFilter) return false;
      if (categoryFilter !== "all" && issue.category !== categoryFilter) return false;
      return true;
    });
  }, [report, severityFilter, categoryFilter]);

  const topFixes = useMemo(() => {
    if (!report) return [];
    const groups = new Map();
    for (const issue of report.issues) {
      if (!groups.has(issue.ruleId)) {
        groups.set(issue.ruleId, { ruleId: issue.ruleId, title: issue.title, count: 0, est: 0, fix: issue.fix, severity: issue.severity });
      }
      const group = groups.get(issue.ruleId);
      group.count += 1;
      group.est = Math.max(group.est, issue.estBytesSaved || 0);
    }
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return [...groups.values()].sort((a, b) => order[a.severity] - order[b.severity] || b.est - a.est).slice(0, 5);
  }, [report]);

  const copy = async (value, label, key) => {
    await copyText(value, label, { tool_slug: "website-image-audit", copy_type: key });
    setCopied(key);
    window.setTimeout(() => setCopied(""), 1400);
  };

  return (
    <main className="tool-startup-bg bg-[#f6f3ee] text-slate-950">
      <section className="mx-auto flex w-full max-w-[1400px] flex-col px-4 pb-24 md:px-8 lg:px-10 lg:pb-16">
        {/* ── centered hero, matching the other tools' startup screens ── */}
        <header className={`relative mx-auto w-full max-w-4xl text-center ${report ? "pt-8" : "pt-12 md:pt-16"}`}>
          <p className="tool-startup-eyebrow">
            <Activity className="h-4 w-4" />
            PixVitals · Free website image audit
          </p>
          <h1 className={`tool-startup-title mx-auto ${report ? "mt-4 text-3xl md:text-4xl" : "mt-6"}`}>
            PixVitals — Website Image Audit
          </h1>
          <p className={`mx-auto max-w-2xl font-semibold leading-7 text-slate-500 ${report ? "mt-3 text-sm" : "mt-5 text-base md:text-lg md:leading-8"}`}>
            Check any website&rsquo;s images for SEO, speed &amp; quality — WordPress, Shopify, Wix,
            Squarespace, Next.js or plain HTML. Every issue comes with evidence and a fix.
          </p>
          {!report ? (
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-black text-slate-500">
              {[
                [ShieldCheck, "Public pages only"],
                [Globe, "Rendered in a real browser"],
                [Gauge, "Guest scan: 3 pages"],
                [Check, "No signup"],
              ].map(([Icon, label]) => (
                <span key={label} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 ring-1 ring-slate-200">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {label}
                </span>
              ))}
            </div>
          ) : null}
        </header>

        {/* ── scan form ─────────────────────────────────────────────── */}
        <section className="relative mx-auto mt-8 w-full max-w-4xl overflow-hidden rounded-[1.65rem] bg-white/85 shadow-[0_24px_70px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/90 backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between border-b border-slate-200/80 px-5 sm:px-6">
            <span className="hidden items-center gap-2 sm:flex" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
            </span>
            <span className="flex items-center gap-2.5">
              <Activity className="h-5 w-5 text-primary" />
              <span className="text-base font-black text-slate-950">PixVitals Scanner</span>
            </span>
            <span className="rounded-full bg-primary/10 px-3.5 py-1.5 text-[11px] font-black text-primary ring-1 ring-primary/15">
              {scanning ? "Scanning…" : "Ready to scan"}
            </span>
          </div>
          <div className={`px-5 sm:px-7 ${report ? "py-5" : "py-7 md:py-9"}`}>
          <form onSubmit={runScan} className="flex flex-col gap-3 sm:flex-row">
            <label className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-2xl bg-[#f6f3ee] px-4 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-primary/40">
              <Globe className="h-5 w-5 shrink-0 text-slate-400" />
              <span className="sr-only">Website URL</span>
              <input
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="example.com or https://example.com/pricing"
                inputMode="url"
                autoComplete="url"
                spellCheck={false}
                className="w-full min-w-0 bg-transparent font-highlight text-sm font-bold text-slate-950 outline-none placeholder:font-medium placeholder:text-slate-400"
              />
            </label>
            <Button
              type="submit"
              disabled={scanning || !url.trim()}
              className="h-14 shrink-0 bg-primary px-8 text-sm font-black text-white hover:bg-primary/90"
            >
              {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <HeartPulse className="h-4 w-4" />}
              {scanning ? "Scanning…" : report ? "Rescan" : "Run scan"}
            </Button>
          </form>

          {scanning ? (
            <div className="mt-4" role="status" aria-live="polite">
              <div className="flex flex-wrap gap-2">
                {STAGES.map((label, index) => (
                  <span
                    key={label}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-black transition ${
                      index < stage
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                        : index === stage
                          ? "bg-slate-950 text-white"
                          : "bg-slate-50 text-slate-400 ring-1 ring-slate-200"
                    }`}
                  >
                    {index < stage ? <Check className="h-3 w-3" /> : index === stage ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                    {label}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs font-semibold text-slate-500">
                Most scans finish in 10–40 seconds. We fetch the pages and every image they reference — nothing is uploaded from your device.
              </p>
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3.5 text-xs font-semibold leading-5 text-rose-800 ring-1 ring-rose-100">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error} Private, local, and login-protected sites cannot be scanned — that is deliberate.</span>
            </p>
          ) : null}

          {history.length ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">
                <History className="h-3.5 w-3.5" /> Recent scans
              </span>
              {history.map((entry) => (
                <button
                  key={entry.at + entry.host}
                  type="button"
                  onClick={() => openHistory(entry)}
                  disabled={!entry.report}
                  title={entry.report ? "Open this report" : "Summary only (report too large to store)"}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-950 disabled:opacity-50"
                >
                  {entry.host}
                  <span className="font-highlight" style={{ color: scoreTone(entry.summary.health) }}>{entry.summary.health}</span>
                  <span className="font-semibold text-slate-400">{timeAgo(entry.at)}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={clearHistory}
                aria-label="Clear scan history"
                title="Clear scan history (stored only on this device)"
                className="grid h-8 w-8 place-items-center rounded-full text-slate-400 ring-1 ring-slate-200 transition hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
          </div>
        </section>

        {report ? (
          <>
            {/* ── scores ───────────────────────────────────────────── */}
            <section className="mt-3 rounded-[1.6rem] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-lg leading-tight">{report.host}</h2>
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    {report.state === "PARTIAL" ? "Partial scan — coverage below" : "Scan complete"} ·{" "}
                    {new Date(report.scannedAt).toLocaleString()} · {(report.durationMs / 1000).toFixed(1)}s
                  </p>
                  <p className="mt-2 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-primary ring-1 ring-primary/20">
                      {report.platform?.label || "HTML website"}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-slate-600 ring-1 ring-slate-200">
                      {report.mode === "browser-rendered" ? "Browser-rendered scan" : "Static + embedded-data scan"}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" onClick={() => copy(buildSummary(report), "Summary copied", "summary")} className="border-0 bg-[#f6f3ee] px-4 text-xs font-black text-slate-600 ring-1 ring-slate-200 hover:translate-y-0 hover:border-0 hover:bg-white hover:text-slate-950">
                    {copied === "summary" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Summary
                  </Button>
                  <Button type="button" variant="outline" onClick={() => downloadBlob(buildCsv(report), `website-image-audit-${report.host}.csv`, "text/csv")} className="border-0 bg-[#f6f3ee] px-4 text-xs font-black text-slate-600 ring-1 ring-slate-200 hover:translate-y-0 hover:border-0 hover:bg-white hover:text-slate-950">
                    <Download className="h-4 w-4" /> CSV
                  </Button>
                  <Button type="button" variant="outline" onClick={() => downloadBlob(JSON.stringify(report, null, 2), `website-image-audit-${report.host}.json`, "application/json")} className="border-0 bg-[#f6f3ee] px-4 text-xs font-black text-slate-600 ring-1 ring-slate-200 hover:translate-y-0 hover:border-0 hover:bg-white hover:text-slate-950">
                    <FileJson className="h-4 w-4" /> JSON
                  </Button>
                </div>
              </div>

              {previous ? (
                <p className="mt-4 rounded-xl bg-emerald-50/70 p-3.5 text-xs font-semibold leading-5 text-emerald-900 ring-1 ring-emerald-100">
                  Since your last scan of {report.host}: health {previous.health} → {report.scores.health} (
                  {report.scores.health - previous.health >= 0 ? "+" : ""}{report.scores.health - previous.health}), issues{" "}
                  {previous.issues} → {report.totals.issues}, measured image weight {formatBytes(previous.totalBytes)} →{" "}
                  {formatBytes(report.totals.totalBytes)}. Coverage can differ between scans — compare the page lists before celebrating.
                </p>
              ) : null}

              <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
                <ScoreRing large score={report.scores.health} label="PixVitals Score" sub="Average of the assessed scorecards" />
                <ScoreRing score={report.scores.delivery} label="Image Delivery" />
                <ScoreRing score={report.scores.seo} label="Image SEO" />
                <ScoreRing score={report.scores.a11y} label="Accessibility" />
                <ScoreRing score={report.scores.visual} label="Visual QA" sub={typeof report.scores.visual === "number" ? "Measured from rendered layout" : "Not assessed — needs a browser render"} />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  ["Pages scanned", `${report.coverage.pagesScanned} / ${report.coverage.pageLimit}`],
                  ["Unique images", report.coverage.uniqueImages],
                  ["Failed images", report.images.filter((image) => image.fetched && image.status >= 400).length],
                  ["Image weight", formatBytes(report.totals.totalBytes)],
                  ["Est. savings", formatBytes(report.totals.estSavings)],
                  ["Issues", `${report.totals.issues} + ${report.totals.review} review`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-[#f6f3ee] px-3.5 py-3 ring-1 ring-slate-100">
                    <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">{label}</p>
                    <p className="mt-1 font-highlight text-sm font-bold text-slate-950">{value}</p>
                  </div>
                ))}
              </div>

              {report.coverage.pagesFailed.length || report.coverage.imagesNotFetched ? (
                <div className="mt-4 rounded-xl bg-amber-50 p-3.5 text-xs font-semibold leading-5 text-amber-900 ring-1 ring-amber-100">
                  <p className="font-black">Coverage notes — this scan did not see everything:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {report.coverage.pagesFailed.map((failure) => (
                      <li key={failure.url}>Page failed: {failure.url} ({failure.reason})</li>
                    ))}
                    {report.coverage.imagesNotFetched ? (
                      <li>{report.coverage.imagesNotFetched} images were found but not fetched (guest cap {report.coverage.imagesFetched} measured).</li>
                    ) : null}
                  </ul>
                </div>
              ) : null}
            </section>

            {/* ── top fixes ────────────────────────────────────────── */}
            <section className="mt-3 rounded-[1.6rem] bg-slate-950 p-5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-lg leading-tight">Fix these first</h2>
                <div className="flex flex-wrap gap-2">
                  <Link href="/tools/image-optimizer" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-black text-white ring-1 ring-white/20 transition hover:bg-white/20">
                    <Sparkles className="h-3.5 w-3.5" /> Image Optimizer <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link href="/tools/image-converter/png-to-webp" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-black text-white ring-1 ring-white/20 transition hover:bg-white/20">
                    Convert to WebP <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link href="/tools/image-resizer" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-black text-white ring-1 ring-white/20 transition hover:bg-white/20">
                    Image Resizer <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
              <ol className="mt-4 space-y-2.5">
                {topFixes.map((fix, index) => (
                  <li key={fix.ruleId} className="flex gap-3 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white font-highlight text-xs font-bold text-slate-950">{index + 1}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-black">{fix.title} <span className="font-highlight text-[11px] font-bold text-white/50">{fix.ruleId} × {fix.count}</span></span>
                      <span className="mt-0.5 block text-xs font-medium leading-5 text-white/70">{fix.fix}{fix.est ? ` Largest single win ≈ ${formatBytes(fix.est)}.` : ""}</span>
                    </span>
                  </li>
                ))}
                {!topFixes.length ? (
                  <li className="rounded-2xl bg-white/[0.06] p-4 text-sm font-semibold text-white/80 ring-1 ring-white/10">
                    No scored issues found on the scanned pages. Human-review items (if any) are listed below — and checks we could not run are named under “Not assessed”.
                  </li>
                ) : null}
              </ol>
            </section>

            {/* ── issues ───────────────────────────────────────────── */}
            <section className="mt-3 rounded-[1.6rem] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/[0.04]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-lg leading-tight">Issues <span className="text-slate-400">({filteredIssues.length}{filteredIssues.length !== report.issues.length ? ` of ${report.issues.length}` : ""})</span></h2>
                <p className="text-[11px] font-semibold text-slate-400">FAIL = measured · WARN = heuristic · REVIEW = human call, never scored</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {["all", "critical", "high", "medium", "low"].map((severity) => (
                  <Chip key={severity} active={severityFilter === severity} onClick={() => setSeverityFilter(severity)}>
                    {severity === "all" ? "All severities" : severity}
                  </Chip>
                ))}
                <span className="mx-1 hidden w-px bg-slate-200 sm:block" aria-hidden="true" />
                {["all", "delivery", "seo", "a11y", "visual"].map((category) => (
                  <Chip key={category} active={categoryFilter === category} onClick={() => setCategoryFilter(category)}>
                    {category === "all" ? "All categories" : CATEGORY_LABELS[category]}
                  </Chip>
                ))}
              </div>

              <ul className="mt-4 space-y-2.5">
                {filteredIssues.map((issue) => (
                  <li key={issue.id} className="flex gap-3 rounded-2xl bg-[#fbfaf7] p-3 ring-1 ring-slate-100">
                    {issue.imageUrl ? <Thumb src={issue.imageUrl} /> : null}
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${SEVERITY_STYLES[issue.severity]}`}>{issue.severity}</span>
                        <span className="font-highlight text-[11px] font-bold text-slate-400">{issue.ruleId}</span>
                        <span className="text-sm font-black text-slate-950">{issue.title}</span>
                        <span className={`text-[10px] font-black uppercase tracking-wide ${LABEL_STYLES[issue.label]}`}>{issue.label}{issue.label === "REVIEW" ? " · not scored" : ""}</span>
                        {issue.estBytesSaved ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-700 ring-1 ring-emerald-200">save ≈{formatBytes(issue.estBytesSaved)}</span>
                        ) : null}
                      </p>
                      <p className="mt-1.5 text-xs font-medium leading-5 text-slate-600">{issue.evidence}</p>
                      <p className="mt-1 text-xs font-semibold leading-5 text-slate-800">Fix: {issue.fix}</p>
                      {issue.suggestion ? (
                        <p className="mt-1.5 flex flex-wrap items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          Draft alt (review before publishing): <code className="font-highlight font-bold text-slate-950">“{issue.suggestion}”</code>
                          <button type="button" onClick={() => copy(issue.suggestion, "Draft alt copied", `alt-${issue.id}`)} className="inline-flex items-center gap-1 font-black text-primary hover:underline">
                            {copied === `alt-${issue.id}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} Copy
                          </button>
                        </p>
                      ) : null}
                      <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 font-highlight text-[10px] font-bold text-slate-400">
                        {issue.imageUrl ? (
                          <a href={issue.imageUrl} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 truncate hover:text-primary">
                            image <ArrowUpRight className="h-3 w-3 shrink-0" />
                          </a>
                        ) : null}
                        {issue.pageUrl ? (
                          <a href={issue.pageUrl} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 truncate hover:text-primary">
                            on page <ArrowUpRight className="h-3 w-3 shrink-0" />
                          </a>
                        ) : null}
                      </p>
                    </div>
                  </li>
                ))}
                {!filteredIssues.length ? (
                  <li className="rounded-2xl bg-[#fbfaf7] p-5 text-center text-sm font-semibold text-slate-500 ring-1 ring-slate-100">
                    Nothing matches these filters.
                  </li>
                ) : null}
              </ul>

              <button
                type="button"
                onClick={() => setShowInventory((prev) => !prev)}
                aria-expanded={showInventory}
                className="mt-5 inline-flex items-center gap-2 text-xs font-black text-slate-700 hover:text-slate-950"
              >
                <Camera className="h-4 w-4" />
                Image inventory ({report.images.length})
                <ChevronDown className={`h-4 w-4 transition-transform ${showInventory ? "rotate-180" : ""}`} />
              </button>
              {showInventory ? (
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {report.images.map((image) => (
                    <div key={image.url} className="overflow-hidden rounded-2xl bg-[#fbfaf7] p-2 ring-1 ring-slate-100">
                      <Thumb src={image.url} className="h-24 w-full" />
                      <p className="mt-2 truncate px-1 text-[11px] font-black text-slate-950" title={image.filename}>{image.filename || "image"}</p>
                      <p className="px-1 pb-1 font-highlight text-[10px] font-bold leading-4 text-slate-500">
                        {image.fetched ? (image.status >= 400 ? `HTTP ${image.status}` : `${formatBytes(image.bytes)}${image.width ? ` · ${image.width}×${image.height}` : ""}${image.format ? ` · ${image.format}` : ""}`) : "not fetched (cap)"}
                        {image.renderedWidth ? <> · shown {image.renderedWidth}×{image.renderedHeight}px</> : null}
                        <br />alt: {image.altStates.join(", ") || "n/a"} · {image.pages.length} page{image.pages.length === 1 ? "" : "s"} · {image.issueCount} issue{image.issueCount === 1 ? "" : "s"}{image.source ? ` · via ${image.source}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-[11px] font-medium leading-5 text-slate-500 ring-1 ring-slate-100">
                <p className="flex items-start gap-1.5">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>
                    <strong className="font-black text-slate-700">Not assessed in this scan:</strong>{" "}
                    {report.coverage.notAssessed.join(" · ")}. Untested areas are never scored as passing.{" "}
                    {report.disclaimer}
                  </span>
                </p>
              </div>
            </section>
          </>
        ) : (
          /* ── how it works (pre-scan) ────────────────────────────── */
          <section className="mx-auto mt-16 w-full max-w-6xl md:mt-20">
            <div className="text-center">
              <p className="text-[11px] font-black uppercase tracking-[0.26em] text-primary">How it works</p>
              <h2 className="mt-3 font-heading text-3xl leading-tight text-slate-950 md:text-4xl">
                From URL to fix list in four steps
              </h2>
            </div>

            <ol className="relative mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <span aria-hidden="true" className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-primary/25 lg:block" />
              {[
                {
                  step: "01",
                  title: "Paste any website URL",
                  body: "WordPress, WooCommerce, Shopify, Wix, Squarespace, Webflow, Next.js or plain HTML — if it is public, PixVitals can audit it. No account, nothing installed.",
                },
                {
                  step: "02",
                  title: "We render it like a visitor",
                  body: "A real headless browser loads up to 3 pages, scrolls so lazy galleries fire, detects your platform, and measures the actual LCP image and rendered sizes.",
                },
                {
                  step: "03",
                  title: "20+ checks with evidence",
                  body: "Broken images, multi-megabyte files, missing alt text, wrong dimensions, weak caching, unsafe SVGs — every issue shows its proof and the bytes you could save.",
                },
                {
                  step: "04",
                  title: "Fix in order, then rescan",
                  body: "Work the “Fix these first” list with PixHolm's free image tools, export the report as CSV or JSON, then rescan to verify your score actually improved.",
                },
              ].map(({ step, title, body }) => (
                <li key={step} className="relative text-center lg:text-left">
                  <span className="relative z-10 mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-950 font-highlight text-base font-bold text-white shadow-[0_10px_24px_rgba(15,23,42,0.18)] lg:mx-0">
                    {step}
                  </span>
                  <h3 className="mt-4 font-heading text-lg leading-tight text-slate-950">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-14 grid gap-8 border-t border-slate-900/10 pt-10 md:grid-cols-3 md:gap-6">
              {[
                {
                  title: "Delivery & speed",
                  items: ["Broken & 404 images", "Oversized files and dimensions", "Lazy-loaded hero / LCP image", "Missing width & height (CLS)", "WebP / AVIF opportunities", "Weak cache headers"],
                },
                {
                  title: "Image SEO",
                  items: ["Missing alt attributes", "Placeholder alt text", "Meaningless filenames", "Dead og:image & JSON-LD images", "Duplicate image downloads"],
                },
                {
                  title: "Accessibility & visual QA",
                  items: ["Image links with no name", "Decorative images handled correctly", "Distorted aspect ratios", "Blurry upscaled images", "Script-carrying SVGs"],
                },
              ].map(({ title, items }) => (
                <div key={title}>
                  <h3 className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">{title}</h3>
                  <ul className="mt-3.5 space-y-2">
                    {items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm font-semibold text-slate-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="mx-auto mt-10 max-w-2xl text-center text-xs font-semibold leading-5 text-slate-400">
              Scores are PixVitals diagnostics — not Google scores, and no audit can promise rankings.
              Anything the scan could not observe is labelled “not assessed”, never silently passed.
            </p>
          </section>
        )}
      </section>
    </main>
  );
}
