"use client";

import PageTitleHeader, { PAGE_TITLE_DESCRIPTION_CLASS } from "@/components/PageTitleHeader";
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
    <section className={`relative bg-[#f6f3ee] overflow-hidden px-4 py-10 text-slate-950 md:px-10 md:pl-[100px] md:py-12 lg:px-14 xl:px-16 ${className}`}>
      <div className={`relative mx-auto flex container flex-col gap-8 lg:flex-row lg:items-center lg:justify-between ${contentClassName}`}>
        {/* On a phone the copy column opens up, so the tool sits directly under
            the heading and the supporting detail follows it. At lg the same
            children fall back into the two-column layout. */}
        <div className="contents max-w-3xl lg:block lg:w-[44%]">
          <div className="order-1 min-w-0">
            <PageTitleHeader
              eyebrow={eyebrow}
              mainTitle={mainTitle || title}
              title={title}
              icon={icon}
            />
          </div>

          <div className="order-3 min-w-0">
          {description ? <p className={PAGE_TITLE_DESCRIPTION_CLASS}>{description}</p> : null}

          {badges.length ? (
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {badges.map(([Icon, label]) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-500"
                >
                  {Icon ? <Icon className="h-4 w-4 text-primary" /> : null}
                  {label}
                </span>
              ))}
            </div>
          ) : null}

          {stats.length ? (
            <div className="mt-8 flex flex-col gap-6 border-t border-slate-300/80 pt-6 sm:flex-row">
              {stats.map(([label, value, Icon], index) => (
                <div
                  key={label}
                  className={`min-w-[150px] ${index > 0 ? "sm:border-l sm:border-primary/20 sm:pl-9" : ""}`}
                >
                  <p className="text-xs font-semibold text-slate-500">{label}</p>
                  <p className="mt-3 text-3xl text-slate-950">
                    {Icon ? <Icon className="h-9 w-9 text-slate-950" /> : value === "Locked" ? <Lock className="h-9 w-9 text-slate-950" /> : value}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
          </div>
        </div>

        <div className={`order-2 relative lg:w-[54%] ${panelClassName}`}>{children}</div>
      </div>
    </section>
  );
}

export function ToolMockWindow({ icon: Icon, title, status, children, className = "", headerClassName = "" }) {
  return (
    <div className={`overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.06)] ${className}`}>
      <div className={`flex min-h-16 items-center justify-between gap-4 px-4 py-4 sm:px-6 ${headerClassName}`}>
        <div className="flex items-center gap-4">
          {Icon ? <Icon className="h-7 w-7 text-primary" /> : null}
          <span className="text-base font-semibold text-slate-950">{title}</span>
        </div>
        <div className="flex items-center gap-5">
          <span className="hidden items-center gap-3 sm:flex">
            <span className="h-3 w-3 rounded-full bg-rose-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
          </span>
          {status ? (
            <span className="rounded-full bg-primary/10 px-4 py-1.5 text-xs font-black uppercase tracking-[0.14em] text-primary">
              {status}
            </span>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}
