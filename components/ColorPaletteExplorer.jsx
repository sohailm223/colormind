"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Copy,
  Heart,
  Search,
  Shuffle,
  Sparkles,
  Moon,
  Archive,
} from "lucide-react";
import { ToolMockWindow } from "@/components/tools/ToolHeroShell";
import { copyText } from "@/lib/clipboard";
import { trackEvent } from "@/lib/analytics";

const USER_PALETTES_KEY = "color_palette_user_palettes_v1";
const FAVOURITE_PALETTES_KEY = "color_palette_favourite_palettes_v1";

const SYSTEM_ICONS = {
  new: Sparkles,
  popular: Moon,
  random: Shuffle,
  "your-palettes": Archive,
  favourites: Heart,
};

const LOCAL_CATEGORIES = [
  { title: "Your palette", slug: "your-palettes", kind: "system" },
  { title: "Favourite", slug: "favourites", kind: "system" },
];

const readStore = (key, fallback = []) => {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
};

const writeStore = (key, value) => {
  if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value));
};

const timeAgo = (value) => {
  const diff = Date.now() - new Date(value).getTime();
  const hours = Math.max(1, Math.round(diff / 36e5));
  if (hours < 24) return `${hours} hours`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days`;
  if (days < 14) return "1 week";
  return `${Math.round(days / 7)} weeks`;
};

const hashString = (value = "") =>
  value.split("").reduce((total, char) => total + char.charCodeAt(0), 0);

const hexToRgb = (hex) => {
  const safe = hex.replace("#", "");
  const full = safe.length === 3 ? safe.split("").map((char) => char + char).join("") : safe;
  const int = Number.parseInt(full, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
};

const rgbToHex = ({ r, g, b }) =>
  `#${[r, g, b].map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0")).join("")}`;

const mixColors = (a, b, amount = 0.5) => {
  const start = hexToRgb(a);
  const end = hexToRgb(b);
  return rgbToHex({
    r: start.r + (end.r - start.r) * amount,
    g: start.g + (end.g - start.g) * amount,
    b: start.b + (end.b - start.b) * amount,
  });
};

const getDisplayColors = (colors = []) => {
  const safe = colors.length ? colors : ["#f6f3ee", "#d7ddc0", "#718066", "#111827"];
  if (safe.length >= 5) return safe.slice(0, 5);
  if (safe.length === 4) return [safe[0], safe[1], mixColors(safe[1], safe[2]), safe[2], safe[3]];
  if (safe.length === 3) return [safe[0], mixColors(safe[0], safe[1]), safe[1], mixColors(safe[1], safe[2]), safe[2]];
  if (safe.length === 2) return [safe[0], mixColors(safe[0], safe[1], 0.25), mixColors(safe[0], safe[1]), mixColors(safe[0], safe[1], 0.75), safe[1]];
  return [safe[0], mixColors(safe[0], "#ffffff", 0.3), mixColors(safe[0], "#ffffff", 0.6), mixColors(safe[0], "#000000", 0.2), mixColors(safe[0], "#000000", 0.45)];
};

const seededPaletteScore = (palette, seed = 1) => {
  const text = `${palette?.slug || ""}-${palette?.title || ""}-${seed}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const shufflePalettes = (items = [], seed = 1) =>
  [...items].sort((a, b) => seededPaletteScore(a, seed) - seededPaletteScore(b, seed));

function PaletteArtwork({ palette }) {
  const colors = getDisplayColors(palette.colors);
  const variant = hashString(palette.slug) % 5;
  const hero = colors[0];

  if (variant === 0) {
    return (
      <div className="absolute inset-0 flex">
        {colors.map((color, index) => (
          <span
            key={`${color}-${index}`}
            className="flex-1 shadow-xl"
            style={{
              background: color,
              clipPath: index % 2
                ? "polygon(0 0, 100% 18%, 100% 82%, 0 100%)"
                : "polygon(0 18%, 100% 0, 100% 100%, 0 82%)",
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === 1) {
    return (
      <div className="absolute inset-0 p-7">
        <div className="h-full overflow-hidden rounded-[1.4rem] shadow-2xl">
        {colors.map((color, index) => (
          <span key={`${color}-${index}`} className="block" style={{ height: `${100 / colors.length}%`, background: color }} />
        ))}
        </div>
      </div>
    );
  }

  if (variant === 2) {
    return (
      <div className="absolute inset-0 flex items-center gap-5 px-7">
        {colors.map((color, index) => (
          <span
            key={`${color}-${index}`}
            className="flex-1 rounded-full shadow-2xl"
            style={{
              background: color,
              height: `${78 - Math.abs(index - 2) * 8}%`,
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className="absolute inset-0 flex items-end gap-3 p-7">
        {colors.map((color, index) => (
          <span
            key={`${color}-${index}`}
            className="flex-1 rounded-full shadow-2xl"
            style={{ background: color, height: `${34 + index * 12}%` }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${hero}, ${colors[colors.length - 1]})` }}>
      {colors.map((color, index) => (
        <span
          key={`${color}-${index}`}
          className="absolute rounded-[1.8rem] shadow-2xl"
          style={{
            background: color,
            inset: `${8 + index * 6}% ${15 - index * 3}% ${16 - index * 2}% ${8 + index * 7}%`,
            transform: `rotate(${index * 7 - 14}deg)`,
          }}
        />
      ))}
    </div>
  );
}

function PaletteCard({ palette, onLike, liked }) {
  const [copied, setCopied] = useState("");
  const [activeColorIndex, setActiveColorIndex] = useState(null);
  const css = palette.colors.map((color, index) => `--palette-${index + 1}: ${color};`).join("\n");
  const displayColors = getDisplayColors(palette.colors);
  const hero = palette.colors[0] || "#f6f3ee";
  const text = palette.colors[palette.colors.length - 1] || "#111827";
  const copyColour = async (color) => {
    await copyText(color.toUpperCase(), "Palette colour copied", {
      tool_slug: "color-palette",
      copy_type: "hex",
    });
    setCopied(color);
    setTimeout(() => setCopied(""), 1200);
  };
  const copyCss = async () => {
    await copyText(`:root {\n${css}\n}`, "Palette CSS copied", {
      tool_slug: "color-palette",
      copy_type: "css_variables",
    });
    setCopied("css");
    setTimeout(() => setCopied(""), 1200);
  };

  return (
    <article className="group rounded-[1.75rem] p-0 transition duration-300 hover:-translate-y-1">
      <div
        className="relative block h-64 w-full overflow-hidden rounded-[1.35rem] text-left"
        style={{
          background: `linear-gradient(135deg, ${hero}, ${text})`,
        }}
      >
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_18%,white,transparent_26%),radial-gradient(circle_at_80%_80%,black,transparent_22%)]" />
        <PaletteArtwork palette={palette} />
        <div
          className="absolute inset-0 flex opacity-0 transition duration-500 ease-out group-hover:opacity-100"
          onMouseLeave={() => setActiveColorIndex(null)}
        >
          {displayColors.map((color, index) => (
            <button
              key={`${color}-${index}`}
              type="button"
              onClick={() => copyColour(color)}
              onMouseEnter={() => setActiveColorIndex(index)}
              className="group/color relative cursor-copy overflow-hidden outline-none transition-all duration-500 ease-out"
              style={{
                background: color,
                flexGrow: activeColorIndex === index ? 2.9 : 1,
                filter: activeColorIndex === null || activeColorIndex === index ? "saturate(1.08)" : "saturate(0.82) brightness(0.9)",
              }}
              aria-label={`Copy ${color}`}
            >
              <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.22),transparent_36%)] opacity-0 transition duration-500 group-hover/color:opacity-100" />
              <span className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 scale-95 text-sm font-black text-white opacity-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] transition duration-300 group-hover/color:scale-100 group-hover/color:opacity-100">
                {copied === color ? "Copied" : color.toUpperCase()}
              </span>
            </button>
          ))}
        </div>
        <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-700 backdrop-blur">
          {palette.categories?.[0] || "palette"}
        </span>
        {copied && copied !== "css" && (
          <span className="absolute right-4 top-4 rounded-full bg-slate-950/90 px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-white shadow-xl">
            Copied
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-black leading-5 text-slate-950">{palette.title}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            trackEvent("palette_favourite_toggle", {
              palette_slug: palette.slug,
              will_favourite: !liked,
            });
            onLike(palette.slug);
          }}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition ${
            liked
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-slate-200 bg-white text-slate-700 hover:border-rose-200 hover:text-rose-600"
          }`}
          aria-label={`Like ${palette.title}`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
          {palette.likes + (liked ? 1 : 0)}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-start gap-3">
        <button
          type="button"
          onClick={copyCss}
          className="inline-flex h-8 translate-y-1 items-center gap-1 rounded-full bg-primary/10 px-3 text-xs font-black text-primary opacity-0 transition duration-300 hover:bg-primary hover:text-white group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Copy className="h-3.5 w-3.5" />
          {copied === "css" ? "Copied" : "Copy CSS"}
        </button>
      </div>
    </article>
  );
}

export default function ColorPaletteExplorer({ categories, palettes }) {
  const [active, setActive] = useState("new");
  const [query, setQuery] = useState("");
  const [liked, setLiked] = useState([]);
  const [userPalettes, setUserPalettes] = useState([]);
  const [randomSeed, setRandomSeed] = useState(0);
  const [visibleCount, setVisibleCount] = useState(20);
  const contentTopRef = useRef(null);
  const loadMoreRef = useRef(null);

  const mergedCategories = useMemo(() => {
    const baseCategories = categories.filter((item) => item.slug !== "collection");
    const slugs = new Set(baseCategories.map((item) => item.slug));
    return [...baseCategories, ...LOCAL_CATEGORIES.filter((item) => !slugs.has(item.slug))];
  }, [categories]);

  const activeCategory = mergedCategories.find((item) => item.slug === active);
  const systemCategories = mergedCategories.filter((item) => item.kind === "system");
  const styleCategories = categories.filter((item) => item.kind !== "system");

  useEffect(() => {
    setLiked(readStore(FAVOURITE_PALETTES_KEY));
    setUserPalettes(readStore(USER_PALETTES_KEY));
    setRandomSeed(Date.now());
  }, []);

  const visiblePalettes = useMemo(() => {
    let items = palettes;
    if (active === "popular") items = [...items].sort((a, b) => b.likes - a.likes);
    else if (active === "random") items = shufflePalettes(items, randomSeed);
    else if (active === "collection") items = items.filter((item) => liked.includes(item.slug));
    else if (active === "favourites") items = [...userPalettes, ...palettes].filter((item) => liked.includes(item.slug));
    else if (active === "your-palettes") items = userPalettes;
    else if (active && active !== "new") items = shufflePalettes(items.filter((item) => item.categories?.includes(active)), randomSeed);
    else items = shufflePalettes(items, randomSeed);

    const safeQuery = query.trim().toLowerCase();
    if (safeQuery) {
      items = items.filter((item) =>
        [item.title, ...(item.categories || []), ...(item.colors || [])].join(" ").toLowerCase().includes(safeQuery),
      );
    }
    return items;
  }, [active, liked, palettes, query, randomSeed, userPalettes]);

  useEffect(() => {
    setVisibleCount(20);
  }, [active, query, randomSeed]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((current) => Math.min(current + 20, visiblePalettes.length));
        }
      },
      { rootMargin: "700px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visiblePalettes.length]);

  const displayedPalettes = visiblePalettes.slice(0, visibleCount);

  const toggleLike = (slug) => {
    setLiked((current) => {
      const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
      writeStore(FAVOURITE_PALETTES_KEY, next);
      return next;
    });
  };

  const selectCategory = (slug) => {
    setActive(slug);
    if (slug === "random") setRandomSeed(Date.now());
    window.requestAnimationFrame(() => {
      contentTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <main className="relative bg-[#f6f3ee] min-h-screen text-slate-950">
      <section className="mx-auto grid max-w-[1540px] gap-8 px-4 py-8 md:px-8 lg:grid-cols-[190px_minmax(0,1fr)] xl:pl-14">
        <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
          <div className="rounded-[1.35rem] bg-white/88 p-2.5 lg:max-h-full lg:overflow-y-auto lg:overscroll-contain">
            <div className="flex gap-2 overflow-x-auto pb-3 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0">
            {systemCategories.map((category) => {
              const Icon = SYSTEM_ICONS[category.slug] || Archive;
              return (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => {
                    selectCategory(category.slug);
                  }}
                  className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base transition lg:w-full ${
                    active === category.slug
                      ? "bg-[#f3f1ec] text-slate-950"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {category.title}
                </button>
              );
            })}
            </div>

          <div className="mt-5 hidden border-t border-slate-200 pt-4 lg:block">
            <div className="space-y-1">
              {styleCategories.map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => selectCategory(category.slug)}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                    active === category.slug
                      ? "bg-[#f3f1ec] font-black text-slate-950"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"
                  }`}
                >
                  {category.title}
                </button>
              ))}
            </div>
          </div>
          </div>
        </aside>

        <div ref={contentTopRef} className="min-w-0 scroll-mt-24">
          <header className="mb-6 overflow-hidden rounded-[1.65rem] bg-[#FCF9F7] ring-1 ring-slate-200/90">
            <div className="flex flex-col items-center text-center">
              {/* Phones: heading, then the palette window, then the copy. */}
              <div className="contents">
                <div className="order-1 flex min-w-0 flex-col items-center px-5 pt-7 md:px-7">
                <div className="inline-flex w-fit items-center gap-3 rounded-full bg-white/72 px-5 py-3 text-[12px] font-black uppercase tracking-[0.24em] text-primary ring-1 ring-primary/20">
                  <Sparkles className="h-4 w-4" />
                  Color category
                </div>
                <h1 className="tool-startup-title mx-auto mt-6 max-w-3xl text-center text-slate-950">
                  Palette rooms for every project mood.
                </h1>
                </div>

                <div className="order-3 flex min-w-0 flex-col items-center px-5 pb-7 md:px-7">
                <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-8 text-slate-600">
                  Browse 120+ curated palettes, filter by style or use case, copy CSS variables, and keep collections for websites, branding, social media, interiors, weddings, and campaigns.
                </p>
                </div>
              </div>
              <div className="order-2 w-full max-w-xl px-5 text-left md:px-7">
                <ToolMockWindow icon={Shuffle} title="Palette Browser" status="120+ palettes">
                  <div className="relative m-5 min-h-48 overflow-hidden rounded-[1.5rem] bg-white p-3">
                    {(palettes[0]?.colors || ["#113847", "#4d5164", "#a97463", "#d9977b"]).map((color, index) => (
                      <span
                        key={`${color}-${index}`}
                        className="absolute rounded-[2rem]"
                        style={{
                          background: color,
                          inset: `${12 + index * 8}% ${8 + (3 - index) * 10}% ${8 + (3 - index) * 7}% ${8 + index * 9}%`,
                          transform: `rotate(${index * 5 - 8}deg)`,
                        }}
                      />
                    ))}
                    <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-black text-slate-950 backdrop-blur">
                      Fresh palette stack
                    </span>
                  </div>
                </ToolMockWindow>
              </div>
            </div>
            <div className="mx-5 mb-5 flex h-14 items-center gap-2 rounded-2xl bg-white px-4 ring-1 ring-slate-200 md:mx-7 md:mb-7">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={query}
                type="search"
                aria-label="Search palettes"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search vintage, neon, website, wedding, #ffc12a..."
                className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400"
              />
            </div>
          </header>

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl">{activeCategory?.title || "New"} palettes</h2>
              <p className="text-sm text-slate-500">
                Showing {Math.min(displayedPalettes.length, visiblePalettes.length)} of {visiblePalettes.length} palettes
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                selectCategory("random");
              }}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-black text-white"
            >
              <Shuffle className="h-4 w-4" />
              Random
            </button>
          </div>

          {visiblePalettes.length ? (
            <>
              <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
                {displayedPalettes.map((palette) => (
                  <PaletteCard
                    key={palette.slug}
                    palette={palette}
                    liked={liked.includes(palette.slug)}
                    onLike={toggleLike}
                  />
                ))}
              </div>
              <div ref={loadMoreRef} className="mt-10 flex min-h-20 items-center justify-center">
                {displayedPalettes.length < visiblePalettes.length ? (
                  <span className="rounded-full bg-white px-5 py-3 text-sm font-black text-slate-500 shadow-sm">
                    Loading next 20 palettes...
                  </span>
                ) : (
                  <span className="rounded-full bg-white px-5 py-3 text-sm font-black text-slate-400 shadow-sm">
                    End of this colour category
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-3xl bg-white p-12 text-center">
              <Heart className="mx-auto h-10 w-10 text-slate-300" />
              <h2 className="mt-4 text-2xl">No palettes yet</h2>
              <p className="mt-2 text-sm text-slate-500">Like palettes to build your collection, or choose another category.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
