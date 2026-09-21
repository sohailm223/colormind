"use client";

import PageTitleHeader from "@/components/PageTitleHeader";
import { Lock } from "lucide-react";

export function ToolHeroShell({
  eyebrow,
  title,
  mainTitle,
  description,
  icon,
  badges = [],
  stats = [],
  children,
  className = "",
  contentClassName = "",
  panelClassName = "",
}) {
  return (
    <section className={`tool-startup-bg relative min-h-screen overflow-hidden px-4 py-8 text-slate-950 md:px-10 md:pl-[100px] md:py-10 lg:px-14 xl:px-16 ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.74),transparent_30%),radial-gradient(circle_at_78%_75%,rgba(112,128,96,0.12),transparent_32%)]" />
      <div className={`relative mx-auto flex min-h-[calc(100vh-5rem)] container flex-col justify-center gap-8 lg:flex-row lg:items-center lg:justify-between ${contentClassName}`}>
        <div className="max-w-3xl lg:w-[44%]">
          <PageTitleHeader
            eyebrow={eyebrow}
            mainTitle={mainTitle || title}
            title={title}
            description={description}
            icon={icon}
          />

          {badges.length ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {badges.map(([Icon, label]) => (
                <span
                  key={label}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/76 px-4 text-sm font-black text-slate-700 ring-1 ring-slate-200/80"
                >
                  {Icon ? <Icon className="h-4 w-4 text-primary" /> : null}
                  {label}
                </span>
              ))}
            </div>
          ) : null}

          {stats.length ? (
            <div className="mt-10 flex flex-col gap-6 border-t border-primary/20 pt-7 sm:flex-row">
              {stats.map(([label, value, Icon], index) => (
                <div
                  key={label}
                  className={`min-w-[150px] ${index > 0 ? "sm:border-l sm:border-primary/20 sm:pl-9" : ""}`}
                >
                  <p className="text-base font-semibold text-slate-600">{label}</p>
                  <p className="mt-4 text-4xl font-semibold text-slate-950">
                    {Icon ? <Icon className="h-10 w-10 text-slate-950" /> : value === "Locked" ? <Lock className="h-10 w-10 text-slate-950" /> : value}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className={`relative lg:w-[54%] ${panelClassName}`}>{children}</div>
      </div>
    </section>
  );
}

export function ToolMockWindow({ icon: Icon, title, status, children, className = "", headerClassName = "" }) {
  return (
    <div className={`overflow-hidden rounded-xl bg-[#FCF9F7] ring-1 ring-slate-200/90 backdrop-blur ${className}`}>
      <div className={`flex min-h-16 items-center justify-between gap-4 px-4 py-4 sm:px-6 ${headerClassName}`}>
        <div className="flex items-center gap-4">
          {Icon ? <Icon className="h-7 w-7 text-primary" /> : null}
          <span className="text-lg font-black text-slate-950">{title}</span>
        </div>
        <div className="flex items-center gap-5">
          <span className="hidden items-center gap-3 sm:flex">
            <span className="h-3 w-3 rounded-full bg-rose-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
          </span>
          {status ? (
            <span className="rounded-full bg-emerald-50 px-5 py-2 text-sm font-black text-primary ring-1 ring-emerald-100">
              {status}
            </span>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}
