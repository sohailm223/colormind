"use client";

import { useEffect, useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";

const SECTIONS = [
  ["overview", "Overview"],
  ["reasons", "Why it matters"],
  ["code", "Code example"],
  ["implementation", "How to use it"],
  ["notes", "Platform notes"],
  ["verify", "Verify the result"],
];

export default function ProTipContents() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.round((window.scrollY / max) * 100)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const links = SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`} className="flex min-h-8 items-center text-sm text-slate-600 transition hover:translate-x-0.5 hover:text-primary">{label}</a>);

  return (
    <>
      <div className="fixed inset-x-0 top-[4.75rem] z-30 h-1 bg-slate-200/60 md:top-[5.25rem]" aria-hidden="true"><span className="block h-full bg-primary transition-[width]" style={{ width: `${progress}%` }} /></div>
      <details className="sticky top-[5rem] z-20 mt-6 rounded-2xl bg-[#eef1e9]/95 p-2 shadow-lg backdrop-blur-xl lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-2 text-sm font-semibold text-slate-800"><span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /> On this page</span><span className="inline-flex items-center gap-2 text-xs text-slate-500">{progress}% <ChevronDown className="h-4 w-4" /></span></summary>
        <nav aria-label="On this page" className="grid border-t border-slate-200/70 pt-2">{links}</nav>
      </details>
      <aside className="hidden lg:block">
        <div className="sticky top-28">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary"><BookOpen className="h-4 w-4" /> On this page</p>
          <nav aria-label="On this page" className="mt-3 grid border-l-2 border-primary/25 pl-4">{links}</nav>
          <p className="mt-3 pl-4 text-xs font-semibold text-slate-400">{progress}% read</p>
        </div>
      </aside>
    </>
  );
}
