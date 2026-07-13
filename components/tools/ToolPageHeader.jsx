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
    <section className="relative -mt-4 overflow-hidden bg-[#f6f3ee] px-4 py-12 text-slate-950 md:px-6 md:py-16">
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,78,59,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(6,78,59,0.055) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            {Icon && (
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-white/85 text-emerald-700 shadow-sm sm:flex">
                <Icon className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0">
              {label && (
                <div className="mb-1">
                  <span className="inline-flex items-center rounded-full border border-emerald-200 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
                    {label}
                  </span>
                </div>
              )}
              <h1 className="mt-5 max-w-3xl text-5xl font-medium leading-[0.92] text-slate-950 md:text-7xl">
                {title}
              </h1>
              {description && (
                <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
                  {description}
                </p>
              )}
              {meta && <div className="mt-8 flex flex-wrap gap-2">{meta}</div>}
            </div>
          </div>

          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
