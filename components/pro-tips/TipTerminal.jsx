/* ------------------------------------------------------------------ *
 * TipTerminal.
 *
 * The pro-tips code display, printed as a terminal: an ink bar with traffic
 * lights and the file name, then a numbered gutter against a rule, lines that
 * type themselves in, and a caret that keeps blinking. No fill behind the
 * code itself — the surface stays paper, the terminal is the furniture.
 *
 * The bar carries a slot so callers can drop the real copy control into it.
 * ------------------------------------------------------------------ */

const CODE_PATH_RE = /^\/\/\s*([\w./[\]()-]+\.(?:jsx?|tsx?|mjs|php|css|scss|html|json))$/i;

/* Uses the snippet's own leading comment as the bar label when it reads like a
   path; otherwise the short comment itself; otherwise the caller's fallback. */
export function terminalLabel(code, fallback = "snippet") {
  const first = String(code || "").split("\n")[0].trim();
  const path = first.match(CODE_PATH_RE);
  if (path) return path[1];
  if (first.startsWith("//")) {
    const comment = first.replace(/^\/+\s*/, "");
    if (comment && comment.length <= 44) return comment;
  }
  return fallback;
}

export default function TipTerminal({
  code,
  label = "snippet",
  action = null,
  compact = false,
  maxHeight,
  className = "",
}) {
  const lines = String(code ?? "").split("\n");
  const pre = compact ? "text-[11px] leading-[1.65]" : "text-[11.5px] leading-[1.8]";
  const cap = maxHeight || (compact ? "220px" : "440px");

  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}>
      <div className="flex items-center gap-3 bg-[#151310] px-4 py-2.5">
        <span className="inline-flex flex-none gap-1.5" aria-hidden="true">
          <i className="h-2 w-2 rounded-full bg-primary" />
          <i className="h-2 w-2 rounded-full bg-white/25" />
          <i className="h-2 w-2 rounded-full bg-white/25" />
        </span>
        <span className="min-w-0 truncate font-highlight text-[10px] uppercase tracking-[0.2em] text-white/60">
          {label}
        </span>
        {action ? <span className="ml-auto flex-none">{action}</span> : null}
      </div>

      <pre
        className={`thin-scroll m-0 overflow-auto border-l-2 border-primary/45 font-highlight text-slate-800 ${pre}`}
        style={{ maxHeight: cap }}
      >
        <code className="block whitespace-pre py-4">
          {lines.map((line, index) => (
            <span
              key={`${index}-${line}`}
              className="flex motion-safe:animate-type-in"
              style={{ animationDelay: `${Math.min(index, 22) * 60 + 80}ms` }}
            >
              <span
                aria-hidden="true"
                className="w-[2.6rem] flex-none select-none pr-3 text-right text-slate-400"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre pr-6">{line || " "}</span>
            </span>
          ))}
          <span
            aria-hidden="true"
            className="ml-[2.6rem] mt-1 inline-block h-[0.85rem] w-2 bg-primary motion-safe:animate-caret"
          />
        </code>
      </pre>
    </div>
  );
}
