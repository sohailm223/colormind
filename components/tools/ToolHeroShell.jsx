"use client";

import { Lock } from "lucide-react";

/*
 * Shared tool entry screen, PixVitals pattern: one centered column —
 * eyebrow, visible H1, short description, trust chips, then the tool
 * panel itself centered underneath. No left-copy/right-box split:
 * the tool is the hero on every screen size. Text wrapped in {{ }}
 * renders as the italic accent, same convention as PageTitleHeader.
 */

const renderTitle = (text) => {
  if (!text) return null;
  return text.split(/(\{\{.*?\}\})/g).map((part, index) => {
    if (part.startsWith("{{") && part.endsWith("}}")) {
      return (
        <span key={index} className="italic text-primary">
          {part.slice(2, -2)}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

export function ToolHeroShell({
  eyebrow,
  title,
  mainTitle,
  description,
  icon: Icon,
  badges = [],
  stats = [],
  children,
  className = "",
  contentClassName = "",
  panelClassName = "",
}) {
  return (
    <section className={`tool-startup-bg relative overflow-hidden bg-[#f6f3ee] px-4 pb-16 pt-12 text-slate-950 md:pt-16 ${className}`}>
      <div className={`relative mx-auto flex w-full max-w-4xl flex-col items-center text-center ${contentClassName}`}>
        {eyebrow ? (
          <p className="tool-startup-eyebrow">
            {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
            {eyebrow}
          </p>
        ) : null}

        <h1 className="tool-startup-title mx-auto mt-6">{renderTitle(mainTitle || title)}</h1>

        {description ? (
          <p className="mx-auto mt-5 max-w-2xl text-base font-medium leading-8 text-slate-600 md:text-lg">
            {description}
          </p>
        ) : null}

        {badges.length ? (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-black text-slate-500">
            {badges.map(([BadgeIcon, label]) => (
              <span
                key={label}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 ring-1 ring-slate-200"
              >
                {BadgeIcon ? <BadgeIcon className="h-3.5 w-3.5 text-primary" /> : null}
                {label}
              </span>
            ))}
          </div>
        ) : null}

        <div className={`mt-10 w-full max-w-3xl text-left ${panelClassName}`}>{children}</div>

        {stats.length ? (
          <div className="mt-12 flex flex-wrap items-start justify-center gap-x-10 gap-y-6 border-t border-primary/15 pt-8">
            {stats.map(([label, value, StatIcon]) => (
              <div key={label} className="flex min-w-[130px] flex-col items-center text-center">
                <p className="text-3xl text-slate-950">
                  {StatIcon ? (
                    <StatIcon className="h-8 w-8 text-slate-950" />
                  ) : value === "Locked" ? (
                    <Lock className="h-8 w-8 text-slate-950" />
                  ) : (
                    value
                  )}
                </p>
                <p className="mt-2 text-xs font-semibold text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function ToolMockWindow({ icon: Icon, title, status, children, className = "", headerClassName = "" }) {
  return (
    <div className={`overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-slate-200 ${className}`}>
      <div className={`flex min-h-16 items-center justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 ${headerClassName}`}>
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
