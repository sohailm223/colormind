"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import NextImage from "next/image";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Eye,
  Heart,
  ImagePlus,
  List,
  MoveUpRight,
  Palette,
  Search,
  Upload,
} from "lucide-react";
import {
  COLOR_LENS_STORAGE_KEYS,
  NAMED_COLOURS,
  bestTextColour,
  cleanHex,
  contrastRatio,
  getColourBySlug,
  getColourResult,
  hexToRgb,
  makeColourSlug,
  rgbToHex,
} from "@/lib/colorLens";
import { copyText } from "@/lib/clipboard";
import { trackEvent } from "@/lib/analytics";
import { rememberToolHistory } from "@/lib/toolActivity";

const MODES = [
  ["home", "Home", "/tools/colorlens"],
  ["picker", "Colour picker", "/tools/colorlens/picker"],
  ["image", "Image picker", "/tools/colorlens/image-picker"],
  ["extractor", "Palette extractor", "/tools/colorlens/palette-extractor"],
  ["contrast", "Contrast checker", "/tools/colorlens/contrast-checker"],
  ["discover", "Discover", "/tools/colorlens/discover"],
  ["saved", "Saved palettes", "/tools/colorlens/saved-palettes"],
];

/* One h1 for every color-name page used to read "See every colour by its real
   name.", including all 147 colour detail pages. These are the search-facing
   headlines now, falling back to the original line. */
const MODE_HEADLINES = {
  home: "See every colour by its real name.",
  picker: "Pick a colour and get its real name.",
  image: "Pull the colours out of any image.",
  extractor: "Extract a palette from an image.",
  contrast: "Check colour contrast before you ship.",
  discover: "Discover colour names, shades and palettes.",
  saved: "Your saved colour palettes.",
};

const PALETTE_TAGS = ["Client", "Website", "Branding", "Social Media", "Personal"];
const COLOR_PALETTE_USER_KEY = "color_palette_user_palettes_v1";
const COLOR_PALETTE_FAVOURITES_KEY = "color_palette_favourite_palettes_v1";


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

const slugifyPaletteName = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);

const clamp = (value) => Math.max(0, Math.min(255, Math.round(value)));
const mix = (hex, target, amount) => {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  return rgbToHex({
    r: a.r + (b.r - a.r) * amount,
    g: a.g + (b.g - a.g) * amount,
    b: a.b + (b.b - a.b) * amount,
  });
};

const hslToHex = (h, s, l) => {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex({ r: 255 * f(0), g: 255 * f(8), b: 255 * f(4) });
};

const rotateHue = (hex, amount) => {
  const result = getColourResult(hex);
  return hslToHex((result.hsl.h + amount + 360) % 360, result.hsl.s, result.hsl.l);
};

const makePalette = (hex, type) => {
  const base = cleanHex(hex) || "#87ae73";
  if (type === "complementary") return [base, rotateHue(base, 180), mix(base, "#ffffff", 0.35), mix(rotateHue(base, 180), "#000000", 0.15)];
  if (type === "analogous") return [rotateHue(base, -30), rotateHue(base, -15), base, rotateHue(base, 15), rotateHue(base, 30)];
  if (type === "triadic") return [base, rotateHue(base, 120), rotateHue(base, 240), mix(base, "#ffffff", 0.45)];
  if (type === "gradient") return [mix(base, "#ffffff", 0.45), mix(base, "#ffffff", 0.2), base, mix(base, "#000000", 0.22)];
  return [mix(base, "#ffffff", 0.72), mix(base, "#ffffff", 0.45), base, mix(base, "#000000", 0.25), mix(base, "#000000", 0.5)];
};

const shadeScale = (hex) => ({
  50: mix(hex, "#ffffff", 0.88),
  100: mix(hex, "#ffffff", 0.76),
  200: mix(hex, "#ffffff", 0.6),
  300: mix(hex, "#ffffff", 0.42),
  400: mix(hex, "#ffffff", 0.22),
  500: hex,
  600: mix(hex, "#000000", 0.14),
  700: mix(hex, "#000000", 0.28),
  800: mix(hex, "#000000", 0.42),
  900: mix(hex, "#000000", 0.58),
  950: mix(hex, "#000000", 0.72),
});

function CopyButton({ value, label = "Copy colour code" }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await copyText(value, "Colour value copied", {
          tool_slug: "colorlens",
          copy_type: label,
        });
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 dark:border-white/10 dark:bg-white/10 dark:text-white"
      aria-label={label}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function SavedPaletteCard({ palette }) {
  const [copied, setCopied] = useState("");
  const [activeColorIndex, setActiveColorIndex] = useState(null);
  const colours = palette.colours?.length ? palette.colours : ["#f6f3ee", "#d8ded0", "#8a9169", "#45533b"];
  const displayColours = colours.slice(0, 5);
  const css = displayColours.map((colour, index) => `--palette-${index + 1}: ${colour};`).join("\n");

  const copyColour = async (colour) => {
    await copyText(colour.toUpperCase(), "Saved palette colour copied", {
      tool_slug: "colorlens",
      copy_type: "saved_palette_hex",
    });
    setCopied(colour);
    setTimeout(() => setCopied(""), 1200);
  };

  const copyCss = async () => {
    await copyText(`:root {\n${css}\n}`, "Saved palette CSS copied", {
      tool_slug: "colorlens",
      copy_type: "saved_palette_css",
    });
    setCopied("css");
    setTimeout(() => setCopied(""), 1200);
  };

  return (
    <article className="group transition duration-300 hover:-translate-y-1">
      <div
        className="relative h-64 overflow-hidden rounded-[1.35rem]"
        onMouseLeave={() => setActiveColorIndex(null)}
        style={{
          background: `linear-gradient(135deg, ${displayColours[0]}, ${displayColours[displayColours.length - 1]})`,
        }}
      >
        <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_18%_16%,white,transparent_28%),radial-gradient(circle_at_82%_86%,black,transparent_22%)]" />
        <div className="absolute inset-0 flex opacity-100">
          {displayColours.map((colour, index) => (
            <button
              key={`${palette.id}-${colour}-${index}`}
              type="button"
              onClick={() => copyColour(colour)}
              onMouseEnter={() => setActiveColorIndex(index)}
              className="group/color relative cursor-copy overflow-hidden outline-none transition-all duration-500 ease-out"
              style={{
                background: colour,
                flexGrow: activeColorIndex === index ? 2.8 : 1,
                filter: activeColorIndex === null || activeColorIndex === index ? "saturate(1.08)" : "saturate(0.82) brightness(0.9)",
              }}
              aria-label={`Copy ${colour}`}
            >
              <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(255,255,255,0.24),transparent_38%)] opacity-0 transition duration-500 group-hover/color:opacity-100" />
              <span className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 scale-95 text-sm font-semibold text-white opacity-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] transition duration-300 group-hover/color:scale-100 group-hover/color:opacity-100">
                {copied === colour ? "Copied" : colour.toUpperCase()}
              </span>
            </button>
          ))}
        </div>
        <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1 text-[15px] font-semibold uppercase tracking-[0.16em] text-slate-700 backdrop-blur">
          {palette.tag || "saved"}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold leading-5 text-slate-950 dark:text-white">{palette.name}</p>
          <p className="mt-1 text-xs font-semibold capitalize text-slate-500 dark:text-zinc-400">{palette.visibility || "Private"}</p>
        </div>
        <button
          type="button"
          onClick={copyCss}
          className="inline-flex h-9 shrink-0 translate-y-1 items-center gap-1.5 rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary opacity-0 transition duration-300 hover:bg-primary hover:text-white group-hover:translate-y-0 group-hover:opacity-100"
          aria-label={`Copy CSS variables for ${palette.name}`}
        >
          <Copy className="h-3.5 w-3.5" />
          {copied === "css" ? "Copied" : "Copy CSS"}
        </button>
      </div>
    </article>
  );
}

function ColourResult({ hex, onSave, onFavourite }) {
  const result = useMemo(() => getColourResult(hex), [hex]);
  const named = result.best;
  const hsl = `${result.hsl.h} ${result.hsl.s}% ${result.hsl.l}%`;
  const rgb = `${result.rgb.r}, ${result.rgb.g}, ${result.rgb.b}`;
  const cmyk = `${result.cmyk.c}, ${result.cmyk.m}, ${result.cmyk.y}, ${result.cmyk.k}`;

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_28px_80px_rgba(15,23,42,0.10)] dark:bg-zinc-950">
        <div className="h-72" style={{ background: result.pickedHex }} />
        <div className="grid gap-5 p-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-zinc-400">Picked colour</p>
            <h2 className="mt-3 text-4xl text-slate-950 dark:text-white">{result.pickedHex.toUpperCase()}</h2>
            <p className="mt-3 text-sm text-slate-500 dark:text-zinc-400">This is the exact colour you selected.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-zinc-400">
              {named.exact ? "Exact named match" : "Closest recognised match"}
            </p>
            <h3 className="mt-3 text-2xl text-slate-950 dark:text-white">{named.name}</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
              Source: {named.source} · Similarity {named.similarity}%
            </p>
            <div className="mt-4 h-14 rounded-xl" style={{ background: named.hex }} />
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        {[
          ["HEX", result.pickedHex.toUpperCase()],
          ["RGB", rgb],
          ["HSL", hsl],
          ["CMYK", cmyk],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-950">
            <div>
              <p className="text-[15px] font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
              <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">{value}</p>
            </div>
            <CopyButton value={value} />
          </div>
        ))}
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => onSave(result.pickedHex)} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white dark:bg-white dark:text-slate-950">Save to palette</button>
          <button onClick={() => onFavourite(result.pickedHex)} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-950 dark:border-white/10 dark:bg-white/10 dark:text-white"><Heart className="h-4 w-4" /> Favourite</button>
        </div>
      </aside>

      <div className="lg:col-span-2">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-zinc-400">Top 5 closest recognised colour names</h3>
          <Link href="/tools/colorlens/colours" className="text-xs font-semibold uppercase tracking-[0.14em] text-primary hover:text-slate-950 dark:hover:text-white">
            All colour names
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-5">
          {result.top.map((colour) => (
            <Link key={`${colour.source}-${colour.name}`} href={`/tools/colorlens/colours/${makeColourSlug(colour.name)}`} className="overflow-hidden rounded-2xl bg-white p-3 shadow-sm transition hover:-translate-y-0.5 dark:bg-zinc-950">
              <div className="h-16 rounded-xl" style={{ background: colour.hex }} />
              <p className="mt-3 truncate text-sm font-semibold text-slate-950 dark:text-white">{colour.name}</p>
              <p className="mt-1 text-xs text-slate-500">{colour.similarity}% · {colour.source}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ImagePicker({ setHex, pickedColours, setPickedColours, onSavePalette, variant = "image" }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageName, setImageName] = useState("");
  const [zoom, setZoom] = useState(1);
  const [cursor, setCursor] = useState(null);
  const [hoverHex, setHoverHex] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showMagnifier, setShowMagnifier] = useState(true);
  const [copiedColour, setCopiedColour] = useState("");
  const [paletteCount, setPaletteCount] = useState(8);
  const [dominant, setDominant] = useState([]);
  const isExtractor = variant === "extractor";
  const sampleImages = ["/1.webp", "/2.webp", "/3.webp", "/4.webp", "/5.webp", "/6.webp"];
  const sidebarPalette = useMemo(() => {
    const source = dominant.length
      ? dominant.map((item) => item.hex)
      : pickedColours;

    return [...new Set(source.map((colour) => cleanHex(colour)).filter(Boolean))]
      .slice(0, 12)
      .map((colour) => ({
        hex: colour,
        result: getColourResult(colour),
        percentage: dominant.find((item) => item.hex === colour)?.percentage,
      }));
  }, [dominant, pickedColours]);
  const canSaveSidebarPalette = sidebarPalette.length >= 4;

  const drawImage = (nextZoom = zoom) => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    /*
     * The preview used to be forced to a 220px minimum height while the width
     * stayed at the image's natural size, so anything smaller than 220px tall
     * was drawn into a taller box and stretched — a 64x64 swatch came out
     * 64x220. Height now derives from width through the image's own aspect
     * ratio, so the preview is never distorted.
     *
     * Small images are scaled UP to fill the column instead of sitting in the
     * middle of it: a colour picker is easier to aim at when the pixels are
     * big, and smoothing is switched off past 2x so the pixels stay square and
     * a click cannot land on a colour that was blended by the scaler.
     */
    const natural = img.naturalWidth || 1;
    const naturalHeight = img.naturalHeight || 1;
    const available = Math.min(980, Math.max(320, canvas.parentElement?.clientWidth - 24 || 860));
    const fit = available / natural;
    const width = Math.max(1, Math.round(natural * fit * nextZoom));
    const height = Math.max(1, Math.round(naturalHeight * fit * nextZoom));
    canvas.width = width;
    canvas.height = height;
    ctx.imageSmoothingEnabled = fit * nextZoom <= 2;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
  };

  useEffect(() => {
    if (!imageUrl) return;
    const frame = requestAnimationFrame(() => drawImage(zoom));
    return () => cancelAnimationFrame(frame);
  }, [imageUrl, zoom]);

  useEffect(() => {
    const onResize = () => drawImage(zoom);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [zoom, imageUrl]);

  const onUpload = (files) => {
    const file = files?.[0];
    if (!file) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      imgRef.current = img;
      setImageName(file.name);
      setImageUrl(url);
      setDominant([]);
    };
    img.src = url;
  };

  const loadSampleImage = (src, index) => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setImageName(`Sample ${index + 1}`);
      setImageUrl(src);
      setDominant([]);
    };
    img.src = src;
  };

  const getCanvasColour = (event) => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.width || !canvas.height) return null;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * canvas.height);
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return null;
    const [r, g, b] = canvas.getContext("2d").getImageData(x, y, 1, 1).data;
    return rgbToHex({ r, g, b });
  };

  const pickFromCanvas = (event) => {
    const hex = getCanvasColour(event);
    if (!hex) return;
    setHex(hex);
    setPickedColours((prev) => [hex, ...prev.filter((item) => item !== hex)].slice(0, 24));
    if (isExtractor) {
      setDominant((prev) => [
        { hex, percentage: null, result: getColourResult(hex) },
        ...prev.filter((item) => item.hex !== hex),
      ].slice(0, paletteCount));
    }
  };

  const copyPickedColour = async (colour) => {
    setHex(colour);
    await copyText(colour.toUpperCase(), "Picked colour copied", {
      tool_slug: "colorlens",
      copy_type: isExtractor ? "extractor_hex" : "image_picker_hex",
    });
    setCopiedColour(colour);
    setTimeout(() => setCopiedColour(""), 1200);
  };

  const moveOnCanvas = (event) => {
    const hex = getCanvasColour(event);
    setCursor({ x: event.clientX, y: event.clientY });
    if (hex) setHoverHex(hex);
  };

  const extractPalette = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 40) {
      const r = Math.round(data[i] / 32) * 32;
      const g = Math.round(data[i + 1] / 32) * 32;
      const b = Math.round(data[i + 2] / 32) * 32;
      const key = `${clamp(r)},${clamp(g)},${clamp(b)}`;
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }
    const total = [...buckets.values()].reduce((a, b) => a + b, 0);
    const swatches = [...buckets.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, paletteCount * 2)
      .map(([key, count]) => {
        const [r, g, b] = key.split(",").map(Number);
        const hex = rgbToHex({ r, g, b });
        return { hex, percentage: Math.round((count / total) * 1000) / 10, result: getColourResult(hex) };
      })
      .filter((item, index, arr) => arr.findIndex((other) => getColourResult(other.hex).best.name === item.result.best.name) === index)
      .slice(0, paletteCount);
    setDominant(swatches);
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="rounded-[1.6rem] bg-white p-4 shadow-[0_28px_80px_rgba(15,23,42,0.10)] dark:bg-zinc-950">
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            onUpload(event.dataTransfer.files);
          }}
          className={`mb-4 flex cursor-pointer flex-col items-center justify-center rounded-[1.35rem] border border-dashed text-center transition ${
            isDragging
              ? "border-primary bg-primary/10"
              : "border-slate-300 bg-slate-50 hover:border-primary/40 hover:bg-primary/5 dark:border-white/10 dark:bg-white/5"
          } ${(isExtractor || !isExtractor) && !imageUrl ? "min-h-[520px] bg-[linear-gradient(45deg,rgba(148,163,184,0.08)_25%,transparent_25%),linear-gradient(-45deg,rgba(148,163,184,0.08)_25%,transparent_25%),linear-gradient(45deg,transparent_75%,rgba(148,163,184,0.08)_75%),linear-gradient(-45deg,transparent_75%,rgba(148,163,184,0.08)_75%)] bg-[length:28px_28px] bg-[position:0_0,0_14px,14px_-14px,-14px_0] px-6" : "min-h-36"}`}
        >
          <span className={`${!imageUrl ? "grid h-20 w-20 place-items-center rounded-full bg-white text-slate-950 shadow-xl" : ""}`}>
            <Upload className={`${!imageUrl ? "h-9 w-9" : "h-7 w-7 text-primary"}`} />
          </span>
          <span className={`${!imageUrl ? "mt-7 text-3xl" : "mt-3 text-lg"} font-semibold dark:text-white`}>
            {imageUrl ? "Replace image" : isExtractor ? "Drop an image to build a palette" : "Pick any colour from an image"}
          </span>
          <span className={`${!imageUrl ? "mt-4 max-w-sm" : "mt-1 max-w-md"} text-sm leading-6 text-slate-500`}>
            {isExtractor
              ? "Upload JPG, PNG, WebP or AVIF. We'll extract the most useful colours."
              : "Upload JPG, PNG, WebP or AVIF, then click any pixel to discover its real colour name."}
          </span>
          {!imageUrl && (
            <>
              <span className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-slate-950 px-7 text-sm font-semibold text-white">
                <ImagePlus className="h-4 w-4" />
                Choose image
              </span>
              <span className="mt-8 flex w-full max-w-lg items-center gap-3 text-xs font-semibold text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                Try a sample image
                <span className="h-px flex-1 bg-slate-200" />
              </span>
              <span className="mt-4 grid w-full max-w-xl grid-cols-3 gap-3 sm:grid-cols-6">
                {sampleImages.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      loadSampleImage(src, index);
                    }}
                    className="h-16 overflow-hidden rounded-xl bg-slate-100 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md"
                    aria-label={`Use sample image ${index + 1}`}
                  >
                    <NextImage src={src} alt={`Color sampling example ${index + 1}`} width={160} height={64} sizes="160px" className="h-full w-full object-cover" />
                  </button>
                ))}
              </span>
            </>
          )}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" className="hidden" onChange={(event) => onUpload(event.target.files)} />
        </label>
        <div className={`relative overflow-auto rounded-[1.35rem] bg-[radial-gradient(circle_at_top_left,rgba(135,174,115,0.20),transparent_32%),#eef1ec] p-3 dark:bg-black ${!imageUrl ? "hidden" : ""}`}>
          {imageUrl && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/86 px-3 py-2 text-xs font-semibold text-slate-600 backdrop-blur dark:bg-white/10 dark:text-zinc-300">
              <span className="truncate">{imageName || "Uploaded image"}</span>
              <span>{Math.round(zoom * 100)}% zoom</span>
            </div>
          )}
          {imageUrl ? (
            <canvas
              ref={canvasRef}
              onClick={pickFromCanvas}
              onMouseMove={moveOnCanvas}
              onMouseLeave={() => {
                setCursor(null);
                setHoverHex("");
              }}
              className="mx-auto cursor-crosshair rounded-xl bg-white shadow-[0_18px_50px_rgba(15,23,42,0.18)]"
            />
          ) : (
            <div className="flex min-h-[430px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/45 text-center text-slate-400 dark:border-white/10 dark:bg-white/5">
              <ImagePlus className="h-12 w-12" />
              <p className="mt-4 text-sm font-semibold">{isExtractor ? "Your palette source image will appear here." : "Your clickable image preview will appear here."}</p>
            </div>
          )}
          {showMagnifier && cursor && hoverHex && (
            <div
              className="pointer-events-none fixed z-[120] flex items-center gap-2 rounded-2xl border border-white/40 bg-slate-950/88 px-3 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur"
              style={{ left: cursor.x + 18, top: cursor.y + 18 }}
            >
              <span className="h-8 w-8 rounded-xl border border-white/30" style={{ background: hoverHex }} />
              <span>{hoverHex.toUpperCase()}</span>
            </div>
          )}
        </div>
        <div className={`mt-4 grid gap-3 rounded-[1.35rem] bg-slate-50 p-3 dark:bg-white/5 ${isExtractor ? "sm:grid-cols-[1fr_auto_auto]" : "sm:grid-cols-[1fr_auto_auto]"}`}>
          <label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-zinc-400">
            Zoom
            <input
              type="range"
              min="0.5"
              max="2.2"
              step="0.1"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="mt-2 block w-full accent-primary"
              disabled={!imageUrl}
            />
          </label>
          {isExtractor ? (
            <>
              <select value={paletteCount} onChange={(event) => setPaletteCount(Number(event.target.value))} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-white/10 dark:bg-zinc-900 dark:text-white">
                {[5, 8, 12].map((count) => <option key={count} value={count}>{count} colours</option>)}
              </select>
              <button
                onClick={extractPalette}
                disabled={!imageUrl}
                className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-black"
              >
                Extract palette
              </button>
            </>
          ) : (
            <>
              <label className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-zinc-400">
                Show magnifier
                <button
                  type="button"
                  onClick={() => setShowMagnifier((value) => !value)}
                  className={`relative h-8 w-14 rounded-full transition ${showMagnifier ? "bg-slate-950" : "bg-slate-200"}`}
                  aria-pressed={showMagnifier}
                >
                  <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${showMagnifier ? "left-7" : "left-1"}`} />
                </button>
              </label>
              <button
                type="button"
                disabled={!imageUrl}
                className="rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                Start picking
              </button>
            </>
          )}
        </div>
      </div>
      <aside className="space-y-5">
        <div className={`rounded-[1.35rem] bg-white p-5 shadow-sm dark:bg-zinc-950 ${isExtractor ? "order-2" : ""}`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="dark:text-white">Picked colours</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[15px] font-semibold text-slate-500 dark:bg-white/10">
              {pickedColours.length}
            </span>
          </div>
          {pickedColours.length ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {pickedColours.map((colour) => (
                <button
                  key={colour}
                  onClick={() => copyPickedColour(colour)}
                  className="group rounded-2xl border border-slate-200 bg-white p-2 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/5"
                  title={`Copy ${colour}`}
                >
                  <span className="block aspect-square rounded-xl shadow-inner ring-1 ring-black/10" style={{ background: colour }} />
                  <span className="mt-2 block truncate text-xs font-semibold text-slate-950 dark:text-white">
                    {getColourResult(colour).best.name}
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2 text-[15px] font-semibold text-slate-500">
                    {colour.toUpperCase()}
                    <span className="text-primary">{copiedColour === colour ? "Copied" : "Copy"}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl bg-slate-50 p-5 text-center text-sm leading-6 text-slate-500 dark:bg-white/5">
              {isExtractor && (
                <div className="mx-auto mb-4 flex h-16 w-24 items-center justify-center">
                  {["#f2f3f0", "#d8dcd1", "#aebdba"].map((colour, index) => (
                    <span key={colour} className="-ml-3 h-10 w-10 rounded-lg border border-slate-200 shadow-sm first:ml-0" style={{ background: colour, transform: `rotate(${index * 8 - 8}deg)` }} />
                  ))}
                </div>
              )}
              {isExtractor ? "Click an image to collect individual colours." : "Click the preview to collect colours from the image."}
            </div>
          )}
        </div>
        {isExtractor ? (
        <div className="rounded-[1.35rem] bg-white p-5 shadow-sm ring-1 ring-primary/20 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-3">
            <h3 className="dark:text-white">Dominant palette</h3>
            <span className="text-xs font-semibold text-slate-500">
              {sidebarPalette.length ? `${sidebarPalette.length} selected` : "How it works"}
            </span>
          </div>
          <div className="mt-5 grid grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, index) => {
              const item = sidebarPalette[index];

              return (
                <button
                  key={item?.hex || index}
                  type="button"
                  onClick={() => item && copyPickedColour(item.hex)}
                  disabled={!item}
                  className={`h-11 rounded-xl shadow-inner ring-1 transition ${
                    item
                      ? "ring-black/10 hover:-translate-y-0.5 hover:scale-105"
                      : "cursor-default bg-slate-100 ring-transparent dark:bg-white/10"
                  }`}
                  style={item ? { background: item.hex } : undefined}
                  title={item ? `Copy ${item.hex}` : "Empty palette slot"}
                />
              );
            })}
          </div>
          <div className="mt-4 space-y-2">
            {sidebarPalette.slice(0, 5).map((item, index) => (
              <button key={`${item.hex}-${index}`} onClick={() => copyPickedColour(item.hex)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 p-2 text-left transition hover:border-primary/40 hover:bg-primary/5 dark:border-white/10">
                <span className="h-12 w-12 rounded-xl" style={{ background: item.hex }} />
                <span><span className="block text-sm font-semibold dark:text-white">{item.result.best.name}</span><span className="text-xs text-slate-500">{item.hex.toUpperCase()} · {item.percentage}%</span></span>
              </button>
            ))}
            {canSaveSidebarPalette && (
              <button
                type="button"
                onClick={() => onSavePalette(sidebarPalette.map((item) => item.hex))}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white transition hover:bg-slate-950"
              >
                <Heart className="h-4 w-4" />
                Save to your palette
              </button>
            )}
            {!sidebarPalette.length && (
              isExtractor ? (
                <div className="space-y-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/5">
                  {[
                    ["1", "Upload", "Add an image to get started."],
                    ["2", "Extract", "We'll find the most dominant colours."],
                    ["3", "Save", "Save and organise your palettes."],
                  ].map(([step, title, copy]) => (
                    <div key={step} className="flex gap-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-xs font-semibold text-primary shadow-sm">{step}</span>
                      <span><span className="block font-semibold text-slate-700">{title}</span><span className="text-xs">{copy}</span></span>
                    </div>
                  ))}
                  <p className="border-t border-slate-200 pt-4 text-xs font-semibold">Duplicate colours removed automatically.</p>
                </div>
              ) : (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-500 dark:bg-white/5">
                  Upload an image, then extract 5, 8, or 12 dominant colours.
                </p>
              )
            )}
          </div>
        </div>
        ) : (
          <>
            <div className="rounded-[1.35rem] bg-white p-5 shadow-sm dark:bg-zinc-950">
              <h3 className="dark:text-white">How image picking works</h3>
              <div className="mt-5 space-y-5">
                {[
                  ["1", "Upload image", "Upload your image in JPG, PNG, WebP or AVIF format."],
                  ["2", "Click a pixel", "Click anywhere on the image to pick that exact colour."],
                  ["3", "Save your colour", "Save colours to your palette for later use."],
                ].map(([step, title, copy]) => (
                  <div key={step} className="flex gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-primary">{step}</span>
                    <span><span className="block font-semibold text-slate-800 dark:text-white">{title}</span><span className="text-sm leading-6 text-slate-500">{copy}</span></span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[1.35rem] bg-white p-5 text-sm font-semibold text-slate-500 shadow-sm dark:bg-zinc-950">
              Tip: Zoom in for precise pixel selection.
            </div>
          </>
        )}
      </aside>
    </section>
  );
}

function CompactImagePicker({ setHex }) {
  const inputRef = useRef(null);
  const canvasRef = useRef(null);
  const [imageUrl, setImageUrl] = useState("");

  const loadFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImageUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return url;
    });
  };

  const drawImage = (event) => {
    const img = event.currentTarget;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const context = canvas.getContext("2d");
    context?.drawImage(img, 0, 0);
    const data = context?.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data;
    if (data) setHex(rgbToHex({ r: data[0], g: data[1], b: data[2] }));
  };

  const pickFromImage = (event) => {
    const canvas = canvasRef.current;
    const img = event.currentTarget;
    if (!canvas) return;
    const rect = img.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * canvas.height);
    const data = canvas.getContext("2d")?.getImageData(x, y, 1, 1).data;
    if (data) setHex(rgbToHex({ r: data[0], g: data[1], b: data[2] }));
  };

  return (
    <aside className="rounded-[1.4rem] border border-slate-200 bg-white p-5 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950">
      <h3 className="text-lg dark:text-white">Pick from image</h3>
      <div className="mt-3 overflow-hidden rounded-2xl bg-slate-100">
        {imageUrl ? (
          <NextImage
            src={imageUrl}
            alt="Uploaded colour source"
            width={900}
            height={480}
            sizes="(max-width: 768px) 100vw, 420px"
            unoptimized
            onLoad={drawImage}
            onClick={pickFromImage}
            className="h-48 w-full cursor-crosshair object-cover"
          />
        ) : (
          <div className="grid h-48 place-items-center bg-[linear-gradient(135deg,#d7ddc0,#708060)] text-white">
            <ImagePlus className="h-9 w-9" />
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="hidden"
        onChange={(event) => loadFile(event.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          loadFile(event.dataTransfer.files?.[0]);
        }}
        className="mt-3 w-full rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-xs font-semibold text-slate-500 transition hover:border-primary hover:text-primary dark:border-white/10"
      >
        Drag and drop an image here<br />or click the preview to pick any pixel
      </button>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 transition hover:border-primary hover:text-primary dark:border-white/10 dark:bg-white/10 dark:text-white"
      >
        <Upload className="h-4 w-4" />
        Upload image
      </button>
    </aside>
  );
}

function PickerExperience({ hex, setHex, result, palette, onSavePalette }) {
  const rgb = `${result.rgb.r}, ${result.rgb.g}, ${result.rgb.b}`;
  const hsl = `${result.hsl.h}°, ${result.hsl.s}%, ${result.hsl.l}%`;
  const topMatches = result.top.slice(0, 3);

  return (
    <section className="mb-8 space-y-6">
      <div className="grid gap-6 xl:grid-cols-[260px_minmax(560px,1fr)_300px] xl:items-stretch">
        <aside className="rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950">
          <h3 className="text-lg dark:text-white">Pick a colour</h3>
          <input
            type="color"
            value={hex}
            onChange={(event) => setHex(event.target.value)}
            className="mt-5 h-40 w-full cursor-pointer rounded-2xl border-0 bg-transparent"
            aria-label="Pick a colour"
          />
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-white/10">
            <input
              value={hex.toUpperCase()}
              onChange={(event) => {
                const next = cleanHex(event.target.value);
                if (next) setHex(next);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm font-semibold uppercase outline-none dark:text-white"
              aria-label="HEX colour value"
            />
            <CopyButton value={hex.toUpperCase()} />
          </div>
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 text-xs font-semibold dark:border-white/10">
            <div className="flex justify-between gap-3 border-b border-slate-200 px-3 py-2 dark:border-white/10">
              <span className="text-slate-500">RGB</span>
              <span className="text-slate-900 dark:text-white">{rgb}</span>
            </div>
            <div className="flex justify-between gap-3 px-3 py-2">
              <span className="text-slate-500">HSL</span>
              <span className="text-slate-900 dark:text-white">{hsl}</span>
            </div>
          </div>
          <button className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white">
            <MoveUpRight className="h-4 w-4" />
            Find name
          </button>
        </aside>

        <div className="flex rounded-[1.5rem] border border-slate-200 bg-white p-8 shadow-[0_24px_70px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-zinc-950">
          <div className="grid w-full gap-8 md:grid-cols-[minmax(0,0.95fr)_1px_minmax(0,1.25fr)] md:items-center">
            <div className="min-w-0">
              <h2 className="text-4xl tracking-tight dark:text-white">{result.best.name}</h2>
              <p className="mt-3 text-sm font-semibold text-slate-500">Closest recognised match</p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {result.best.similarity}% similar
              </span>
            </div>
            <div className="hidden h-32 w-px bg-slate-200 dark:bg-white/10 md:block" />
            <div className="grid min-w-0 grid-cols-3 gap-4">
              {topMatches.map((match) => (
                <button key={`${match.source}-${match.name}`} onClick={() => setHex(match.hex)} className="min-w-0 text-left">
                  <span className="block aspect-square w-full rounded-xl shadow-inner" style={{ background: match.hex }} />
                  <span className="mt-3 block truncate text-xs font-semibold dark:text-white">{match.name}</span>
                  <span className="mt-1 block text-[15px] font-semibold text-slate-500">{match.hex.toUpperCase()}</span>
                  <span className="mt-1 block text-[15px] font-semibold text-primary">{match.similarity}% match</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <CompactImagePicker setHex={setHex} />
      </div>

      <div className="grid gap-5 rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950 lg:grid-cols-[160px_minmax(0,1fr)_200px] lg:items-center">
        <h3 className="text-lg dark:text-white">Build a palette</h3>
        <div className="grid grid-cols-5 gap-4">
          {palette.map((colour) => (
            <button key={colour} onClick={() => setHex(colour)} className="h-20 rounded-xl shadow-inner transition hover:-translate-y-0.5" style={{ background: colour }} title={colour} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => onSavePalette(palette)}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/50 bg-white px-4 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white dark:border-white/10 dark:bg-white/10"
        >
          <Heart className="h-4 w-4" />
          Save palette
        </button>
      </div>

      <div className="flex items-center justify-center gap-3 text-sm font-semibold">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-sm dark:bg-white/10">
          <Eye className="h-5 w-5 text-slate-950 dark:text-white" />
        </span>
        <span className="dark:text-white">High contrast</span>
        <span className="text-primary">· WCAG AA</span>
      </div>
    </section>
  );
}

function HomeOverview({ hex, result, recent, favourites, setHex }) {
  const [visionMode, setVisionMode] = useState("standard");
  const best = result.best;
  const rgb = result.rgb || { r: 0, g: 0, b: 0 };
  const hsl = result.hsl || { h: 0, s: 0, l: 0 };
  const cmyk = result.cmyk || { c: 0, m: 0, y: 0, k: 0 };
  const matches = result.top || [];
  const onColour = bestTextColour(hex);
  const contrast = contrastRatio(onColour, hex);
  const saved = [...new Set([...recent, ...favourites])].slice(0, 14);

  const codes = [
    ["HEX", hex.toUpperCase()],
    ["RGB", `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`],
    ["HSL", `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`],
    ["CMYK", `${cmyk.c} ${cmyk.m} ${cmyk.y} ${cmyk.k}`],
  ];

  return (
    /*
     * The home page used to open with six blocks — a marketing card with a
     * 285px floor and nothing in the gap, the colour, four links that repeated
     * the tab strip above, a stats band, a saved-colour strip and a contrast
     * card. A visitor could not tell where the tool was.
     *
     * It is one panel now, and the panel is the tool: the colour is the left
     * half, everything that can be said or copied about it is the right half,
     * and the closest matches sit under that where a click adopts them.
     * Everything the old blocks carried is either stated here in a line or was
     * already in the tab strip, in the h1, or below in the page copy.
     */
    <section className="mb-8 space-y-4">
      <div className="overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950">
        <div className="grid lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
          {/* ---- the colour, at the size the decision deserves ---- */}
          <div
            className="flex min-h-[240px] flex-col justify-end p-6 transition-colors duration-300 lg:min-h-[360px]"
            style={{ background: hex, color: onColour, filter: visionMode === "protanopia" ? "saturate(.45) hue-rotate(18deg)" : visionMode === "deuteranopia" ? "saturate(.5) hue-rotate(-16deg)" : visionMode === "tritanopia" ? "saturate(.55) hue-rotate(55deg)" : "none" }}
          >
            <label className="mb-auto w-fit rounded-full bg-black/10 px-3 py-2 text-xs font-semibold backdrop-blur">Vision preview <select value={visionMode} onChange={(event) => setVisionMode(event.target.value)} className="ml-2 bg-transparent outline-none"><option value="standard">Standard</option><option value="protanopia">Protanopia</option><option value="deuteranopia">Deuteranopia</option><option value="tritanopia">Tritanopia</option></select></label>
            <p className="text-[15px] font-semibold uppercase tracking-[0.24em] opacity-70">
              Colour {hex.toUpperCase()}
            </p>
            <h2 className="mt-2 text-[clamp(1.8rem,3.4vw,2.6rem)] font-normal leading-[1.02] tracking-tight">
              {best.name}
            </h2>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] opacity-75">
              {best.exact ? "Exact named match" : `${best.similarity}% similar`}
              {best.source ? ` · ${best.source}` : ""}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-black/10 px-3 text-xs font-semibold backdrop-blur transition hover:bg-black/20">
                <Palette className="h-4 w-4" />
                <span className="sr-only">Pick a colour</span>
                <input
                  type="color"
                  value={cleanHex(hex) || "#87ae73"}
                  aria-label="Pick a colour"
                  onChange={(event) => setHex(event.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                />
              </label>
              <input
                value={hex}
                aria-label="HEX value"
                onChange={(event) => {
                  const next = cleanHex(event.target.value);
                  if (next) setHex(next);
                }}
                className="h-10 w-28 rounded-full bg-black/10 px-3 text-xs font-semibold uppercase tracking-[0.08em] outline-none backdrop-blur placeholder:opacity-60"
                placeholder="#87AE73"
              />
            </div>
          </div>

          {/* ---- everything that can be said or copied about it ---- */}
          <div className="p-6 sm:p-7">
            <div className="grid gap-px overflow-hidden rounded-xl bg-slate-200 dark:bg-white/10 sm:grid-cols-2">
              {codes.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 bg-white px-4 py-3 dark:bg-zinc-950">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</p>
                    <p className="mt-0.5 truncate font-semibold text-slate-900 dark:text-white">{value}</p>
                  </div>
                  <CopyButton value={value} label={`Copy ${label}`} />
                </div>
              ))}
            </div>

            <div className="mt-6">
              <p className="text-[15px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Closest recognised names
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {matches.map((colour) => (
                  <button
                    key={`${colour.source}-${colour.name}-${colour.hex}`}
                    type="button"
                    onClick={() => setHex(colour.hex)}
                    title={`${colour.name} — ${colour.hex.toUpperCase()}`}
                    className="group inline-flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 text-xs font-semibold text-slate-700 transition hover:border-primary hover:text-primary dark:border-white/10 dark:text-zinc-200"
                  >
                    <span
                      className="h-6 w-6 rounded-full ring-1 ring-inset ring-black/10"
                      style={{ background: colour.hex }}
                    />
                    <span className="max-w-[9rem] truncate">{colour.name}</span><span className="opacity-50">ΔE {colour.deltaE}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-white/10">
              <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                Contrast on this colour {contrast.toFixed(2)}:1 —{" "}
                <Link href="/tools/colorlens/contrast-checker" className="font-semibold text-primary underline underline-offset-2">
                  {contrast >= 4.5 ? "passes" : "fails"} WCAG AA
                </Link>
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/tools/colorlens/image-picker"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-white transition hover:bg-slate-950"
                >
                  <Upload className="h-4 w-4" />
                  Upload an image
                </Link>
                <Link
                  href="/tools/colorlens/picker"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-800 transition hover:border-primary hover:text-primary dark:border-white/10 dark:text-white"
                >
                  Full picker
                  <MoveUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Only appears once the visitor has actually kept something: an empty
          "your colours" strip is furniture. */}
      {saved.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-[1.1rem] border border-slate-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-zinc-950">
          <span className="inline-flex items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            <Heart className="h-3.5 w-3.5 text-primary" />
            Your colours
          </span>
          <div className="flex flex-wrap gap-1.5">
            {saved.map((colour) => (
              /*
               * The swatch is 28px, but the button around it is 44px: a
               * global `.tool-shell button { min-height: 44px }` rule sets the
               * touch target and outranks any height utility, so the colour is
               * painted on an inner span instead of on the button itself.
               */
              <button
                key={colour}
                type="button"
                onClick={() => setHex(colour)}
                title={colour.toUpperCase()}
                aria-label={`Use ${colour.toUpperCase()}`}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full transition hover:-translate-y-0.5"
              >
                <span
                  className="block h-7 w-7 rounded-full ring-1 ring-inset ring-black/10"
                  style={{ background: colour }}
                />
              </button>
            ))}
          </div>
          <Link
            href="/tools/colorlens/saved-palettes"
            className="ml-auto text-xs font-semibold text-primary underline underline-offset-2"
          >
            Saved palettes
          </Link>
        </div>
      )}
    </section>
  );
}

export default function ColorLensTool({ mode = "home", colourSlug }) {
  const detail = colourSlug ? getColourBySlug(colourSlug) : null;
  const [hex, setHex] = useState(detail?.hex || "#87ae73");
  const [recent, setRecent] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [savedPalettes, setSavedPalettes] = useState([]);
  const [pickedColours, setPickedColours] = useState([]);
  const [paletteType, setPaletteType] = useState("analogous");
  const [paletteName, setPaletteName] = useState("Website palette");
  const [paletteTag, setPaletteTag] = useState("Website");
  const [search, setSearch] = useState("");
  const [bgHex, setBgHex] = useState("#ffffff");
  const [textHex, setTextHex] = useState("#111827");

  useEffect(() => {
    setRecent(readStore(COLOR_LENS_STORAGE_KEYS.recent));
    setFavourites(readStore(COLOR_LENS_STORAGE_KEYS.favourites));
    setSavedPalettes(readStore(COLOR_LENS_STORAGE_KEYS.palettes));
  }, []);

  useEffect(() => {
    const safe = cleanHex(hex);
    if (!safe) return;
    const next = [safe, ...recent.filter((item) => item !== safe)].slice(0, 18);
    setRecent(next);
    writeStore(COLOR_LENS_STORAGE_KEYS.recent, next);
  }, [hex]);

  const result = useMemo(() => getColourResult(hex), [hex]);
  const generatedPalette = useMemo(() => makePalette(hex, paletteType), [hex, paletteType]);
  const shades = useMemo(() => shadeScale(hex), [hex]);
  const filteredColours = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return NAMED_COLOURS.slice(0, 36);
    const exact = cleanHex(q);
    if (exact) return getColourResult(exact).top;
    return NAMED_COLOURS.filter((colour) => `${colour.name} ${colour.source}`.toLowerCase().includes(q)).slice(0, 60);
  }, [search]);

  const savePalette = (colours = generatedPalette) => {
    const safeColours = colours.map((colour) => cleanHex(colour)).filter(Boolean);
    if (!safeColours.length) return;
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const item = { id, name: paletteName, tag: paletteTag, colours: safeColours, createdAt: now, visibility: "Private" };
    const next = [item, ...savedPalettes].slice(0, 60);
    setSavedPalettes(next);
    writeStore(COLOR_LENS_STORAGE_KEYS.palettes, next);

    const paletteTitle = safeColours.length === 1
      ? `${getColourResult(safeColours[0]).best.name} Palette`
      : paletteName;
    const colorPaletteItem = {
      id,
      title: paletteTitle,
      slug: `${slugifyPaletteName(paletteTitle) || "saved-palette"}-${id.slice(0, 8)}`,
      colors: safeColours,
      categories: ["your-palettes", paletteTag.toLowerCase().replace(/\s+/g, "-")],
      likes: 0,
      publishedAt: now,
      source: "Color Name Finder",
    };
    const currentColorPalettes = readStore(COLOR_PALETTE_USER_KEY);
    writeStore(COLOR_PALETTE_USER_KEY, [colorPaletteItem, ...currentColorPalettes].slice(0, 120));
  };

  const favouriteColour = (colour) => {
    const safeColour = cleanHex(colour);
    if (!safeColour) return;
    const next = [safeColour, ...favourites.filter((item) => item !== safeColour)].slice(0, 50);
    setFavourites(next);
    writeStore(COLOR_LENS_STORAGE_KEYS.favourites, next);

    const name = getColourResult(safeColour).best.name;
    const slug = `favourite-${slugifyPaletteName(name) || safeColour.replace("#", "")}`;
    const currentColorPalettes = readStore(COLOR_PALETTE_USER_KEY);
    const paletteItem = {
      id: slug,
      title: `${name} Favourite`,
      slug,
      colors: [safeColour],
      categories: ["your-palettes", "favourites"],
      likes: 0,
      publishedAt: new Date().toISOString(),
      source: "Color Name Finder",
    };
    const withoutDuplicate = currentColorPalettes.filter((item) => item.slug !== slug);
    writeStore(COLOR_PALETTE_USER_KEY, [paletteItem, ...withoutDuplicate].slice(0, 120));

    const currentFavourites = readStore(COLOR_PALETTE_FAVOURITES_KEY);
    writeStore(COLOR_PALETTE_FAVOURITES_KEY, [slug, ...currentFavourites.filter((item) => item !== slug)].slice(0, 200));
  };

  const exportPalette = (format, colours = generatedPalette) => {
    const rows = colours.map((colour, index) => ({ name: getColourResult(colour).best.name, hex: colour, index: index + 1 }));
    let content = "";
    let type = "text/plain";
    let ext = format;
    if (format === "css") content = `:root {\n${rows.map((row) => `  --color-${row.index}: ${row.hex};`).join("\n")}\n}`;
    if (format === "json") { content = JSON.stringify(rows, null, 2); type = "application/json"; }
    if (format === "csv") { content = `name,hex\n${rows.map((row) => `"${row.name}",${row.hex}`).join("\n")}`; type = "text/csv"; }
    if (format === "pdf") { content = `PixHolm Color Palette\n\n${rows.map((row) => `${row.name}: ${row.hex}`).join("\n")}`; ext = "txt"; }
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `color-name-finder-palette.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
    rememberToolHistory("colorlens", {
      label: "Exported color palette",
      colors: colours,
      format,
    });
    trackEvent("tool_result_downloaded", {
      tool_slug: "colorlens",
      file_count: 1,
      output_format: format,
    });
  };

  const contrast = contrastRatio(textHex, bgHex);
  const recommended = bestTextColour(bgHex);

  return (
    <main>
      <div className="relative min-h-screen bg-[#f6f3ee] px-4 pb-20 pt-4 text-slate-950 transition dark:bg-[#080807] md:px-6">
        <section className="mx-auto max-w-[1300px]">
          <h1 className="sr-only dark:text-white">
            {detail
              ? `${detail.name} colour codes, shades and palettes.`
              : MODE_HEADLINES[mode] || MODE_HEADLINES.home}
          </h1>
          <nav className="sticky top-0 z-30 -mx-4 flex gap-2 overflow-x-auto bg-[#f6f3ee]/95 px-4 py-3 shadow-[0_10px_30px_rgba(15,23,42,0.04)] backdrop-blur md:-mx-6 md:px-6">
            {MODES.map(([key, label, href]) => (
              <Link key={key} href={href} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === key ? "bg-slate-950 text-white dark:bg-white dark:text-black" : "bg-white text-slate-600 hover:text-slate-950 dark:bg-white/10 dark:text-zinc-300"}`}>{label}</Link>
            ))}
          </nav>

          {mode === "home" && (
            <HomeOverview hex={hex} result={result} recent={recent} favourites={favourites} setHex={setHex} />
          )}

          {mode === "picker" && (
            <PickerExperience
              hex={hex}
              setHex={setHex}
              result={result}
              palette={generatedPalette}
              onSavePalette={savePalette}
            />
          )}

          {mode === "detail" && (
            <section className="mb-8 grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
              <div className="rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950">
                <label className="text-sm font-semibold dark:text-white">Pick a colour</label>
                <input type="color" value={hex} aria-label="Pick a colour" onChange={(event) => setHex(event.target.value)} className="mt-5 h-40 w-full cursor-pointer rounded-2xl border-0 bg-transparent" />
                <label className="mt-5 block text-sm font-semibold dark:text-white">HEX</label>
                <input value={hex} onChange={(event) => cleanHex(event.target.value) && setHex(cleanHex(event.target.value))} className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-semibold uppercase outline-none dark:border-white/10 dark:bg-white/10 dark:text-white" />
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {recent.slice(0, 9).map((colour) => <button key={colour} onClick={() => setHex(colour)} className="h-10 rounded-xl" style={{ background: colour }} title={colour} />)}
                </div>
              </div>
              <ColourResult hex={hex} onSave={(colour) => savePalette([colour])} onFavourite={favouriteColour} />
            </section>
          )}

          {(mode === "image" || mode === "extractor") && (
            <div className="mb-8 rounded-[1.4rem] border border-slate-200 bg-white p-5 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950">
              <ImagePicker
                setHex={setHex}
                pickedColours={pickedColours}
                setPickedColours={setPickedColours}
                onSavePalette={savePalette}
                variant={mode === "extractor" ? "extractor" : "image"}
              />
            </div>
          )}

          {mode === "extractor" && (
            <section className="mb-8 rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Palette tools</p>
                  <h2 className="mt-2 text-3xl dark:text-white">Create palettes from selected colours</h2>
                </div>
                <select value={paletteType} onChange={(event) => setPaletteType(event.target.value)} className="h-11 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold dark:border-white/10 dark:bg-white/10 dark:text-white">
                  {["analogous", "complementary", "triadic", "monochromatic", "gradient"].map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div className="mt-6 grid overflow-hidden rounded-[1.5rem] md:grid-cols-5">
                {generatedPalette.map((colour) => <button key={colour} onClick={() => setHex(colour)} className="min-h-32 p-4 text-left" style={{ background: colour, color: bestTextColour(colour) }}><span className="text-sm font-semibold">{getColourResult(colour).best.name}</span><span className="mt-1 block text-xs">{colour.toUpperCase()}</span></button>)}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <input value={paletteName} aria-label="Palette name" placeholder="Palette name" maxLength={60} onChange={(event) => setPaletteName(event.target.value)} className="h-11 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold dark:border-white/10 dark:bg-white/10 dark:text-white" />
                <select value={paletteTag} aria-label="Palette tag" onChange={(event) => setPaletteTag(event.target.value)} className="h-11 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold dark:border-white/10 dark:bg-white/10 dark:text-white">{PALETTE_TAGS.map((tag) => <option key={tag}>{tag}</option>)}</select>
                <button onClick={() => savePalette()} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Save palette</button>
                {["css", "json", "csv", "pdf"].map((format) => <button key={format} onClick={() => exportPalette(format)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold dark:border-white/10 dark:bg-white/10 dark:text-white">Download {format.toUpperCase()}</button>)}
              </div>
              <div className="mt-6 grid grid-cols-6 gap-1 md:grid-cols-11">
                {Object.entries(shades).map(([key, colour]) => <button key={key} onClick={() => setHex(colour)} className="h-16 rounded-xl text-[15px] font-semibold" style={{ background: colour, color: bestTextColour(colour) }}>{key}</button>)}
              </div>
            </section>
          )}

          {mode === "contrast" && (
            <section className="mb-8 grid gap-6 rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950 lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Accessibility tools</p>
                <h2 className="mt-2 text-3xl dark:text-white">Check contrast</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <label className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold dark:border-white/10 dark:bg-white/5 dark:text-white">Text <input type="color" value={textHex} onChange={(e) => setTextHex(e.target.value)} className="mt-3 h-20 w-full cursor-pointer rounded-xl border-0 bg-transparent" /></label>
                  <label className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold dark:border-white/10 dark:bg-white/5 dark:text-white">Background <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="mt-3 h-20 w-full cursor-pointer rounded-xl border-0 bg-transparent" /></label>
                </div>
                <p className="mt-4 text-sm text-slate-500">Recommended text colour: <strong style={{ color: recommended }}>{recommended}</strong></p>
              </div>
              <div className="rounded-[1.5rem] p-10 shadow-inner" style={{ background: bgHex, color: textHex }}>
                <p className="text-5xl font-semibold">Aa</p>
                <p className="mt-4 text-xl font-semibold">Ratio {contrast}:1</p>
                <p className="mt-3 text-sm">Normal text {contrast >= 4.5 ? "passes" : "fails"} WCAG AA. Large text {contrast >= 3 ? "passes" : "fails"} WCAG AA.</p>
                <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
                  {["Protanopia", "Deuteranopia", "Tritanopia"].map((item) => <span key={item} className="rounded-full bg-white/20 px-3 py-1">{item} preview ready</span>)}
                </div>
              </div>
            </section>
          )}

          {mode === "discover" && (
            <section className="mb-8 rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-zinc-950">
              <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                <Search className="h-5 w-5 text-slate-400" />
                <input value={search} type="search" aria-label="Search colours" onChange={(event) => setSearch(event.target.value)} placeholder="Search by colour name, HEX, or keyword: sage green, royal blue, warm beige" className="w-full bg-transparent text-sm font-semibold outline-none dark:text-white" />
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {filteredColours.map((colour) => <Link key={`${colour.source}-${colour.name}`} href={`/tools/colorlens/colours/${makeColourSlug(colour.name)}`} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-white/10 dark:bg-white/5"><div className="h-28 rounded-xl shadow-inner" style={{ background: colour.hex }} /><p className="mt-3 font-semibold dark:text-white">{colour.name}</p><p className="text-xs text-slate-500">{colour.hex.toUpperCase()} · {colour.source}</p></Link>)}
              </div>
            </section>
          )}

          {mode === "saved" && (
            <section>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Your palette</p>
                  <h2 className="mt-2 text-4xl text-slate-950 dark:text-white">Saved palettes and folders</h2>
                </div>
                <p className="max-w-sm text-sm font-semibold leading-6 text-slate-500 dark:text-zinc-400">
                  Hover a palette to inspect colours. Click any colour to copy it, or copy the full CSS set.
                </p>
              </div>
              <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                {savedPalettes.map((palette) => (
                  <SavedPaletteCard key={palette.id} palette={palette} />
                ))}
                {!savedPalettes.length && (
                  <div className="rounded-[1.35rem] border border-dashed border-slate-300 bg-white/50 p-8 text-sm font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400">
                    No saved palettes yet. Save a palette above to keep it in this browser.
                  </div>
                )}
              </div>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
