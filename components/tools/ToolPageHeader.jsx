export default function ToolPageHeader({
  icon: Icon,
  label,
  title,
  description,
  meta,
  action,
  children,
}) {
  return (
    <section className="relative bg-[#f6f3ee] -mt-4 overflow-hidden px-4 py-12 text-slate-950 md:px-6 md:py-16">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            {Icon && (
              <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-primary shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:flex">
                <Icon className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0">
              {label && (
                <div className="mb-1">
                  <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                    {label}
                  </span>
                </div>
              )}
              <h1 className="mt-5 max-w-3xl text-4xl leading-[1.05] text-slate-950 sm:text-5xl">
                {title}
              </h1>
              {description && (
                <p className="mt-4 max-w-xl text-base leading-7 text-slate-500">
                  {description}
                </p>
              )}
              {meta && <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-slate-500">{meta}</div>}
            </div>
          </div>

          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
