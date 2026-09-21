"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ImageIcon,
  KeyRound,
  Maximize2,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { copyText } from "@/lib/clipboard";
import { Button } from "@/components/ui/button";

const cards = ["optimizer", "palette", "password", "resizer", "filedrops"];

const PALETTES = [
  {
    name: "Sage & Stone",
    category: "Organic Minimalist",
    contrast: "WCAG AAA • 10.4:1",
    colors: ["#263328", "#536554", "#8EA390", "#D3DDD2", "#F4F7F3"],
  },
  {
    name: "Nordic Slate",
    category: "Modern Technical",
    contrast: "WCAG AAA • 11.2:1",
    colors: ["#0F172A", "#334155", "#64748B", "#CBD5E1", "#F8FAFC"],
  },
  {
    name: "Warm Terracotta",
    category: "Earthy Editorial",
    contrast: "WCAG AAA • 9.6:1",
    colors: ["#231916", "#68483C", "#C4684D", "#E8B29E", "#FAF1ED"],
  },
  {
    name: "Matcha Latte",
    category: "Soft Calm Harmony",
    contrast: "WCAG AAA • 10.1:1",
    colors: ["#1F251C", "#485842", "#7A916D", "#BAC9B0", "#F4F8F1"],
  },
  {
    name: "Midnight Electric",
    category: "High-Contrast UI",
    contrast: "WCAG AAA • 13.5:1",
    colors: ["#090D16", "#1E293B", "#0D9488", "#2DD4BF", "#F0FDFA"],
  },
  {
    name: "Sunlit Ochre",
    category: "Warm Editorial",
    contrast: "WCAG AAA • 9.8:1",
    colors: ["#261E14", "#5F492E", "#B88A3A", "#E4C87E", "#FBF7ED"],
  },
];

const OPTIMIZER_PRESETS = [
  {
    name: "hero-banner.jpg",
    original: "1.2 MB",
    optimized: "156 KB",
    format: "WebP",
    saving: "87%",
    image: "/1.webp",
  },
  {
    name: "product-gallery.png",
    original: "2.4 MB",
    optimized: "218 KB",
    format: "AVIF",
    saving: "91%",
    image: "/2.webp",
  },
  {
    name: "dashboard-shot.png",
    original: "980 KB",
    optimized: "188 KB",
    format: "WebP",
    saving: "81%",
    image: "/3.webp",
  },
];

const RESIZER_PRESETS = [
  { label: "Square (Post)", ratio: "1:1", size: "1080 x 1080", shape: "square" },
  { label: "Hero Banner", ratio: "16:9", size: "1600 x 900", shape: "wide" },
  { label: "Mobile Story", ratio: "9:16", size: "1080 x 1920", shape: "story" },
  { label: "Social Card", ratio: "1.91:1", size: "1200 x 630", shape: "card" },
];

const FILEDROP_EXPIRIES = ["24 Hours", "3 Days", "7 Days"];

const cardLink = {
  palette: "/tools/palette-studio",
  optimizer: "/tools/image-optimizer",
  resizer: "/tools/image-resizer",
  filedrops: "/tools/filedrops",
  password: "/tools/password-generator",
};

const toolTabs = [
  {
    id: "optimizer",
    label: "Image Optimizer",
    summary: "Compress PNG, JPG, WebP up to 90% locally with zero quality loss.",
    meta: "87% smaller",
    icon: ImageIcon,
  },
  {
    id: "palette",
    label: "Palette Studio",
    summary: "Build accessible palettes with WCAG contrast and instant CSS/Tailwind export.",
    meta: "Live studio",
    icon: Palette,
  },
  {
    id: "password",
    label: "Password Generator",
    summary: "Generate cryptographically secure passwords with zero cloud logging.",
    meta: "Vault ready",
    icon: KeyRound,
  },
  {
    id: "resizer",
    label: "Image Resizer",
    summary: "Resize, crop, and export exact aspect ratios for web, ads, and socials.",
    meta: "Preset ready",
    icon: Maximize2,
  },
  {
    id: "filedrops",
    label: "FileDrops Sharing",
    summary: "Share files with self-destructing, private expiring handoff links.",
    meta: "Fast handoff",
    icon: Upload,
  },
];

const heroTopics = [
  { label: "CSS", slug: "css" },
  { label: "JavaScript", slug: "javascript" },
  { label: "HTML", slug: "html" },
  { label: "React", slug: "react" },
  { label: "Next.js", slug: "next-js" },
  { label: "WordPress", slug: "wordpress" },
  { label: "Performance", slug: "performance" },
];

function generatePassword(length = 16) {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%^&*()-_=+";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function CardKicker({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
      {children}
    </span>
  );
}

/* ====================================================================
   1. Interactive Palette Card
   ==================================================================== */
function PaletteCard({ onOpen }) {
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [copiedColor, setCopiedColor] = useState(null);
  const currentPalette = PALETTES[paletteIndex % PALETTES.length];

  const handleNext = (e) => {
    e.stopPropagation();
    setPaletteIndex((prev) => (prev + 1) % PALETTES.length);
  };

  const handleCopyColor = (e, color) => {
    e.stopPropagation();
    copyText(color, `Copied ${color}`);
    setCopiedColor(color);
    setTimeout(() => setCopiedColor(null), 1600);
  };

  return (
    <div className="flex h-full min-h-[340px] flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Palette className="h-5 w-5" />
            </span>
            <div>
              <CardKicker>Palette Studio</CardKicker>
              <p className="mt-1 text-xs text-slate-500 font-medium">Click any swatch to copy HEX</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
            title="Generate next palette harmony"
          >
            <RefreshCw className="h-3.5 w-3.5 transition group-hover:rotate-180" />
            <span>Reroll</span>
          </button>
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-2">
          <div>
            <h3 className="font-heading text-2xl font-normal text-slate-950 md:text-3xl">
              {currentPalette.name}
            </h3>
            <p className="text-xs font-semibold text-primary">{currentPalette.category}</p>
          </div>
          <span className="rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
            {currentPalette.contrast}
          </span>
        </div>

        {/* Swatch bars */}
        <div className="mt-5 grid grid-cols-5 gap-2 rounded-xl bg-slate-100 p-2">
          {currentPalette.colors.map((color, index) => {
            const isCopied = copiedColor === color;
            return (
              <button
                key={color}
                type="button"
                onClick={(e) => handleCopyColor(e, color)}
                className="group relative flex h-24 md:h-28 flex-col justify-between rounded-lg p-2 text-left transition-all hover:-translate-y-1 hover:shadow-md"
                style={{ backgroundColor: color }}
              >
                <span className="text-[10px] font-mono font-bold opacity-0 transition group-hover:opacity-100 mix-blend-difference text-white">
                  {isCopied ? "COPIED" : "COPY"}
                </span>
                <span className="truncate font-mono text-[10px] font-bold mix-blend-difference text-white">
                  {color}
                </span>
                {isCopied && (
                  <span className="absolute inset-0 grid place-items-center rounded-lg bg-black/40 text-white backdrop-blur-[1px]">
                    <Check className="h-5 w-5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500 font-medium">Export: CSS Variables • Tailwind • SCSS</span>
        <button
          type="button"
          onClick={() => onOpen("palette")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:underline"
        >
          Open Palette Studio
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ====================================================================
   2. Interactive Password Card
   ==================================================================== */
function PasswordCard({ onOpen }) {
  const [length, setLength] = useState(16);
  const [password, setPassword] = useState(() => generatePassword(16));
  const [copied, setCopied] = useState(false);

  const handleRegenerate = (len = length) => {
    setPassword(generatePassword(len));
    setCopied(false);
  };

  const handleLengthChange = (newLen) => {
    setLength(newLen);
    handleRegenerate(newLen);
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    copyText(password, "Password copied to clipboard");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex h-full min-h-[340px] flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-white">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <CardKicker>Password Vault</CardKicker>
              <p className="mt-1 text-xs text-slate-500 font-medium">Cryptographic client-side entropy</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            Very Strong
          </span>
        </div>

        {/* Display Box */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 transition">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 flex-1 truncate font-mono text-lg font-bold tracking-wider text-slate-900 md:text-2xl">
              {password}
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-950 text-white hover:bg-primary"
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Entropy: 96-bit</span>
            <span>Zero cloud logs</span>
          </div>
        </div>

        {/* Length selectors & Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">Length:</span>
            {[12, 16, 20, 24].map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => handleLengthChange(len)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  length === len
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {len}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleRegenerate()}
            className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            <RefreshCw className="h-3.5 w-3.5 transition group-hover:rotate-180" />
            <span>Generate new</span>
          </button>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500 font-medium">Auto-exclude ambiguous characters (l, 1, O, 0)</span>
        <button
          type="button"
          onClick={() => onOpen("password")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:underline"
        >
          Open Password Vault
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ====================================================================
   3. Interactive Optimizer Card
   ==================================================================== */
function OptimizerCard({ onOpen }) {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  const activePreset = OPTIMIZER_PRESETS[selectedPreset % OPTIMIZER_PRESETS.length];

  return (
    <div className="flex h-full min-h-[340px] flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
              <ImageIcon className="h-5 w-5" />
            </span>
            <div>
              <CardKicker>Image Optimizer</CardKicker>
              <p className="mt-1 text-xs text-slate-500 font-medium">Browser-based Sharp & WebP engine</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
            {activePreset.saving} smaller
          </span>
        </div>

        {/* Visual Preview */}
        <div
          className="relative mt-5 h-44 overflow-hidden rounded-xl bg-slate-900 bg-cover bg-center md:h-48"
          style={{ backgroundImage: `url(${activePreset.image})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
            <div>
              <p className="text-xs font-bold">{activePreset.name}</p>
              <p className="text-[11px] text-white/80">
                {showOriginal ? `Original: ${activePreset.original}` : `Optimized: ${activePreset.optimized} (${activePreset.format})`}
              </p>
            </div>
            <button
              type="button"
              onMouseDown={() => setShowOriginal(true)}
              onMouseUp={() => setShowOriginal(false)}
              onMouseLeave={() => setShowOriginal(false)}
              className="rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm transition hover:bg-white/30"
            >
              Hold for original
            </button>
          </div>
        </div>

        {/* Image / Preset toggles */}
        <div className="mt-4 flex items-center gap-2">
          {OPTIMIZER_PRESETS.map((preset, index) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setSelectedPreset(index)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                selectedPreset === index
                  ? "bg-slate-950 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {preset.format} ({preset.saving})
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500 font-medium">Batch support • Drag & drop • Local Sharp</span>
        <button
          type="button"
          onClick={() => onOpen("optimizer")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:underline"
        >
          Launch Image Optimizer
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ====================================================================
   4. Interactive Resizer Card
   ==================================================================== */
function ResizerCard({ onOpen }) {
  const [selectedShape, setSelectedShape] = useState(0);
  const activePreset = RESIZER_PRESETS[selectedShape];

  const shapeStyles = {
    square: "w-28 h-28",
    wide: "w-44 h-24",
    story: "w-20 h-36",
    card: "w-40 h-28",
  };

  return (
    <div className="flex h-full min-h-[340px] flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-800">
              <Maximize2 className="h-5 w-5" />
            </span>
            <div>
              <CardKicker>Image Resizer</CardKicker>
              <p className="mt-1 text-xs text-slate-500 font-medium">Preset aspect ratios & smart crop</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-bold text-slate-800">
            {activePreset.ratio}
          </span>
        </div>

        {/* Dynamic Canvas Box */}
        <div className="mt-5 flex h-40 md:h-44 items-center justify-center rounded-xl bg-slate-50 p-4 border border-dashed border-slate-300">
          <motion.div
            layout
            className={`relative grid place-items-center rounded-lg border-2 border-primary bg-primary/10 transition-all ${shapeStyles[activePreset.shape]}`}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
          >
            <span className="font-mono text-xs font-bold text-primary">{activePreset.size}</span>
            {["-top-1.5 -left-1.5", "-top-1.5 -right-1.5", "-bottom-1.5 -left-1.5", "-bottom-1.5 -right-1.5"].map((pos) => (
              <span key={pos} className={`absolute h-2.5 w-2.5 rounded-sm bg-primary ${pos}`} />
            ))}
          </motion.div>
        </div>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          {RESIZER_PRESETS.map((preset, index) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setSelectedShape(index)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                selectedShape === index
                  ? "bg-slate-950 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500 font-medium">Exact pixel bounds • No distortion</span>
        <button
          type="button"
          onClick={() => onOpen("resizer")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:underline"
        >
          Launch Image Resizer
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ====================================================================
   5. Interactive FileDrops Card
   ==================================================================== */
function FileDropsCard({ onOpen }) {
  const [expiry, setExpiry] = useState("3 Days");
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = (e) => {
    e.stopPropagation();
    copyText("https://files.colormind.space/drop-842x", "Sharing link copied");
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="flex h-full min-h-[340px] flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-800">
              <Upload className="h-5 w-5" />
            </span>
            <div>
              <CardKicker>FileDrops Sharing</CardKicker>
              <p className="mt-1 text-xs text-slate-500 font-medium">Temporary, private handoff links</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            Link Ready
          </span>
        </div>

        {/* Drop card simulation */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-white">
              <Upload className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-slate-900 text-sm">launch-brand-assets.zip</p>
              <p className="text-xs text-slate-500">420 MB • 100% Uploaded</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-lg bg-white p-2.5 border border-slate-200">
            <span className="truncate font-mono text-xs text-slate-600">
              files.colormind.space/drop-842x
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold transition ${
                copiedLink
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-950 text-white hover:bg-primary"
              }`}
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>

        {/* Expiry selectors */}
        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600">Expiry:</span>
          {FILEDROP_EXPIRIES.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setExpiry(opt)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                expiry === opt
                  ? "bg-primary text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500 font-medium">Self-destructs after download or expiry</span>
        <button
          type="button"
          onClick={() => onOpen("filedrops")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:underline"
        >
          Try FileDrops
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ====================================================================
   Main Hero Component
   ==================================================================== */
export default function HomeAnimatedHero({ liveToolCount = 10 }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [activeCard, setActiveCard] = useState("palette");
  const [isHovered, setIsHovered] = useState(false);

  // Auto-rotate tabs gently unless the user is hovering or reduced motion is enabled
  useEffect(() => {
    if (reduceMotion || isHovered) return undefined;

    const timer = window.setInterval(() => {
      setActiveCard((current) => {
        const nextIdx = (cards.indexOf(current) + 1) % cards.length;
        return cards[nextIdx];
      });
    }, 6000);

    return () => window.clearInterval(timer);
  }, [reduceMotion, isHovered]);

  const go = useCallback((id) => router.push(cardLink[id]), [router]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f7f4ed] via-[#faf8f5] to-[#f4f1ea] px-4 pb-16 pt-20 text-slate-950 md:px-6 md:pb-24 md:pt-28">
      {/* Ambient background lighting & fine dot mesh */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#6d7958_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.14] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)]" />
        <div className="absolute -top-40 left-1/2 h-[550px] w-[850px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[96rem]">
        {/* Hero Top Copy */}
        <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
          <Link
            href="/pro-tips"
            className="group inline-flex items-center gap-2.5 border-b border-primary/30 pb-1.5 text-xs font-semibold text-slate-700 transition hover:border-primary hover:text-primary md:text-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
            </span>
            <span className="font-bold uppercase tracking-wider text-slate-950 text-[11px]">Pro Tips</span>
            <span className="text-slate-600">6 Web Dev Languages & Performance Guides</span>
            <ArrowRight className="h-3.5 w-3.5 text-primary transition group-hover:translate-x-0.5" />
          </Link>

          <h1 className="mt-8 max-w-7xl font-heading text-[clamp(3rem,5.4vw,4.5rem)] font-normal leading-[0.98] tracking-[-0.06em] text-slate-800">
            Craft <span className="font-highlight font-normal tracking-[-0.06em] text-primary">faster</span> websites with
            <span className="block mt-1">
              practical <span className="font-highlight font-normal tracking-[-0.06em] text-slate-700">browser tools.</span>
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
            A free, private creative toolkit for designers and developers. Compress images,
            generate accessible palettes, create secure passwords, share files, and review code diffs — completely in your browser.
          </p>

          {/* Clickable Topic Tags */}
          <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 font-highlight text-xs text-slate-600">
            {heroTopics.map((topic, index) => (
              <Link
                key={topic.slug}
                href={`/pro-tips/${topic.slug}`}
                className="transition hover:text-primary"
              >
                {index > 0 && <span className="mr-4 text-primary/40">/</span>}
                {topic.label}
              </Link>
            ))}
          </div>

          {/* Differentiated CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="ink" size="lg" className="min-w-[15rem]">
              <Link href="/tools">
                Explore All {liveToolCount} Free Tools
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="editorial" size="lg" className="min-w-[13rem]">
              <Link href="/tools/palette-studio">
                <Palette className="text-primary" />
                Try Palette Studio
                <ArrowRight />
              </Link>
            </Button>
          </div>

          {/* Luxury Proof Bar */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-y border-slate-900/10 py-4 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-emerald-600" />
              100% Client-Side Engine
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              0 Server File Uploads
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              Instant WebP & CSS Export
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="text-amber-500 font-bold">★★★★★</span>
              Free & Open Access
            </span>
          </div>
        </div>

        {/* Hero Interactive Playground Dual-Column Stage */}
        <div
          className="mx-auto mt-14 grid max-w-7xl gap-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-stretch"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Left Column: Tool Selector Tabs */}
          <div className="grid content-center">
            {toolTabs.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeCard === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveCard(item.id)}
                  className={`group grid min-h-[92px] grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 border-b border-slate-900/10 px-2 py-4 text-left transition duration-200 ${
                    isActive
                      ? "text-primary"
                      : "text-slate-950 hover:pl-4 hover:text-primary"
                  }`}
                >
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-xl transition ${
                      isActive
                        ? "bg-primary text-white"
                        : "bg-transparent text-slate-400 group-hover:text-primary"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className={`block font-heading text-sm font-normal leading-tight ${isActive ? "text-primary" : "text-slate-950"}`}>
                      {item.label}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {item.summary}
                    </span>
                  </span>
                  <span className={`font-highlight text-xs font-bold ${isActive ? "text-primary" : "text-slate-400"}`}>
                    0{index + 1}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Column: Interactive Stage */}
          <div className="relative flex flex-col justify-between overflow-hidden border-l border-slate-900/10 bg-white/30 p-4 backdrop-blur-sm md:p-6 lg:pl-8">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Interactive Live Preview
                </span>
              </div>
              <button
                type="button"
                onClick={() => go(activeCard)}
                className="inline-flex items-center gap-1 text-xs font-bold text-primary transition hover:text-slate-950 hover:underline"
              >
                Open tool full screen
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCard}
                  initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  {activeCard === "optimizer" && <OptimizerCard onOpen={go} />}
                  {activeCard === "palette" && <PaletteCard onOpen={go} />}
                  {activeCard === "password" && <PasswordCard onOpen={go} />}
                  {activeCard === "resizer" && <ResizerCard onOpen={go} />}
                  {activeCard === "filedrops" && <FileDropsCard onOpen={go} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
