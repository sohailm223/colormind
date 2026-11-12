"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileUp,
  Gauge,
  History,
  Info,
  Link2,
  MessageSquare,
  Minus,
  Navigation,
  PanelLeft,
  PencilLine,
  Plus,
  RotateCcw,
  Rows3,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { copyText as copyToClipboard } from "@/lib/clipboard";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";

const HISTORY_KEY = "pixholm-code-diff-history-v1";

const LANGUAGE_OPTIONS = [
  ["auto", "Auto detect"],
  ["javascript", "JavaScript"],
  ["jsx", "JSX"],
  ["typescript", "TypeScript"],
  ["tsx", "TSX"],
  ["html", "HTML"],
  ["css", "CSS"],
  ["scss", "SCSS"],
  ["json", "JSON"],
  ["php", "PHP"],
  ["python", "Python"],
  ["java", "Java"],
  ["c", "C"],
  ["cpp", "C++"],
  ["csharp", "C#"],
  ["go", "Go"],
  ["ruby", "Ruby"],
  ["vue", "Vue"],
  ["sql", "SQL"],
  ["markdown", "Markdown"],
  ["text", "Plain Text"],
];

const EXTENSION_LANGUAGE = {
  js: "javascript",
  jsx: "jsx",
  ts: "typescript",
  tsx: "tsx",
  html: "html",
  htm: "html",
  css: "css",
  scss: "scss",
  json: "json",
  php: "php",
  py: "python",
  java: "java",
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  cs: "csharp",
  go: "go",
  rb: "ruby",
  vue: "vue",
  sql: "sql",
  md: "markdown",
  markdown: "markdown",
};

const tokenize = (value = "") => value.replace(/\r\n/g, "\n").split("\n");

const detectLanguage = (fileName = "", code = "") => {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext && EXTENSION_LANGUAGE[ext]) return EXTENSION_LANGUAGE[ext];
  const sample = code.slice(0, 1000);
  if (/import\s+.*from|export\s+default|function\s+\w+\(/.test(sample)) return "javascript";
  if (/<[A-Za-z][\s\S]*>/.test(sample)) return "html";
  if (/^\s*[{[]/.test(sample)) return "json";
  if (/\bdef\s+\w+\(|\bimport\s+\w+/.test(sample)) return "python";
  if (/\$[A-Za-z_]|<\?php/.test(sample)) return "php";
  return "text";
};

const buildDiff = (originalCode, changedCode, options = {}) => {
  const original = tokenize(originalCode);
  const changed = tokenize(changedCode);
  const normalize = (line) => {
    let value = line;
    if (options.ignoreWhitespace) value = value.replace(/\s+/g, " ").trim();
    if (options.ignoreCase) value = value.toLowerCase();
    return value;
  };
  const m = original.length;
  const n = changed.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] = normalize(original[i]) === normalize(changed[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const raw = [];
  let i = 0;
  let j = 0;
  let originalLine = 1;
  let changedLine = 1;

  while (i < m && j < n) {
    if (normalize(original[i]) === normalize(changed[j])) {
      raw.push({ type: "same", original: original[i], changed: changed[j], originalLine, changedLine });
      i += 1;
      j += 1;
      originalLine += 1;
      changedLine += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      raw.push({ type: "removed", original: original[i], changed: "", originalLine, changedLine: null });
      i += 1;
      originalLine += 1;
    } else {
      raw.push({ type: "added", original: "", changed: changed[j], originalLine: null, changedLine });
      j += 1;
      changedLine += 1;
    }
  }

  while (i < m) {
    raw.push({ type: "removed", original: original[i], changed: "", originalLine, changedLine: null });
    i += 1;
    originalLine += 1;
  }

  while (j < n) {
    raw.push({ type: "added", original: "", changed: changed[j], originalLine: null, changedLine });
    j += 1;
    changedLine += 1;
  }

  const rows = [];
  for (let index = 0; index < raw.length; index += 1) {
    const current = raw[index];
    const next = raw[index + 1];
    if (current.type === "removed" && next?.type === "added") {
      rows.push({
        type: "modified",
        original: current.original,
        changed: next.changed,
        originalLine: current.originalLine,
        changedLine: next.changedLine,
      });
      index += 1;
    } else {
      rows.push(current);
    }
  }

  const stats = rows.reduce(
    (acc, row) => {
      if (row.type === "added") acc.added += 1;
      if (row.type === "removed") acc.removed += 1;
      if (row.type === "modified") acc.modified += 1;
      return acc;
    },
    { added: 0, removed: 0, modified: 0 },
  );

  const totalChanged = stats.added + stats.removed + stats.modified;
  const totalLines = Math.max(m, n, 1);

  return {
    rows,
    stats: {
      ...stats,
      totalChanged,
      originalLines: originalCode ? original.length : 0,
      changedLines: changedCode ? changed.length : 0,
      percentChanged: Math.round((totalChanged / totalLines) * 100),
    },
  };
};

const buttonBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f3ee]";
const selectBase =
  "h-11 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const getRowTone = (type) => {
  if (type === "added") {
    return {
      row: "border-l-4 border-emerald-600 bg-emerald-50/75 text-emerald-950",
      label: "text-emerald-800",
      strip: "bg-emerald-600",
    };
  }
  if (type === "removed") {
    return {
      row: "border-l-4 border-rose-600 bg-rose-50/75 text-rose-950",
      label: "text-rose-800",
      strip: "bg-rose-600",
    };
  }
  if (type === "modified") {
    return {
      row: "border-l-4 border-amber-500 bg-amber-50/80 text-amber-950",
      label: "text-amber-800",
      strip: "bg-amber-500",
    };
  }
  return {
    row: "border-l-4 border-transparent bg-white text-slate-700",
    label: "text-slate-600",
    strip: "bg-slate-300",
  };
};

function StatusBadge({ status, onDismiss }) {
  if (!status?.text) return null;
  const tone =
    status.tone === "error"
      ? "border-rose-200 bg-rose-50 text-rose-800"
      : status.tone === "saved"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-primary/20 bg-primary/10 text-primary";

  return (
    <div className={`inline-flex h-10 max-w-full items-center gap-2 rounded-full border px-3 text-xs font-semibold ${tone}`}>
      <CheckCircle2 className="h-4 w-4 shrink-0" />
      <span className="truncate">{status.text}</span>
      <button type="button" onClick={onDismiss} className="rounded-full p-1 hover:bg-black/5" aria-label="Dismiss status message">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function CodePanel({
  title,
  code,
  fileName,
  isSynced,
  onCodeChange,
  onFileNameChange,
  onFileSelect,
  onClear,
  onCopy,
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const lineNumbers = useMemo(() => tokenize(code || "").map((_, index) => index + 1), [code]);

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleFileInput = (event) => {
    const file = event.target.files?.[0];
    if (file) onFileSelect(file);
    event.target.value = "";
  };

  return (
    <section
      className={`group min-w-0 rounded-[1.35rem] border bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)] transition ${
        dragActive ? "border-primary ring-4 ring-primary/15" : "border-slate-200"
      }`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold uppercase tracking-[0.24em] text-primary">{title}</p>
          <div className="mt-2 flex min-w-0 items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${isSynced ? "bg-emerald-500" : "bg-amber-500"}`} aria-hidden="true" />
            <input
              value={fileName}
              onChange={(event) => onFileNameChange(event.target.value)}
              className="min-w-0 rounded-md bg-transparent px-1 text-sm font-semibold text-slate-950 outline-none transition focus:bg-[#f6f3ee] focus:ring-2 focus:ring-primary/20"
              aria-label={`${title} file name`}
              title={isSynced ? "File name is synced with the last comparison" : "File name has edits not yet compared"}
            />
            <span className="rounded-full bg-slate-100 px-2 py-1 text-[15px] font-semibold uppercase tracking-[0.12em] text-slate-700">
              {isSynced ? "synced" : "unsaved"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-700 transition hover:border-primary hover:text-primary"
            title="Upload file"
            aria-label={`Upload ${title.toLowerCase()} file`}
          >
            <Upload className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-700 transition hover:border-primary hover:text-primary"
            title="Copy code"
            aria-label={`Copy ${title.toLowerCase()} code`}
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-700 transition hover:border-rose-300 hover:text-rose-700"
            title="Clear code"
            aria-label={`Clear ${title.toLowerCase()} code`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <input ref={inputRef} type="file" className="hidden" onChange={handleFileInput} aria-label={`Choose ${title.toLowerCase()} file`} />
        </div>
      </div>

      <div className="relative m-4 grid h-[min(760px,calc(100vh-225px))] min-h-[520px] grid-cols-[52px_minmax(0,1fr)] overflow-hidden rounded-2xl border border-slate-300 bg-white text-sm shadow-inner max-md:h-[520px] max-md:min-h-[420px]">
        {dragActive && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-primary/90 text-white">
            <div className="text-center">
              <FileUp className="mx-auto h-10 w-10" />
              <p className="mt-3 text-sm font-semibold">Drop file into {title}</p>
            </div>
          </div>
        )}
        {!code && (
          <div className="pointer-events-none absolute inset-y-0 left-[52px] right-0 z-10 flex items-center justify-center px-6">
            <div className="max-w-xs text-center">
              <FileCode2 className="mx-auto h-12 w-12 text-slate-400" />
              <p className="mt-4 text-sm font-semibold text-slate-800">Paste code or drag a file here</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">Local files are read in your browser.</p>
            </div>
          </div>
        )}
        <div className="select-none overflow-hidden border-r border-slate-200 bg-slate-50 px-2 py-4 text-right font-mono text-xs leading-6 text-slate-500">
          {lineNumbers.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <textarea
          value={code}
          onChange={(event) => onCodeChange(event.target.value)}
          spellCheck={false}
          placeholder=""
          className="relative z-0 h-full resize-none bg-transparent p-4 font-mono text-xs leading-6 text-slate-950 outline-none selection:bg-primary/20"
          aria-label={`${title} editor`}
        />
      </div>
    </section>
  );
}

function DiffRow({ row, index, inline = false, rowRef, onCopyLine, onCommentLine, onJumpLine }) {
  const tone = getRowTone(row.type);
  const content = row.changed || row.original || " ";

  if (inline) {
    return (
      <div ref={rowRef} className={`group relative grid grid-cols-[96px_minmax(0,1fr)] gap-3 border-b border-slate-100 px-4 py-2 font-mono text-xs ${tone.row}`}>
        <span className={`font-semibold capitalize ${tone.label}`}>{row.type}</span>
        <span className="whitespace-pre-wrap break-words pr-24">{content}</span>
        <LineActions row={row} index={index} onCopyLine={onCopyLine} onCommentLine={onCommentLine} onJumpLine={onJumpLine} />
      </div>
    );
  }

  return (
    <div ref={rowRef} className={`group relative grid grid-cols-1 border-b border-slate-100 font-mono text-xs md:grid-cols-2 ${tone.row}`}>
      <div className="grid grid-cols-[52px_minmax(0,1fr)] border-r border-slate-100 px-3 py-2">
        <span className="font-semibold text-slate-500">{row.originalLine || ""}</span>
        <span className="whitespace-pre-wrap break-words pr-20">{row.original || " "}</span>
      </div>
      <div className="grid grid-cols-[52px_minmax(0,1fr)] px-3 py-2">
        <span className="font-semibold text-slate-500">{row.changedLine || ""}</span>
        <span className="whitespace-pre-wrap break-words pr-20">{row.changed || " "}</span>
      </div>
      <LineActions row={row} index={index} onCopyLine={onCopyLine} onCommentLine={onCommentLine} onJumpLine={onJumpLine} />
    </div>
  );
}

function LineActions({ row, index, onCopyLine, onCommentLine, onJumpLine }) {
  if (row.type === "same") return null;
  return (
    <div className="absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-full border border-slate-200 bg-white/95 p-1 shadow-sm group-hover:flex">
      <button type="button" onClick={() => onCopyLine(row)} className="rounded-full p-1.5 text-slate-700 hover:bg-primary/10 hover:text-primary" aria-label="Copy changed line" title="Copy line">
        <Copy className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={() => onCommentLine(row)} className="rounded-full p-1.5 text-slate-700 hover:bg-primary/10 hover:text-primary" aria-label="Prepare comment for this line" title="Comment line">
        <MessageSquare className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={() => onJumpLine(index)} className="rounded-full p-1.5 text-slate-700 hover:bg-primary/10 hover:text-primary" aria-label="Jump to this change" title="Jump to change">
        <Navigation className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function SummaryBar({ stats }) {
  const items = [
    ["Added", stats.added, Plus, "text-emerald-700"],
    ["Removed", stats.removed, Minus, "text-rose-700"],
    ["Modified", stats.modified, PencilLine, "text-amber-700"],
    ["Original", stats.originalLines, Rows3, "text-slate-700"],
    ["Changed Lines", stats.changedLines, PanelLeft, "text-slate-700"],
  ];

  return (
    <div className="rounded-[1.25rem] border border-slate-200 bg-[#fbfaf7] p-3">
      <div className="grid gap-3 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="rounded-2xl bg-primary px-5 py-4 text-white shadow-[0_18px_40px_rgba(108,126,88,0.26)]">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
            <Gauge className="h-4 w-4" />
            Changed
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-heading text-5xl leading-none">{stats.percentChanged}%</span>
            <span className="pb-1 text-sm font-semibold text-white/75">{stats.totalChanged} lines</span>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {items.map(([label, value, Icon, color]) => (
            <div key={label} className="rounded-2xl bg-white px-4 py-4">
              <div className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] ${color}`}>
                <Icon className="h-4 w-4" />
                {label}
              </div>
              <p className="mt-2 font-heading text-3xl leading-none text-slate-950">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CodeDiffChecker({ children }) {
  const [originalCode, setOriginalCode] = useState("");
  const [changedCode, setChangedCode] = useState("");
  const [originalFileName, setOriginalFileName] = useState("original.js");
  const [changedFileName, setChangedFileName] = useState("changed.js");
  const [language, setLanguage] = useState("auto");
  const [diff, setDiff] = useState(null);
  const [status, setStatus] = useState({ text: "Private local comparison", tone: "info" });
  const [history, setHistory] = useState([]);
  const [lastCompared, setLastCompared] = useState(null);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const rowRefs = useRef([]);

  const resolvedLanguage = language === "auto" ? detectLanguage(changedFileName || originalFileName, changedCode || originalCode) : language;
  const isOriginalSynced = lastCompared?.originalCode === originalCode && lastCompared?.originalFileName === originalFileName;
  const isChangedSynced = lastCompared?.changedCode === changedCode && lastCompared?.changedFileName === changedFileName;
  const changeIndexes = useMemo(() => diff?.rows.map((row, index) => (row.type === "same" ? null : index)).filter((index) => index !== null) || [], [diff]);
  const hasActiveContent = Boolean(originalCode.trim() || changedCode.trim() || diff);

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"));
    } catch {
      setHistory([]);
    }
  }, []);

  const showStatus = (text, tone = "info") => setStatus({ text, tone });

  const copyText = async (value, label) => {
    try {
      await copyToClipboard(value || "", `${label} copied`, {
        tool_slug: "code-diff-checker",
        copy_type: label.toLowerCase().replace(/\s+/g, "_"),
      });
      showStatus(`${label} copied.`, "saved");
    } catch {
      showStatus("Clipboard copy failed.", "error");
    }
  };

  const readFileObject = async (file, target) => {
    if (!file) return;
    try {
      const text = await file.text();
      if (target === "original") {
        setOriginalCode(text);
        setOriginalFileName(file.name);
      } else {
        setChangedCode(text);
        setChangedFileName(file.name);
      }
      showStatus(`Loaded ${file.name} as ${detectLanguage(file.name, text)}.`, "saved");
    } catch {
      showStatus("Could not read that file.", "error");
    }
  };

  const saveHistory = useCallback(
    (nextDiff) => {
      if (!originalCode.trim() || !changedCode.trim()) return;
      const fingerprint = `${originalCode}|${changedCode}|${originalFileName}|${changedFileName}`;
      const now = new Date().toISOString();
      const entry = {
        id: crypto.randomUUID(),
        originalCode,
        changedCode,
        originalFileName,
        changedFileName,
        language: resolvedLanguage,
        stats: nextDiff.stats,
        createdAt: now,
        updatedAt: now,
        fingerprint,
      };
      const existing = history.find((item) => item.fingerprint === fingerprint);
      const next = existing
        ? [{ ...existing, ...entry, id: existing.id, createdAt: existing.createdAt, updatedAt: now }, ...history.filter((item) => item.id !== existing.id)]
        : [entry, ...history];
      const limited = next.slice(0, 2);
      try {
        setHistory(limited);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(limited));
        rememberToolHistory("code-diff-checker", {
          label: `${originalFileName} -> ${changedFileName}`,
          changedLines: nextDiff.stats.changedLines,
          percentChanged: nextDiff.stats.percentChanged,
          language: resolvedLanguage,
        });
        trackEvent("code_diff_compared", {
          tool_slug: "code-diff-checker",
          changed_lines: nextDiff.stats.changedLines,
          percent_changed: nextDiff.stats.percentChanged,
          language: resolvedLanguage,
        });
        showStatus("Comparison saved locally.", "saved");
      } catch {
        showStatus("Comparison worked, but local save failed.", "error");
      }
    },
    [changedCode, changedFileName, history, originalCode, originalFileName, resolvedLanguage],
  );

  const compare = useCallback(() => {
    if (!originalCode.trim() && !changedCode.trim()) {
      showStatus("Add code to both panels before comparing.", "error");
      return;
    }
    if (!originalCode.trim() || !changedCode.trim()) {
      showStatus("Both original and changed code are required.", "error");
      return;
    }
    const nextDiff = buildDiff(originalCode, changedCode, { ignoreWhitespace, ignoreCase });
    setDiff(nextDiff);
    setLastCompared({ originalCode, changedCode, originalFileName, changedFileName });
    saveHistory(nextDiff);
  }, [changedCode, changedFileName, ignoreCase, ignoreWhitespace, originalCode, originalFileName, saveHistory]);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        compare();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [compare]);

  const swap = () => {
    setOriginalCode(changedCode);
    setChangedCode(originalCode);
    setOriginalFileName(changedFileName);
    setChangedFileName(originalFileName);
    setLastCompared(null);
    showStatus("Panels swapped. Run compare again.", "info");
  };

  const clearAll = () => {
    setOriginalCode("");
    setChangedCode("");
    setOriginalFileName("original.js");
    setChangedFileName("changed.js");
    setDiff(null);
    setLastCompared(null);
    showStatus("Panels cleared.", "info");
  };

  const openHistory = (item) => {
    setOriginalCode(item.originalCode);
    setChangedCode(item.changedCode);
    setOriginalFileName(item.originalFileName);
    setChangedFileName(item.changedFileName);
    setLanguage(item.language || "auto");
    const restored = buildDiff(item.originalCode, item.changedCode, { ignoreWhitespace, ignoreCase });
    setDiff(restored);
    setLastCompared({
      originalCode: item.originalCode,
      changedCode: item.changedCode,
      originalFileName: item.originalFileName,
      changedFileName: item.changedFileName,
    });
    showStatus("Comparison restored.", "saved");
  };

  const deleteHistory = (id) => {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    showStatus("Saved comparison deleted.", "info");
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
    showStatus("Comparison history cleared.", "info");
  };

  const jumpToRow = (index) => {
    rowRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const exportPatch = () => {
    if (!diff) return;
    const lines = [`--- ${originalFileName}`, `+++ ${changedFileName}`];
    diff.rows.forEach((row) => {
      if (row.type === "same") lines.push(` ${row.original}`);
      if (row.type === "removed") lines.push(`-${row.original}`);
      if (row.type === "added") lines.push(`+${row.changed}`);
      if (row.type === "modified") lines.push(`-${row.original}`, `+${row.changed}`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/x-diff" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${changedFileName.replace(/\.[^.]+$/, "") || "changes"}.patch`;
    anchor.click();
    URL.revokeObjectURL(url);
    showStatus("Patch exported.", "saved");
  };

  const copySnapshot = () => copyText(JSON.stringify({ version: 1, originalCode, changedCode, originalFileName, changedFileName, language: resolvedLanguage, options: { ignoreWhitespace, ignoreCase } }), "Comparison snapshot");

  return (
    <main className="relative min-h-screen bg-[#f6f3ee] text-slate-950">
      <h1 className="sr-only">Compare code changes, line by line</h1>
      <section className="w-full px-0 pb-4">
        <div className="sticky top-14 z-30 border-b border-slate-200 bg-white/95 px-3 py-3 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur md:top-0 md:px-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="mr-1 hidden h-11 items-center gap-2 rounded-full bg-slate-950 px-4 text-xs font-semibold uppercase tracking-[0.16em] text-white xl:inline-flex">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Diff Desk
            </div>
            <select value={language} onChange={(event) => setLanguage(event.target.value)} className={selectBase} aria-label="Select code language">
              {LANGUAGE_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button type="button" onClick={compare} className={`${buttonBase} bg-primary px-5 text-white shadow-[0_16px_30px_rgba(108,126,88,0.28)] hover:-translate-y-0.5`} title="Compare code (Cmd or Ctrl + Enter)">
              <Code2 className="h-4 w-4" />
              Compare Code
            </button>
            <button type="button" onClick={swap} className={`${buttonBase} border border-primary/30 bg-primary/10 text-primary hover:bg-primary/15`} title="Swap both code panels">
              <ArrowLeftRight className="h-4 w-4" />
              Swap
            </button>
            <button type="button" onClick={clearAll} className={`${buttonBase} border border-slate-300 bg-white text-slate-800 hover:border-rose-300 hover:text-rose-700`} title="Clear both panels">
              <RotateCcw className="h-4 w-4" />
              Clear All
            </button>
            <div className="ml-auto flex min-w-0 flex-wrap items-center gap-2">
              <StatusBadge status={status} onDismiss={() => setStatus(null)} />
              <span className="inline-flex h-10 items-center gap-2 rounded-full bg-primary/10 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                <ShieldCheck className="h-4 w-4" />
                {resolvedLanguage}
              </span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="rounded-full bg-[#fbfaf7] px-3 py-2 text-xs font-semibold text-slate-600">
              Split-screen diff output
            </span>
            <span className="text-xs font-semibold text-slate-600">Shortcut: Cmd/Ctrl + Enter to compare.</span>
            {[['Ignore whitespace', ignoreWhitespace, setIgnoreWhitespace], ['Ignore case', ignoreCase, setIgnoreCase]].map(([label, active, setter]) => <button key={label} type="button" aria-pressed={active} onClick={() => setter(!active)} className={`rounded-full px-3 py-2 text-xs font-semibold transition ${active ? "bg-primary text-white" : "bg-slate-100 text-slate-600 hover:text-slate-950"}`}>{label}</button>)}
          </div>
        </div>

        <div className="grid gap-4 px-3 pt-4 md:px-5 xl:grid-cols-2">
          <CodePanel
            title="Original Code"
            code={originalCode}
            fileName={originalFileName}
            isSynced={isOriginalSynced}
            onCodeChange={setOriginalCode}
            onFileNameChange={setOriginalFileName}
            onFileSelect={(file) => readFileObject(file, "original")}
            onClear={() => {
              setOriginalCode("");
              setLastCompared(null);
            }}
            onCopy={() => copyText(originalCode, "Original code")}
          />
          <CodePanel
            title="Changed Code"
            code={changedCode}
            fileName={changedFileName}
            isSynced={isChangedSynced}
            onCodeChange={setChangedCode}
            onFileNameChange={setChangedFileName}
            onFileSelect={(file) => readFileObject(file, "changed")}
            onClear={() => {
              setChangedCode("");
              setLastCompared(null);
            }}
            onCopy={() => copyText(changedCode, "Changed code")}
          />
        </div>

        <div className="mx-auto max-w-7xl px-3 md:px-5">
        {diff && (
          <section className="mt-6 rounded-[1.35rem] border border-slate-200 bg-white p-4 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
            <SummaryBar stats={diff.stats} />

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white">
                <Code2 className="h-4 w-4" />
                Split Compare
              </span>
              <button type="button" onClick={exportPatch} className="inline-flex h-10 items-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-200"><Download className="h-4 w-4" />Export patch</button>
              <button type="button" onClick={copySnapshot} className="inline-flex h-10 items-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-200"><Link2 className="h-4 w-4" />Copy snapshot</button>
            </div>

            <div className="relative mt-5">
              <div className="max-h-[640px] overflow-auto rounded-2xl border border-slate-200 pr-5">
                {diff.rows.map((row, index) => (
                  <DiffRow
                    key={`${row.type}-${index}`}
                    row={row}
                    index={index}
                    rowRef={(node) => {
                      rowRefs.current[index] = node;
                    }}
                    onCopyLine={(line) => copyText(line.changed || line.original, "Line")}
                    onCommentLine={(line) => showStatus(`Comment prepared for ${line.type} line.`, "info")}
                    onJumpLine={jumpToRow}
                  />
                ))}
              </div>
              {changeIndexes.length > 0 && (
                <div className="absolute bottom-3 right-2 top-3 flex w-3 flex-col overflow-hidden rounded-full bg-slate-200" aria-label="Change navigation strip">
                  {changeIndexes.map((index) => {
                    const row = diff.rows[index];
                    const tone = getRowTone(row.type);
                    const top = `${Math.max(0, Math.min(96, (index / Math.max(diff.rows.length - 1, 1)) * 96))}%`;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => jumpToRow(index)}
                        className={`absolute left-0 h-2.5 w-3 rounded-full ${tone.strip}`}
                        style={{ top }}
                        aria-label={`Jump to ${row.type} change at row ${index + 1}`}
                        title={`Jump to ${row.type} change`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        <section className={`mt-6 grid gap-5 ${hasActiveContent ? "" : "lg:grid-cols-[0.7fr_0.3fr]"}`}>
          {!hasActiveContent ? (
            <div className="rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <Info className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-3xl">Privacy-first by default.</h2>
              </div>
              <p className="mt-3 text-sm font-medium leading-7 text-slate-700">
                File reading, code comparison, and the last two saved comparisons use browser-local storage. Your code stays in this browser unless you explicitly export or share it.
              </p>
            </div>
          ) : null}

          <div className="rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-primary">
                <History className="h-4 w-4" />
                Recent
              </h2>
              {history.length > 0 && (
                <button type="button" onClick={clearHistory} className="text-xs font-semibold text-slate-700 hover:text-primary">
                  Clear
                </button>
              )}
            </div>
            <div className="mt-4 space-y-3">
              {history.length === 0 ? (
                <p className="text-sm font-medium leading-6 text-slate-600">Your last 2 comparisons will appear here.</p>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="rounded-2xl bg-[#fbfaf7] p-3">
                    <button type="button" onClick={() => openHistory(item)} className="block w-full text-left">
                      <span className="block text-sm font-semibold text-slate-950">
                        {item.originalFileName} {"->"} {item.changedFileName}
                      </span>
                      <span className="mt-1 block text-xs font-semibold text-slate-600">
                        {new Date(item.updatedAt).toLocaleString()} / {item.stats.totalChanged} changes
                      </span>
                    </button>
                    <button type="button" onClick={() => deleteHistory(item.id)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-primary" aria-label={`Delete comparison ${item.originalFileName} to ${item.changedFileName}`}>
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
        </div>
      </section>
      {!hasActiveContent ? children : null}
    </main>
  );
}
