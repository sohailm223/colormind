"use client";

import { Toaster as Sonner } from "sonner";

/**
 * shadcn/ui toast surface, wired to Sonner.
 *
 * One mount point for the whole site, so every notice — copy confirmations,
 * upload progress, validation errors — arrives in the same place, with the
 * same editorial card styling.
 */
export function Toaster(props) {
  return (
    <Sonner
      position="bottom-center"
      offset={20}
      gap={10}
      duration={2600}
      visibleToasts={3}
      closeButton={false}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast w-[calc(100vw-2.5rem)] max-w-sm items-start gap-3 rounded-2xl border border-slate-200 bg-[#fbfaf7] px-4 py-3.5 text-slate-950 shadow-[0_24px_70px_rgba(15,23,42,0.16)]",
          title: "text-sm font-semibold leading-5 text-slate-950",
          description: "mt-1 text-xs font-medium leading-5 text-slate-500",
          icon: "mt-0.5 shrink-0 [&_svg]:h-4 [&_svg]:w-4",
          content: "min-w-0 flex-1",
          actionButton:
            "ml-2 shrink-0 rounded-lg bg-slate-950 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white",
          cancelButton:
            "ml-2 shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600",
          success: "[&_[data-icon]]:text-[var(--brand-primary)]",
          error: "[&_[data-icon]]:text-red-600",
          warning: "[&_[data-icon]]:text-amber-600",
          info: "[&_[data-icon]]:text-slate-500",
          loading: "[&_[data-icon]]:text-slate-500",
        },
      }}
      {...props}
    />
  );
}

export default Toaster;
