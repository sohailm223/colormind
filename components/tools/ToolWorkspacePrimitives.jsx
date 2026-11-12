"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Info, Loader2, RotateCcw, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { deleteToolPreset, getToolPresets, saveToolPreset, TOOL_ACTIVITY_EVENT } from "@/lib/toolActivity";

export function ToolModeToggle({ mode, onChange, className }) {
  return <div className={cn("inline-flex rounded-full bg-slate-100 p-1", className)} role="group" aria-label="Tool complexity">
    {["basic", "advanced"].map((value) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => onChange(value)} className={cn("rounded-full px-4 py-2 text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40", mode === value ? "bg-slate-950 text-white shadow-sm" : "text-slate-500 hover:text-slate-950")}>{value}</button>)}
  </div>;
}

export function ToolProgress({ value = 0, label = "Processing", detail, tone = "sage", className }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return <div className={cn("rounded-[1.25rem] bg-white p-4 ring-1 ring-slate-200", className)} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(safe)}>
    <div className="flex items-center justify-between gap-4"><span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-950"><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />{label}</span><span className="font-highlight text-xs text-slate-500">{Math.round(safe)}%</span></div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><span className={cn("block h-full rounded-full transition-[width] duration-500", tone === "danger" ? "bg-rose-500" : "bg-primary")} style={{ width: `${safe}%` }} /></div>
    {detail ? <p className="mt-2 text-xs leading-5 text-slate-500">{detail}</p> : null}
  </div>;
}

const STATUS = { success: [CheckCircle2, "bg-emerald-50 text-emerald-800"], warning: [AlertTriangle, "bg-amber-50 text-amber-900"], error: [XCircle, "bg-rose-50 text-rose-800"], info: [Info, "bg-slate-100 text-slate-700"] };
export function ToolStatus({ tone = "info", title, children, action, className }) {
  const [Icon, colors] = STATUS[tone] || STATUS.info;
  return <div className={cn("flex items-start gap-3 rounded-[1.1rem] p-4", colors, className)} role={tone === "error" ? "alert" : "status"} aria-live="polite"><Icon className="mt-0.5 h-5 w-5 shrink-0" /><div className="min-w-0 flex-1">{title ? <p className="text-sm font-semibold">{title}</p> : null}<div className="mt-1 text-sm leading-6 opacity-80">{children}</div></div>{action}</div>;
}

export function ToolEmptyState({ icon: Icon = Info, title, description, action, className }) {
  return <div className={cn("grid min-h-64 place-items-center rounded-[1.5rem] border border-dashed border-slate-300 bg-white/60 p-8 text-center", className)}><div><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary"><Icon className="h-6 w-6" /></span><h2 className="mt-5 font-heading text-2xl text-slate-950">{title}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>{action ? <div className="mt-5">{action}</div> : null}</div></div>;
}

export function ToolMobileActionBar({ children, className }) {
  return <div className={cn("fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[70] bg-white/95 p-3 shadow-[0_-16px_40px_rgba(15,23,42,0.1)] backdrop-blur-xl md:hidden", className)}><div className="mx-auto flex max-w-lg items-center gap-2">{children}</div></div>;
}

export function ToolPanel({ as: Tag = "section", active = false, className, children, ...props }) {
  return <Tag className={cn("rounded-[1.4rem] bg-[#fbfaf7] p-4 shadow-[0_12px_38px_rgba(15,23,42,0.055)] sm:p-5", active && "bg-primary/[0.075] shadow-[0_14px_42px_rgba(93,106,74,0.14)] ring-2 ring-primary/35", className)} {...props}>{children}</Tag>;
}

export function ToolSettingRow({ title, description, control, className }) {
  return <div className={cn("flex items-center gap-4 rounded-xl bg-[#f0ede5] p-3.5", className)}><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-950">{title}</p>{description ? <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p> : null}</div><div className="shrink-0">{control}</div></div>;
}

export function ToolSegmentedControl({ label, value, options, onChange, className }) {
  return <div className={cn("grid overflow-hidden rounded-xl bg-[#efede6] p-1", className)} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="group" aria-label={label}>{options.map((option) => { const item = typeof option === "string" ? { label: option, value: option } : option; const selected = item.value === value; return <button key={item.value} type="button" aria-pressed={selected} onClick={() => onChange?.(item.value)} className={cn("min-h-9 rounded-lg px-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/45", selected ? "bg-primary text-white shadow-sm" : "text-slate-500 hover:bg-white/70 hover:text-slate-950")}>{item.label}</button>; })}</div>;
}

export function ToolFileRow({ thumbnail, name, meta, status = "ready", active = false, onSelect, onRetry, onDownload, className }) {
  return <div className={cn("flex min-w-0 items-center gap-3 rounded-xl bg-[#f3f1ea] p-2.5 transition", active && "bg-primary/10 ring-2 ring-primary/35", className)}>{thumbnail ? <button type="button" onClick={onSelect} className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white">{thumbnail}</button> : null}<button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-semibold text-slate-950">{name}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{meta}</span><span className="sr-only">Status: {status}</span></button>{status === "error" && onRetry ? <button type="button" onClick={onRetry} className="grid h-9 w-9 place-items-center rounded-lg bg-white text-slate-600" aria-label={`Retry ${name}`}><RotateCcw className="h-4 w-4" /></button> : null}{status === "done" && onDownload ? <button type="button" onClick={onDownload} className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-white" aria-label={`Download ${name}`}><Download className="h-4 w-4" /></button> : null}</div>;
}

export function ToolSettingsDrawer({ open, onClose, title = "Settings", description, children }) {
  useEffect(() => { if (!open) return undefined; const close = (event) => event.key === "Escape" && onClose?.(); document.addEventListener("keydown", close); return () => document.removeEventListener("keydown", close); }, [open, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[120] bg-slate-950/35 backdrop-blur-sm md:hidden" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose?.(); }}><section role="dialog" aria-modal="true" aria-labelledby="tool-settings-drawer-title" className="absolute inset-x-0 bottom-0 max-h-[82svh] overflow-y-auto rounded-t-[1.75rem] bg-[#fbfaf7] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-24px_70px_rgba(15,23,42,0.2)]"><header className="mb-5 flex items-start justify-between gap-4"><div><h2 id="tool-settings-drawer-title" className="text-xl text-slate-950">{title}</h2>{description ? <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p> : null}</div><button type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#efede6] text-slate-600" aria-label="Close settings"><X className="h-4 w-4" /></button></header>{children}</section></div>;
}

export function useUndoStack(initialValue, limit = 30) {
  const [timeline, setTimeline] = useState(() => [initialValue]);
  const [index, setIndex] = useState(0);
  const value = timeline[index];
  const commit = useCallback((next) => { setTimeline((current) => { const base = current.slice(0, index + 1); const resolved = typeof next === "function" ? next(base[base.length - 1]) : next; const updated = [...base, resolved].slice(-limit); setIndex(updated.length - 1); return updated; }); }, [index, limit]);
  const undo = useCallback(() => setIndex((current) => Math.max(0, current - 1)), []);
  const redo = useCallback(() => setIndex((current) => Math.min(timeline.length - 1, current + 1)), [timeline.length]);
  const reset = useCallback((next = initialValue) => { setTimeline([next]); setIndex(0); }, [initialValue]);
  return { value, commit, undo, redo, reset, canUndo: index > 0, canRedo: index < timeline.length - 1 };
}

export function useToolPresets(slug) {
  const [presets, setPresets] = useState([]);
  const refresh = useCallback(() => setPresets(getToolPresets(slug)), [slug]);
  useEffect(() => { refresh(); const onChange = () => refresh(); window.addEventListener(TOOL_ACTIVITY_EVENT, onChange); return () => window.removeEventListener(TOOL_ACTIVITY_EVENT, onChange); }, [refresh]);
  return { presets, save: (preset) => setPresets(saveToolPreset(slug, preset)), remove: (id) => setPresets(deleteToolPreset(slug, id)), refresh };
}
