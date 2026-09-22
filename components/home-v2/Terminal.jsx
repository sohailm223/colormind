/* ------------------------------------------------------------------ *
 * Terminal.
 *
 * Code on this page is printed as a terminal: a bar with traffic lights and
 * a label, line numbers down the gutter, lines that type themselves in one
 * after another, and a caret that keeps blinking. No background fill — the
 * gutter and the bar frame it (see .v2-term in EditorialCover's stylesheet).
 * ------------------------------------------------------------------ */

export default function Terminal({ code, label = "snippet", className = "" }) {
  const lines = String(code ?? "").split("\n");

  return (
    <div className={`v2-term ${className}`}>
      <div className="v2-term-bar">
        <span className="v2-term-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="v2-term-label">{label}</span>
      </div>
      <pre className="v2-term-body">
        <code>
          {lines.map((line, index) => (
            <span className="v2-term-line" key={`${index}-${line}`} style={{ "--v2-i": index }}>
              <span className="v2-term-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="v2-term-text">{line || " "}</span>
            </span>
          ))}
        </code>
        <span className="v2-term-caret" aria-hidden="true" />
      </pre>
    </div>
  );
}
