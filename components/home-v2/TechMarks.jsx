/* ------------------------------------------------------------------ *
 * Discipline marks.
 *
 * Line-art glyphs in the page's ink, drawn by hand so nothing is faked:
 * outlined shields for CSS and HTML, the React atom, the Next.js circle-N,
 * the WordPress ring and a performance gauge. They inherit `currentColor`,
 * so they take the accent when their row is active.
 * ------------------------------------------------------------------ */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.35,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const text = {
  fill: "currentColor",
  stroke: "none",
  textAnchor: "middle",
  fontFamily: "var(--font-heading)",
};

const MARKS = {
  "next-js": (
    <>
      <circle cx="12" cy="12" r="9.6" {...stroke} />
      <path d="M8.9 16.4V7.7l6.4 8.4" {...stroke} />
      <path d="M15.3 7.7v5.9" {...stroke} />
    </>
  ),
  react: (
    <>
      <ellipse cx="12" cy="12" rx="9.6" ry="3.9" {...stroke} />
      <ellipse cx="12" cy="12" rx="9.6" ry="3.9" transform="rotate(60 12 12)" {...stroke} />
      <ellipse cx="12" cy="12" rx="9.6" ry="3.9" transform="rotate(-60 12 12)" {...stroke} />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  css: (
    <>
      <path d="M4.6 4.2h14.8l-1.35 14.6L12 20.6l-6.05-1.8Z" {...stroke} />
      <text x="12" y="15.6" fontSize="8.4" {...text}>
        3
      </text>
    </>
  ),
  html: (
    <>
      <path d="M4.6 4.2h14.8l-1.35 14.6L12 20.6l-6.05-1.8Z" {...stroke} />
      <text x="12" y="15.6" fontSize="8.4" {...text}>
        5
      </text>
    </>
  ),
  wordpress: (
    <>
      <circle cx="12" cy="12" r="9.6" {...stroke} />
      <text x="12" y="15.4" fontSize="9.4" {...text}>
        W
      </text>
    </>
  ),
  performance: (
    <>
      <path d="M3.9 17.4a9.3 9.3 0 1 1 16.2 0" {...stroke} />
      <path d="M12 17.4 16 9.6" {...stroke} />
      <circle cx="12" cy="17.4" r="1.4" fill="currentColor" stroke="none" />
      <path d="M6.6 17.4h.01M17.4 17.4h.01" {...stroke} />
    </>
  ),
};

export default function TechMark({ name, className = "h-6 w-6" }) {
  const mark = MARKS[name] || MARKS.html;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {mark}
    </svg>
  );
}
