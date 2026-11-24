import { mono } from "@/lib/designTokens";

// Small "app window" frame: title bar with three dots, optional right-aligned note.
// Server- and client-safe (no hooks).
export default function DevWindow({ title, aside, children, className = "", barColor = "#eef0e2" }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-[var(--d-line)] bg-[var(--d-editor)] ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-[var(--d-line)] px-4 py-2" style={{ background: barColor }}>
        {[0, 1, 2].map((i) => <span key={i} aria-hidden="true" className="h-2 w-2 rounded-full bg-[#cfd4bb]" />)}
        <span className={`${mono} ml-2 text-xs text-[var(--d-muted)]`}>{title}</span>
        {aside ? <span className={`${mono} ml-auto text-xs text-[var(--d-muted)]`}>{aside}</span> : null}
      </div>
      {children}
    </div>
  );
}
