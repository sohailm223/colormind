"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  Check,
  ChevronDown,
  ClipboardCheck,
  Copy,
  Download,
  FileCode2,
  Filter,
  Gauge,
  Layers,
  PackageX,
  Search,
  ShieldAlert,
  Skull,
  Sparkles,
  Terminal,
  Trash2,
} from "lucide-react";

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

const SEVERITY_STYLE = {
  critical: {
    chip: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40",
    dot: "bg-rose-400",
    bar: "bg-rose-400",
    label: "Critical",
  },
  high: {
    chip: "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/40",
    dot: "bg-orange-400",
    bar: "bg-orange-400",
    label: "High",
  },
  medium: {
    chip: "bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/40",
    dot: "bg-amber-300",
    bar: "bg-amber-300",
    label: "Medium",
  },
  low: {
    chip: "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40",
    dot: "bg-sky-400",
    bar: "bg-sky-400",
    label: "Low",
  },
};

const EFFORT_STYLE = {
  S: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
  M: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30",
  L: "bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-500/30",
};

const TABS = [
  { id: "overview", label: "Overview", icon: Gauge },
  { id: "findings", label: "Findings", icon: ShieldAlert },
  { id: "routes", label: "API routes", icon: Layers },
  { id: "deps", label: "Dependencies", icon: Boxes },
  { id: "dead", label: "Dead code", icon: Skull },
  { id: "roadmap", label: "Roadmap", icon: Activity },
];

const nf = new Intl.NumberFormat("en-US");

const fmt = (n) => nf.format(n ?? 0);
const mb = (kb) => `${(kb / 1024).toFixed(kb / 1024 >= 10 ? 0 : 1)} MB`;

/*
 * Shared helper: it falls back to a selection-based copy where the async
 * Clipboard API is unavailable, and reports the outcome through the site's
 * single toast surface.
 */
import { copyText as copyToClipboard } from "@/lib/clipboard";

async function copyText(text) {
  return copyToClipboard(text, "Copied to clipboard", {
    tool_slug: "repo-analysis",
  });
}

function Chip({ className = "", children }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${className}`}>
      {children}
    </span>
  );
}

function Panel({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)] ${className}`}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {Icon ? (
            <span className="mt-0.5 rounded-lg bg-white/5 p-2 text-slate-300">
              <Icon size={16} />
            </span>
          ) : null}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-200">{title}</h2>
            {subtitle ? <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-400">{subtitle}</p> : null}
          </div>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function StatCard({ label, value, hint, tone = "slate", icon: Icon }) {
  const tones = {
    slate: "text-slate-100",
    rose: "text-rose-300",
    amber: "text-amber-200",
    emerald: "text-emerald-300",
    sky: "text-sky-300",
  };
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-transparent p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
        {Icon ? <Icon size={14} className="text-slate-500" /> : null}
      </div>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${tones[tone]}`}>{value}</p>
      {hint ? <p className="mt-1 text-[11px] leading-4 text-slate-500">{hint}</p> : null}
    </div>
  );
}

function HealthRing({ score }) {
  const tone = score >= 70 ? "#34d399" : score >= 45 ? "#fbbf24" : "#fb7185";
  const circumference = 2 * Math.PI * 42;
  const dash = (Math.min(100, Math.max(0, score)) / 100) * circumference;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={tone}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-white">{score}</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400">health</span>
      </div>
    </div>
  );
}

function BarList({ items, max, renderLabel, renderValue, tone = "bg-indigo-400" }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.label} className="grid grid-cols-[1fr_auto] items-center gap-3">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
              <span className="truncate font-mono text-[11px]">{renderLabel(item)}</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
              <div
                className={`h-full rounded-full ${item.tone || tone}`}
                style={{ width: `${max ? Math.max(2, (item.value / max) * 100) : 0}%` }}
              />
            </div>
          </div>
          <span className="text-[11px] tabular-nums text-slate-400">{renderValue(item)}</span>
        </li>
      ))}
    </ul>
  );
}

function OverviewTab({ report }) {
  const { totals, severityCounts, areaStats, hygiene, findings, verification, largestFiles, healthScore } = report;
  const maxArea = Math.max(...areaStats.map((a) => a.lines));
  const maxSev = Math.max(...Object.values(severityCounts), 1);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Source files" value={fmt(totals.files)} hint={`${fmt(totals.lines)} lines of JS/JSX`} icon={FileCode2} />
        <StatCard
          label="Dead code"
          value={`${fmt(totals.unreachableFiles)} files`}
          hint={`${fmt(totals.unreachableLines)} lines never imported`}
          tone="rose"
          icon={Skull}
        />
        <StatCard
          label="Unused dependencies"
          value={fmt(totals.unusedDeps)}
          hint={`${mb(totals.unusedDepWeightKb)} of node_modules`}
          tone="amber"
          icon={PackageX}
        />
        <StatCard
          label="Duplicated helpers"
          value={fmt(totals.duplicatedHelperCopies)}
          hint="copies of 11 shared API helpers"
          tone="sky"
          icon={Layers}
        />
        <StatCard label="Pages" value={fmt(totals.pages)} hint={`${fmt(totals.pagesWithCanonical)} declare their own canonical`} icon={Sparkles} />
        <StatCard label="API routes" value={fmt(totals.apiRoutes)} hint="route.js handlers under app/api" icon={Activity} />
        <StatCard
          label="Client components"
          value={fmt(totals.clientComponents)}
          hint={`of ${fmt(totals.files)} source files opt into "use client"`}
          icon={Terminal}
        />
        <StatCard
          label="Error boundaries"
          value={fmt(totals.boundaries)}
          hint="no error / loading / not-found files"
          tone="rose"
          icon={AlertTriangle}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <Panel
          title="Findings by severity"
          subtitle={`${findings.length} findings scored from ${fmt(totals.lines)} lines of source. Each one carries checks that the analyzer re-runs on every generation: ${report.findingsSummary?.open ?? findings.length} are still open, ${report.findingsSummary?.resolved ?? 0} are resolved by the code as it stands. Health = 100 − Σ weights of the open findings (critical 12, high 7, medium 3, low 1) = ${healthScore}.`}
          icon={ShieldAlert}
        >
          <div className="mb-4 flex h-2.5 w-full overflow-hidden rounded-full bg-white/5">
            {["critical", "high", "medium", "low"].map((sev) => (
              <div
                key={sev}
                className={SEVERITY_STYLE[sev].bar}
                style={{ width: `${((severityCounts[sev] || 0) / findings.length) * 100}%` }}
                title={`${severityCounts[sev] || 0} ${sev}`}
              />
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {["critical", "high", "medium", "low"].map((sev) => (
              <li key={sev} className="rounded-xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${SEVERITY_STYLE[sev].dot}`} />
                  <span className="text-[11px] uppercase tracking-[0.14em] text-slate-400">{SEVERITY_STYLE[sev].label}</span>
                </div>
                <p className="mt-1 text-2xl font-semibold text-white">{severityCounts[sev] || 0}</p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className={`h-full rounded-full ${SEVERITY_STYLE[sev].bar}`}
                    style={{ width: `${((severityCounts[sev] || 0) / maxSev) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="What was actually run" subtitle="Evidence from this session, not assumptions." icon={ClipboardCheck}>
          <ul className="space-y-3">
            {verification.map((v) => {
              const tone =
                v.status === "pass"
                  ? "text-emerald-300 bg-emerald-500/10 ring-emerald-500/30"
                  : v.status === "fail"
                    ? "text-rose-300 bg-rose-500/10 ring-rose-500/30"
                    : v.status === "blocked"
                      ? "text-orange-300 bg-orange-500/10 ring-orange-500/30"
                      : "text-slate-300 bg-white/5 ring-white/15";
              return (
                <li key={v.label} className="rounded-xl border border-white/10 bg-black/20 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-100">{v.label}</span>
                    <Chip className={tone}>{v.status}</Chip>
                  </div>
                  <code className="mt-1 block font-mono text-[11px] text-slate-400">$ {v.command}</code>
                  <p className="mt-1 text-xs leading-5 text-slate-400">{v.detail}</p>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Code by area" subtitle="Lines of JS/JSX per top-level folder, with the client-component count." icon={Layers}>
          <BarList
            items={areaStats.map((a) => ({
              label: `${a.area} — ${fmt(a.lines)} lines`,
              value: a.lines,
              tone: "bg-indigo-400",
            }))}
            max={maxArea}
            renderLabel={(i) => i.label}
            renderValue={(i) => fmt(i.value)}
          />
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-400 sm:grid-cols-3">
            {areaStats.map((a) => (
              <div key={a.area} className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <p className="font-mono text-[11px] text-slate-300">{a.area}</p>
                <p className="mt-1">{fmt(a.files)} files · {a.client} client</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Hygiene signals" subtitle="Cheap greps that predict maintenance cost." icon={Sparkles}>
          <ul className="grid grid-cols-2 gap-2 text-xs">
            {[
              ["Client components", `${hygiene.useClientFiles}/${hygiene.totalFiles}`],
              ["eslint-disable comments", fmt(hygiene.eslintDisableComments)],
              ["Raw <img> tags", fmt(hygiene.rawImgTags)],
              ["next/image imports", fmt(hygiene.nextImageImports)],
              ["dangerouslySetInnerHTML", fmt(hygiene.dangerousHtml)],
              ["console.log calls", fmt(hygiene.consoleLogs)],
              ["eval / new Function", fmt(hygiene.evalUsage)],
              ["Largest file", `${fmt(largestFiles[0]?.lines)} lines`],
            ].map(([label, value]) => (
              <li key={label} className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <p className="text-[11px] uppercase tracking-[0.12em] text-slate-500">{label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-200">{value}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-slate-500">Biggest files</p>
            <ul className="space-y-1">
              {largestFiles.slice(0, 6).map((f) => (
                <li key={f.path} className="flex items-center justify-between gap-3 font-mono text-[11px] text-slate-400">
                  <span className="truncate">{f.path}</span>
                  <span className="tabular-nums text-slate-300">{fmt(f.lines)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function FindingCard({ finding, reviewed, onToggleReviewed, open, onToggleOpen, highlighted }) {
  const [copied, setCopied] = useState(false);
  const sev = SEVERITY_STYLE[finding.severity] || SEVERITY_STYLE.low;
  /* The analyzer re-runs each finding's checks on every generation, so this is
     the tree's verdict rather than a note someone wrote. */
  const resolved = finding.status === "resolved";
  const checks = finding.checks || [];

  const onCopy = async (event) => {
    event.stopPropagation();
    const ok = await copyText(
      `${finding.title} [${finding.status}]\n\n${finding.impact}\n\nEvidence:\n- ${finding.evidence.join("\n- ")}\n\nFix: ${finding.fix}`,
    );
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <article
      id={finding.id}
      className={`scroll-mt-24 overflow-hidden rounded-2xl border bg-white/[0.03] transition-colors ${
        reviewed ? "border-emerald-500/30" : highlighted ? "border-indigo-400/60" : resolved ? "border-white/5" : "border-white/10 hover:border-white/20"
      }`}
    >
      <div className="flex items-start gap-3 p-4">
        <button
          type="button"
          onClick={() => onToggleReviewed(finding.id)}
          aria-label={reviewed ? "Mark as not reviewed" : "Mark as reviewed"}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
            reviewed ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300" : "border-white/20 text-transparent hover:border-white/40"
          }`}
        >
          <Check size={13} />
        </button>

        <div className="min-w-0 flex-1">
          <button type="button" onClick={onToggleOpen} className="w-full text-left">
            <div className="flex flex-wrap items-center gap-2">
              <Chip
                className={
                  resolved
                    ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                    : "bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/30"
                }
              >
                {resolved ? "resolved" : "open"}
              </Chip>
              <Chip className={sev.chip}>{sev.label}</Chip>
              <Chip className="bg-white/5 text-slate-300 ring-1 ring-white/10">{finding.category}</Chip>
              <Chip className={EFFORT_STYLE[finding.effort] || EFFORT_STYLE.M}>effort {finding.effort}</Chip>
              <span className="text-[11px] uppercase tracking-[0.14em] text-slate-500">{finding.area}</span>
            </div>
            <h3 className={`mt-2 text-base font-semibold leading-6 ${reviewed ? "text-slate-400 line-through" : "text-slate-100"}`}>
              {finding.title}
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-400">{finding.impact}</p>
          </button>

          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleOpen}
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 transition hover:text-slate-200"
            >
              {open ? "Hide details" : "Evidence & fix"}
              <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 transition hover:text-slate-200"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="border-t border-white/10 bg-black/30 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Evidence</p>
          <ul className="mt-2 space-y-1.5">
            {finding.evidence.map((line) => (
              <li key={line} className="flex gap-2 font-mono text-[11px] leading-5 text-slate-300">
                <span className="text-slate-600">›</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
          {checks.length ? (
            <>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Checks run against this tree
              </p>
              <ul className="mt-2 space-y-1.5">
                {checks.map((check) => (
                  <li key={`${check.file || check.pattern || check.metric}-${check.note}`} className="flex items-start gap-2 text-[11px] leading-5">
                    <span className={check.pass ? "text-emerald-400" : "text-rose-400"}>{check.pass ? "PASS" : "FAIL"}</span>
                    <span className="text-slate-300">
                      {check.note}
                      <span className="ml-2 font-mono text-slate-500">{check.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300">Recommended fix</p>
            <p className="mt-1 text-xs leading-5 text-emerald-100/90">{finding.fix}</p>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function FindingsTab({ findings, focusId }) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState({});
  const [severity, setSeverity] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("severity");
  const [hideReviewed, setHideReviewed] = useState(false);
  const [reviewed, setReviewed] = useState({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("colormind:analysis:reviewed");
      if (raw) setReviewed(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!focusId) return;
    setExpanded((prev) => ({ ...prev, [focusId]: true }));
    const node = document.getElementById(focusId);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusId]);

  const toggleReviewed = (id) => {
    setReviewed((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem("colormind:analysis:reviewed", JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const categories = useMemo(() => ["all", ...new Set(findings.map((f) => f.category))], [findings]);
  const counts = useMemo(
    () =>
      findings.reduce((acc, f) => ({ ...acc, [f.severity]: (acc[f.severity] || 0) + 1 }), {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
      }),
    [findings],
  );
  const reviewedCount = findings.filter((f) => reviewed[f.id]).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = findings.filter((f) => {
      if (severity !== "all" && f.severity !== severity) return false;
      if (category !== "all" && f.category !== category) return false;
      if (hideReviewed && reviewed[f.id]) return false;
      if (!q) return true;
      return [f.title, f.impact, f.fix, f.area, f.category, ...f.evidence].join(" ").toLowerCase().includes(q);
    });
    const sorted = [...filtered];
    if (sort === "severity") sorted.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.title.localeCompare(b.title));
    if (sort === "effort") sorted.sort((a, b) => ["S", "M", "L"].indexOf(a.effort) - ["S", "M", "L"].indexOf(b.effort));
    if (sort === "category") sorted.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
    if (sort === "area") sorted.sort((a, b) => a.area.localeCompare(b.area));
    return sorted;
  }, [findings, query, severity, category, sort, hideReviewed, reviewed]);

  return (
    <div className="space-y-4">
      <Panel
        title="Findings explorer"
        subtitle="Filter, sort and tick items off as you fix them. Review state is stored in this browser only."
        icon={Filter}
        action={
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(reviewedCount / findings.length) * 100}%` }} />
              </div>
              <span className="text-[11px] tabular-nums text-slate-400">
                {reviewedCount}/{findings.length} reviewed
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHideReviewed((v) => !v)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                hideReviewed ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40" : "bg-white/5 text-slate-300 ring-1 ring-white/10"
              }`}
            >
              Hide reviewed
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles, evidence, fixes…"
                className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400/60"
              />
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-400/60"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "all" ? "All categories" : c}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-400/60"
            >
              <option value="severity">Sort: severity</option>
              <option value="effort">Sort: effort</option>
              <option value="category">Sort: category</option>
              <option value="area">Sort: area</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {["all", "critical", "high", "medium", "low"].map((sev) => {
              const active = severity === sev;
              const style = sev === "all" ? null : SEVERITY_STYLE[sev];
              return (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverity(sev)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                    active ? "bg-white text-slate-900" : style ? style.chip : "bg-white/5 text-slate-300 ring-1 ring-white/10"
                  }`}
                >
                  {sev === "all" ? `All ${findings.length}` : `${style.label} ${counts[sev] || 0}`}
                </button>
              );
            })}
          </div>
        </div>
      </Panel>

      <div className="space-y-3">
        {visible.map((finding) => (
          <FindingCard
            key={finding.id}
            finding={finding}
            reviewed={Boolean(reviewed[finding.id])}
            onToggleReviewed={toggleReviewed}
            open={Boolean(expanded[finding.id])}
            highlighted={focusId === finding.id}
            onToggleOpen={() => setExpanded((prev) => ({ ...prev, [finding.id]: !prev[finding.id] }))}
          />
        ))}
        {!visible.length ? (
          <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-slate-400">
            No findings match those filters.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function RoutesTab({ routes, totals }) {
  const [query, setQuery] = useState("");
  const [onlyUnthrottled, setOnlyUnthrottled] = useState(false);
  const [onlyUnguarded, setOnlyUnguarded] = useState(false);

  const flag = (on, label, tone = "emerald") => {
    const tones = {
      emerald: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
      rose: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30",
      slate: "bg-white/5 text-slate-400 ring-1 ring-white/10",
      indigo: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30",
    };
    return on ? <Chip className={tones[tone]}>{label}</Chip> : null;
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return routes.filter((r) => {
      if (q && !r.route.toLowerCase().includes(q)) return false;
      if (onlyUnthrottled && !r.rateLimit) return false;
      if (onlyUnguarded && r.authGuard) return false;
      return true;
    });
  }, [routes, query, onlyUnthrottled, onlyUnguarded]);

  const guarded = routes.filter((r) => r.authGuard).length;
  const withSizeGuard = routes.filter((r) => r.sizeGuard).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Route handlers" value={fmt(routes.length)} hint="app/api/**/route.js" icon={Layers} />
        <StatCard label="Authenticated" value={fmt(guarded)} hint="requireVaultUser / auth()" tone="emerald" icon={ShieldAlert} />
        <StatCard
          label="Rate limited"
          value={fmt(totals.rateLimitedRoutes ?? routes.length)}
          hint="every /api route sits behind the limiter in middleware.js"
          tone="emerald"
          icon={AlertTriangle}
        />
        <StatCard label="Size-guarded" value={fmt(withSizeGuard)} hint="byte caps on inbound payloads" tone="amber" icon={Gauge} />
      </div>

      <Panel
        title="API route inventory"
        subtitle="Flags are derived by reading each handler: auth, validation, rate limiting, filesystem and sharp usage. Rate limiting itself lives in middleware.js and covers every route here."
        icon={Layers}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyUnthrottled((v) => !v)}
              title="Every /api route is covered by middleware.js; this shows only the routes that add a limit of their own"
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                onlyUnthrottled ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40" : "bg-white/5 text-slate-300 ring-1 ring-white/10"
              }`}
            >
              Own limiter
            </button>
            <button
              type="button"
              onClick={() => setOnlyUnguarded((v) => !v)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                onlyUnguarded ? "bg-amber-400/20 text-amber-100 ring-1 ring-amber-400/40" : "bg-white/5 text-slate-300 ring-1 ring-white/10"
              }`}
            >
              No auth
            </button>
            <label className="relative">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter routes…"
                className="w-48 rounded-full border border-white/10 bg-black/30 py-1.5 pl-8 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-400/60"
              />
            </label>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 text-[11px] uppercase tracking-[0.14em] text-slate-500">
                <th className="py-2 pr-4 font-semibold">Route</th>
                <th className="py-2 pr-4 font-semibold">Methods</th>
                <th className="py-2 pr-4 font-semibold">Lines</th>
                <th className="py-2 font-semibold">Flags</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.route} className="border-b border-white/5 align-top transition hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-4 font-mono text-[11px] text-slate-200">{r.route}</td>
                  <td className="py-2.5 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {r.methods.map((m) => (
                        <span key={m} className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {m}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 pr-4 text-[11px] tabular-nums text-slate-400">{fmt(r.lines)}</td>
                  <td className="py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {flag(r.authGuard, "auth")}
                      {flag(r.zodLikeValidation, "validated", "indigo")}
                      {flag(r.sizeGuard, "size-cap", "indigo")}
                      {flag(r.forceDynamic, "dynamic", "slate")}
                      {flag(r.filesystem, "fs", "slate")}
                      {flag(r.sharp, "sharp", "slate")}
                      {flag(r.formData, "multipart", "slate")}
                      {!r.rateLimit ? <Chip className="bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30">no rate limit</Chip> : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function DepsTab({ unusedDeps, dependencies }) {
  const [showAll, setShowAll] = useState(false);
  const totalKb = unusedDeps.reduce((a, d) => a + d.weightKb, 0);
  const maxKb = Math.max(...unusedDeps.map((d) => d.weightKb), 1);
  const implicit = dependencies.filter((d) => d.implicit);
  const list = showAll ? unusedDeps : unusedDeps.slice(0, 8);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Unused packages" value={fmt(unusedDeps.length)} hint="declared but never imported" tone="amber" icon={PackageX} />
        <StatCard label="Install weight" value={mb(totalKb)} hint="on-disk size of those packages" tone="rose" icon={Boxes} />
        <StatCard
          label="Advisories"
          value="59"
          hint="4 critical · 30 high · 22 moderate (npm audit)"
          tone="rose"
          icon={ShieldAlert}
        />
      </div>

      <Panel
        title="Declared but never imported"
        subtitle="Reachability is computed from the real import graph (including require() and dynamic import()), so framework packages are excluded."
        icon={PackageX}
        action={
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="rounded-full bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300 ring-1 ring-white/10 transition hover:text-white"
          >
            {showAll ? "Show top 8" : `Show all ${unusedDeps.length}`}
          </button>
        }
      >
        <BarList
          items={list.map((d) => ({
            label: `${d.name} (${d.kind})`,
            value: d.weightKb,
            tone: d.weightKb > 5 * 1024 ? "bg-rose-400" : d.weightKb > 512 ? "bg-amber-300" : "bg-slate-500",
            raw: d,
          }))}
          max={maxKb}
          renderLabel={(i) => i.label}
          renderValue={(i) => (!i.value ? "not installed" : i.value < 1024 ? "<1 MB" : mb(i.value))}
        />
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel
          title="Looks unused, isn't"
          subtitle="Consumed by convention or dynamic import — keep these."
          icon={Sparkles}
        >
          <ul className="space-y-2 text-xs text-slate-300">
            {[
              ["sharp", "import('sharp') inside optimize-sharp and image-converter routes"],
              ["@sanity/vision", "registered by sanity.config.js as visionTool()"],
              ["tailwindcss / postcss", "wired through tailwind.config.js and postcss.config.mjs"],
              ["eslint-config-next", "referenced by .eslintrc.json extends"],
              ["next / react / react-dom", "framework runtime"],
            ].map(([name, why]) => (
              <li key={name} className="rounded-xl border border-white/10 bg-black/20 p-3">
                <p className="font-mono text-[11px] text-emerald-300">{name}</p>
                <p className="mt-1 leading-5 text-slate-400">{why}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-slate-500">
            {implicit.length} packages were classified as convention-wired by the analyzer and excluded from the unused list.
          </p>
        </Panel>

        <Panel title="Highest-risk advisories" subtitle="From npm audit in this checkout on the analysis date." icon={AlertTriangle}>
          <ul className="space-y-2 text-xs">
            {[
              ["next 14.2.33", "critical", "RCE on Windows-hosted servers (CVSS 9.0); SSRF via WebSocket upgrades (8.6); repeated Server Component DoS (7.5)."],
              ["swiper", "critical", "Prototype pollution in the carousel used by 6 components."],
              ["postcss", "high", "Arbitrary file read via attacker-controlled sourceMappingURL."],
              ["axios", "high", "Long tail of prototype-pollution gadgets (transitive, mostly Sanity tooling)."],
            ].map(([name, sev, note]) => (
              <li key={name} className="rounded-xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-200">{name}</span>
                  <Chip className={SEVERITY_STYLE[sev]?.chip}>{sev}</Chip>
                </div>
                <p className="mt-1 leading-5 text-slate-400">{note}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function DeadCodeTab({ unreachable, duplicatedHelpers, envDocsDrift, largestFiles, totalSourceLines }) {
  const totalLines = unreachable.reduce((a, f) => a + f.lines, 0);
  const maxLines = Math.max(...unreachable.map((f) => f.lines), 1);
  const byDir = unreachable.reduce((acc, f) => {
    acc[f.dir] = acc[f.dir] || { files: 0, lines: 0 };
    acc[f.dir].files += 1;
    acc[f.dir].lines += f.lines;
    return acc;
  }, {});

  const rmCommand = `git rm ${unreachable.map((f) => f.path).join(" \\\n  ")}`;

  const copyRm = async () => {
    await copyText(rmCommand);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Unreachable files" value={fmt(unreachable.length)} hint="no importer anywhere in the graph" tone="rose" icon={Skull} />
        <StatCard label="Lines to delete" value={fmt(totalLines)} hint={`${((totalLines / totalSourceLines) * 100).toFixed(1)}% of the codebase`} tone="amber" icon={Trash2} />
        <StatCard label="Duplicated helpers" value={fmt(duplicatedHelpers.reduce((a, h) => a + h.copies, 0))} hint={`${duplicatedHelpers.length} helper names, 1–7 copies each`} tone="sky" icon={Layers} />
        <StatCard label="Empty files" value={fmt(unreachable.filter((f) => f.lines === 0).length)} hint="0-byte stubs tracked in git" tone="rose" icon={FileCode2} />
      </div>

      <Panel
        title="Reachability report"
        subtitle="Files under app/, components/, lib/, data/, sanity/ and hooks/ that no module imports and the framework does not load automatically."
        icon={Skull}
        action={
          <button
            type="button"
            onClick={copyRm}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300 ring-1 ring-white/10 transition hover:text-white"
          >
            <Copy size={13} /> Copy git rm
          </button>
        }
      >
        <div className="mb-4 flex flex-wrap gap-2">
          {Object.entries(byDir)
            .sort((a, b) => b[1].lines - a[1].lines)
            .map(([dir, s]) => (
              <Chip key={dir} className="bg-white/5 text-slate-300 ring-1 ring-white/10">
                {dir}/ · {s.files} files · {fmt(s.lines)} lines
              </Chip>
            ))}
        </div>
        <ul className="grid gap-2 lg:grid-cols-2">
          {unreachable.slice(0, 28).map((f) => (
            <li key={f.path} className="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-mono text-[11px] text-slate-300">{f.path}</span>
                <span className="text-[11px] tabular-nums text-slate-500">{fmt(f.lines)}</span>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/5">
                <div className="h-full rounded-full bg-rose-400/70" style={{ width: `${Math.max(2, (f.lines / maxLines) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Copy-pasted API helpers" subtitle="Same function name defined in multiple route files." icon={Layers}>
          <ul className="space-y-2">
            {duplicatedHelpers.map((h) => (
              <li key={h.name} className="rounded-xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-200">{h.name}</span>
                  <Chip className={h.copies >= 5 ? SEVERITY_STYLE.high.chip : SEVERITY_STYLE.medium.chip}>{h.copies} copies</Chip>
                </div>
                <p className="mt-1 truncate font-mono text-[10px] text-slate-500">{h.files.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          <Panel title="Environment drift" subtitle="process.env usage compared with .env.example." icon={Terminal}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-300">Used but undocumented</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {envDocsDrift.usedButUndocumented.map((v) => (
                <span key={v} className="rounded bg-rose-500/10 px-2 py-1 font-mono text-[10px] text-rose-200">
                  {v}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200">Documented but never read</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {envDocsDrift.documentedButUnused.map((v) => (
                <span key={v} className="rounded bg-amber-400/10 px-2 py-1 font-mono text-[10px] text-amber-100">
                  {v}
                </span>
              ))}
            </div>
          </Panel>

          <Panel title="Largest files" subtitle="Where the complexity concentrates." icon={FileCode2}>
            <BarList
              items={largestFiles.slice(0, 8).map((f) => ({ label: f.path, value: f.lines, tone: f.client ? "bg-amber-300" : "bg-indigo-400" }))}
              max={largestFiles[0]?.lines || 1}
              renderLabel={(i) => i.label}
              renderValue={(i) => `${fmt(i.value)} lines`}
            />
          </Panel>
        </div>
      </div>
    </div>
  );
}

function RoadmapTab({ findings, onOpenFinding }) {
  const buckets = [
    {
      id: "now",
      title: "Now — security & correctness",
      subtitle: "Critical and high severity: exploitable, user-visible, or data-losing.",
      match: (f) => ["critical", "high"].includes(f.severity),
      accent: "border-rose-500/30",
      badge: SEVERITY_STYLE.critical.chip,
    },
    {
      id: "next",
      title: "Next — maintainability & performance",
      subtitle: "Medium severity: slows every future change and inflates payloads.",
      match: (f) => f.severity === "medium",
      accent: "border-amber-400/30",
      badge: SEVERITY_STYLE.medium.chip,
    },
    {
      id: "later",
      title: "Later — polish",
      subtitle: "Low severity: worth doing once the foundation is steady.",
      match: (f) => f.severity === "low",
      accent: "border-sky-500/30",
      badge: SEVERITY_STYLE.low.chip,
    },
  ];

  return (
    <div className="space-y-4">
      <Panel
        title="Sequencing"
        subtitle="Ordered so each phase removes risk for the next: stop the bleeding, then delete, then tune."
        icon={Activity}
      >
        <ol className="grid gap-2 text-xs text-slate-300 sm:grid-cols-4">
          {[
            ["1", "Lock down the API surface", "rate limiting, sharp pixel budget, header-based ownership"],
            ["2", "Make storage durable", "R2 or equivalent for FileDrops; uploads are chunked now, but the parts still land on one machine's disk and vanish on redeploy"],
            ["3", "Shrink the repo", "delete unreachable files, dedupe route helpers, prune unused deps"],
            ["4", "Add the safety net", "CI with lint + build + smoke, error boundaries, canonical per page"],
          ].map(([step, title, detail]) => (
            <li key={step} className="rounded-xl border border-white/10 bg-black/20 p-3">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Step {step}</span>
              <p className="mt-1 text-sm font-semibold text-slate-100">{title}</p>
              <p className="mt-1 leading-5 text-slate-400">{detail}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-3">
        {buckets.map((bucket) => {
          const items = findings.filter(bucket.match);
          const effort = items.reduce((acc, f) => ({ ...acc, [f.effort]: (acc[f.effort] || 0) + 1 }), {});
          return (
            <section key={bucket.id} className={`rounded-2xl border ${bucket.accent} bg-white/[0.02] p-5`}>
              <header className="mb-3">
                <h3 className="text-sm font-semibold text-slate-100">{bucket.title}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-400">{bucket.subtitle}</p>
                <p className="mt-2 text-[11px] tabular-nums text-slate-500">
                  {items.length} items · {effort.S || 0} small · {effort.M || 0} medium · {effort.L || 0} large
                </p>
              </header>
              <ul className="space-y-2">
                {items.map((f) => (
                  <li key={f.id} className="rounded-xl border border-white/10 bg-black/20 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold leading-5 text-slate-200">{f.title}</p>
                      <Chip className={EFFORT_STYLE[f.effort] || EFFORT_STYLE.M}>{f.effort}</Chip>
                    </div>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-slate-500">{f.category}</p>
                    <button
                      type="button"
                      onClick={() => onOpenFinding(f.id)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-300 transition hover:text-indigo-200"
                    >
                      View evidence <ArrowUpRight size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default function AnalysisDashboard({ report }) {
  const [tab, setTab] = useState("overview");
  const [focusId, setFocusId] = useState(null);
  const [copied, setCopied] = useState(false);

  const generated = useMemo(() => new Date(report.generatedAt), [report.generatedAt]);
  const generatedLabel = `${generated.toISOString().slice(0, 16).replace("T", " ")} UTC`;

  const openFinding = (id) => {
    setFocusId(id);
    setTab("findings");
  };

  const summaryText = useMemo(() => {
    const bySeverity = Object.entries(report.severityCounts)
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ");
    return [
      `ColorMind engineering analysis — ${generated.toISOString().slice(0, 10)}`,
      `Health score ${report.healthScore}/100 (${bySeverity})`,
      `${report.totals.files} files · ${report.totals.lines} lines · ${report.totals.apiRoutes} API routes · ${report.totals.pages} pages`,
      `Dead code: ${report.totals.unreachableFiles} files / ${report.totals.unreachableLines} lines`,
      `Unused deps: ${report.totals.unusedDeps} (${mb(report.totals.unusedDepWeightKb)})`,
      "",
      ...report.findings.map((f, i) => `${i + 1}. [${f.severity.toUpperCase()}] ${f.title}`),
    ].join("\n");
  }, [report, generated]);

  const onCopySummary = async () => {
    const ok = await copyText(summaryText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const onDownload = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `colormind-analysis-${generated.toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    // The site header is absolutely positioned and transparent until you scroll,
    // so the first 76px stays light and the console starts underneath it.
    <div className="min-h-screen bg-[#f6f3ee]">
      <div className="h-[76px]" aria-hidden="true" />
      <div className="bg-[#070b14] pb-20 text-slate-200">
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-indigo-950 via-slate-950 to-[#070b14]">
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:44px_44px]" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-start gap-5">
            <HealthRing score={report.healthScore} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-indigo-300">Internal · not indexed</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Engineering analysis</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                {report.repo.name} · {report.repo.framework} · React {report.repo.react} — {report.findings.length} findings across{" "}
                {report.totals.lines.toLocaleString("en-US")} lines, {report.totals.apiRoutes} API routes and {report.totals.pages} pages.
                Generated {generatedLabel}.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onCopySummary}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-900 transition hover:bg-slate-200"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy summary"}
                </button>
                <button
                  type="button"
                  onClick={onDownload}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-200 transition hover:bg-white/10"
                >
                  <Download size={14} /> Download JSON
                </button>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {[
              ["Findings", report.findings.length],
              ["Critical + high", (report.severityCounts.critical || 0) + (report.severityCounts.high || 0)],
              ["Dead lines", report.totals.unreachableLines.toLocaleString("en-US")],
              ["Unused deps", mb(report.totals.unusedDepWeightKb)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <dt className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{label}</dt>
                <dd className="mt-1 text-xl font-semibold text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="sticky top-[76px] z-20 border-b border-white/10 bg-[#070b14]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 lg:px-8">
          {TABS.map((t) => {
            const active = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative inline-flex shrink-0 items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                  active ? "text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon size={14} />
                {t.label}
                {active ? <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-indigo-400" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
        {tab === "overview" ? <OverviewTab report={report} /> : null}
        {tab === "findings" ? <FindingsTab findings={report.findings} focusId={focusId} /> : null}
        {tab === "routes" ? <RoutesTab routes={report.apiRoutes} totals={totals} /> : null}
        {tab === "deps" ? <DepsTab unusedDeps={report.unusedDeps} dependencies={report.dependencies} /> : null}
        {tab === "dead" ? (
          <DeadCodeTab
            unreachable={report.unreachable}
            duplicatedHelpers={report.duplicatedHelpers}
            envDocsDrift={report.envDocsDrift}
            largestFiles={report.largestFiles}
            totalSourceLines={report.totals.lines}
          />
        ) : null}
        {tab === "roadmap" ? <RoadmapTab findings={report.findings} onOpenFinding={openFinding} /> : null}

        <p className="mt-8 text-center text-[11px] leading-5 text-slate-500">
          Regenerate with <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-slate-300">npm run analyze:repo</code> — the script re-walks the import graph,
          the dependency list, every API route and the env files, then rewrites{" "}
          <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-slate-300">data/analysis/repo-analysis.json</code>.
        </p>
        </main>
      </div>
    </div>
  );
}
