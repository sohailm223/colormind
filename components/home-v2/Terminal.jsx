/* ------------------------------------------------------------------ *
 * Terminal.
 *
 * Code is printed as a terminal: a bar with traffic lights and a label, a
 * numbered gutter, lines that type in one after another, and a caret that
 * keeps blinking. Tailwind only — the motion comes from the keyframes named
 * in tailwind.config.js.
 * ------------------------------------------------------------------ */

export default function Terminal({ code, label = "snippet", className = "" }) {
  const lines = String(code ?? "").split("\n");

  return (
    <div className={`mt-5 ${className}`}>
      <div className="flex items-center gap-2.5 rounded-t-[5px] bg-[color-mix(in_srgb,var(--v2-ink)_92%,transparent)] px-3 py-1.5">
        <span className="inline-flex gap-1" aria-hidden="true">
          <i className="h-[6px] w-[6px] rounded-full bg-[var(--v2-accent)]" />
          <i className="h-[6px] w-[6px] rounded-full bg-[color-mix(in_srgb,var(--v2-paper)_32%,transparent)]" />
          <i className="h-[6px] w-[6px] rounded-full bg-[color-mix(in_srgb,var(--v2-paper)_32%,transparent)]" />
        </span>
        <span className="font-highlight text-[9.5px] uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">
          {label}
        </span>
      </div>

      <pre className="m-0 border-l-2 border-[color-mix(in_srgb,var(--v2-accent)_45%,transparent)] font-highlight text-[11.5px] leading-[1.7] text-[var(--v2-term-ink,var(--v2-ink))]">
        <code className="block whitespace-pre">
          {lines.map((line, index) => (
            <span
              key={`${index}-${line}`}
              className="block motion-safe:animate-type-in"
              style={{ animationDelay: `${index * 70 + 120}ms` }}
            >
              <span
                aria-hidden="true"
                className="inline-block w-[2.4rem] select-none pl-2.5 text-[color-mix(in_srgb,var(--v2-term-ink,var(--v2-ink))_40%,transparent)]"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="whitespace-pre">{line || " "}</span>
            </span>
          ))}
        </code>
        <span
          aria-hidden="true"
          className="ml-[2.4rem] inline-block h-[0.9rem] w-2 translate-y-[0.1rem] motion-safe:animate-caret bg-[var(--v2-accent)]"
        />
      </pre>
    </div>
  );
}
