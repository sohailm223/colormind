const logoStyles = {
  "next-js": "bg-slate-950 text-white",
  react: "bg-[#e8fbff] text-[#087ea4]",
  javascript: "bg-[#f7df1e] text-slate-950",
  css: "bg-[#eaf2ff] text-[#264de4]",
  wordpress: "bg-[#eef5f7] text-[#21759b]",
  performance: "bg-primary text-white",
  html: "bg-[#fff1e8] text-[#e34f26]",
};

export default function TechLogo({ slug, className = "" }) {
  const baseClass = `inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${logoStyles[slug] || "bg-primary text-white"} ${className}`;

  if (slug === "react") {
    return (
      <span className={baseClass} aria-hidden="true">
        <svg viewBox="0 0 48 48" className="h-7 w-7 fill-none stroke-current stroke-[2.8]">
          <ellipse cx="24" cy="24" rx="18" ry="7" />
          <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(60 24 24)" />
          <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(120 24 24)" />
          <circle cx="24" cy="24" r="3.4" className="fill-current stroke-0" />
        </svg>
      </span>
    );
  }

  if (slug === "html" || slug === "css") {
    return (
      <span className={baseClass} aria-hidden="true">
        <svg viewBox="0 0 48 48" className="h-7 w-7 fill-current">
          <path d="M10 6h28l-2.55 31.1L24 42 12.55 37.1 10 6Zm8.2 9 .28 3.6H29.9l-.32 4H18.8l.32 3.7h10.14l-.36 5.08L24 33.4l-4.86-2.02-.22-3.1h-4.08l.5 5.9L24 38l8.68-3.82L33.88 15H18.2Z" />
        </svg>
      </span>
    );
  }

  const label =
    slug === "next-js"
      ? "N"
      : slug === "javascript"
        ? "JS"
        : slug === "wordpress"
          ? "W"
          : slug === "performance"
            ? "95"
            : "</>";

  return (
    <span className={baseClass} aria-hidden="true">
      <span className="font-heading text-lg leading-none">{label}</span>
    </span>
  );
}
