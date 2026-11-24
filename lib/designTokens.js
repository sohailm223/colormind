// Design tokens shared by every page. Apply to a page's <main> with style={THEME}.
// No CSS import is needed: the colours travel with the element and are read as
// text-[var(--d-ink)], bg-[var(--d-line)] and so on.
export const THEME = {
  "--d-bg": "#f6f4ee", // page background
  "--d-panel": "#ffffff", // cards
  "--d-editor": "#fdfcf8", // code / window body
  "--d-line": "#dfe2d1", // hairlines and borders
  "--d-ink": "#1d2016", // headings
  "--d-text": "#2a2d20", // body text
  "--d-muted": "#5d6350", // secondary text
  "--d-accent": "#4d6330", // olive accent
  "--d-accent-soft": "#eef3dc", // hover / highlight fill
  "--d-accent-line": "#6b8a3a", // accent borders
};

export const mono = "font-mono"; // map font-mono to JetBrains Mono in tailwind.config / next/font
export const label = `${mono} text-xs tracking-[0.06em] text-[var(--d-accent)]`;