const CODE_PATH_RE = /^\/\/\s*([\w./[\]()-]+\.(?:jsx?|tsx?|mjs|php|css|scss|html|json))$/i;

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
