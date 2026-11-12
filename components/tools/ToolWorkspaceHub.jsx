"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock3, History, RotateCcw, Trash2 } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";
import { clearToolHistory, getToolHistory, TOOL_ACTIVITY_EVENT } from "@/lib/toolActivity";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function ToolWorkspaceHub() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState({});
  const refresh = () => setHistory(getToolHistory());
  useEffect(() => { refresh(); const onChange = () => refresh(); window.addEventListener(TOOL_ACTIVITY_EVENT, onChange); return () => window.removeEventListener(TOOL_ACTIVITY_EVENT, onChange); }, []);
  const rows = useMemo(() => Object.entries(history).flatMap(([slug, items]) => (Array.isArray(items) ? items.map((item) => ({ ...item, slug })) : [])).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 20), [history]);
  const active = LIVE_TOOLS.find((tool) => pathname.startsWith(tool.href || "#"));
  return <>
    <button type="button" onClick={() => setOpen(true)} className="fixed bottom-[calc(5.35rem+env(safe-area-inset-bottom))] right-3 z-[75] inline-flex h-11 items-center gap-2 rounded-full bg-[#20241c] px-4 text-xs font-semibold text-white shadow-[0_14px_35px_rgba(15,23,42,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 md:bottom-5 md:right-5" aria-label="Open recent work"><History className="h-4 w-4" /><span className="hidden sm:inline">Recent work</span>{rows.length ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#aab493] px-1 text-[10px] text-[#20241c]">{rows.length}</span> : null}</button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>Recent work</DialogTitle><DialogDescription>Exports and completed jobs saved in this browser. Open the related tool to continue.</DialogDescription></DialogHeader>
      {rows.length ? <div className="mt-3 space-y-2">{rows.map((row, index) => { const tool = LIVE_TOOLS.find((item) => item.slug === row.slug); return <Link key={`${row.slug}-${row.createdAt}-${index}`} href={tool?.href || "/tools"} onClick={() => setOpen(false)} className="flex items-center gap-4 rounded-[1rem] bg-slate-50 p-4 transition hover:bg-primary/10"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-primary shadow-sm"><Clock3 className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-950">{row.label || tool?.name || row.slug}</span><span className="mt-1 block text-xs text-slate-500">{tool?.name} · {new Date(row.createdAt).toLocaleString()}</span></span><RotateCcw className="h-4 w-4 text-slate-400" /></Link>; })}</div> : <div className="mt-4 rounded-[1.25rem] border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Complete or export something in a tool and it will appear here.</div>}
      {rows.length ? <button type="button" onClick={() => { clearToolHistory(); refresh(); }} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-rose-600"><Trash2 className="h-4 w-4" />Clear recent work</button> : null}
      {active ? <p className="mt-4 text-xs text-slate-400">Currently using {active.name}</p> : null}
      </DialogContent>
    </Dialog>
  </>;
}
