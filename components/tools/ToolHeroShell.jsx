"use client";

export function ToolHeroShell({
  children,
  className = "",
  contentClassName = "",
  panelClassName = "",
}) {
  return (
    <section className={`relative bg-[#f6f3ee] px-4 py-5 text-slate-950 md:px-8 md:py-6 ${className}`}>
      <div className={`relative mx-auto w-full max-w-[1300px] ${contentClassName}`}>
        <div className={`relative w-full ${panelClassName}`}>{children}</div>
      </div>
    </section>
  );
}

export function ToolMockWindow({ children, className = "" }) {
  return (
    <div className={`overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.06)] ${className}`}>
      {children}
    </div>
  );
}
