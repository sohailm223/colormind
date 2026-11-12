"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  FileImage,
  ImageDown,
  KeyRound,
  Minimize2,
  Shield,
  Sparkles,
  Palette,
} from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";

const TOOL_ICONS = {
  "image-optimizer": Sparkles,
  "image-resizer": Minimize2,
  "image-downloader": ImageDown,
  "image-converter": FileImage,
  "password-generator": KeyRound,
  filedrops: Shield,
  colorlens: Palette,
  "palette-studio": Sparkles,
  "color-palette": Palette,
};

const RELATED_ORDER = {
  "image-optimizer": [
    "image-resizer",
    "image-converter",
    "image-downloader",
    "password-generator",
    "filedrops",
    "colorlens",
    "color-palette",
  ],
  "image-resizer": [
    "image-optimizer",
    "image-converter",
    "image-downloader",
    "filedrops",
    "password-generator",
    "colorlens",
    "color-palette",
  ],
  "image-downloader": [
    "image-optimizer",
    "image-resizer",
    "image-converter",
    "filedrops",
    "password-generator",
    "colorlens",
    "color-palette",
  ],
  "image-converter": [
    "image-optimizer",
    "image-resizer",
    "image-downloader",
    "filedrops",
    "password-generator",
    "colorlens",
    "color-palette",
  ],
  "password-generator": [
    "filedrops",
    "image-optimizer",
    "image-resizer",
    "image-converter",
    "image-downloader",
    "colorlens",
    "color-palette",
  ],
  filedrops: [
    "password-generator",
    "image-downloader",
    "image-optimizer",
    "image-resizer",
    "image-converter",
    "colorlens",
    "color-palette",
  ],
  colorlens: [
    "palette-studio",
    "color-palette",
    "image-optimizer",
    "image-resizer",
    "image-converter",
    "image-downloader",
  ],
  "color-palette": [
    "palette-studio",
    "colorlens",
    "image-optimizer",
    "image-resizer",
    "image-converter",
    "image-downloader",
  ],
  "palette-studio": [
    "color-palette",
    "colorlens",
    "image-optimizer",
    "image-resizer",
    "image-converter",
  ],
};

function inferSlug(title = "") {
  const normalized = title.toLowerCase();
  if (normalized.includes("optimizer")) return "image-optimizer";
  if (normalized.includes("resizer")) return "image-resizer";
  if (normalized.includes("downloader")) return "image-downloader";
  if (normalized.includes("converter")) return "image-converter";
  if (normalized.includes("password")) return "password-generator";
  if (normalized.includes("file")) return "filedrops";
  if (normalized.includes("palette studio")) return "palette-studio";
  if (normalized.includes("palette")) return "color-palette";
  if (normalized.includes("color") || normalized.includes("colour")) return "colorlens";
  return "";
}

function DockItem({
  tool,
  mouseX,
  spring,
  distance,
  magnification,
  baseItemSize,
  onClick,
}) {
  const ref = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const Icon = TOOL_ICONS[tool.slug] || ArrowDownToLine;

  const mouseDistance = useTransform(mouseX, (value) => {
    const rect = ref.current?.getBoundingClientRect() ?? {
      x: 0,
      width: baseItemSize,
    };
    return value - rect.x - baseItemSize / 2;
  });

  const targetSize = useTransform(
    mouseDistance,
    [-distance, 0, distance],
    [baseItemSize, magnification, baseItemSize],
  );
  const size = useSpring(targetSize, spring);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      style={{ width: size, height: size }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className="group relative inline-flex shrink-0 items-center justify-center rounded-2xl bg-[#fbfaf7] text-primary outline-none transition hover:bg-white focus-visible:ring-2 focus-visible:ring-white/45"
      aria-label={`Open ${tool.name}`}
    >
      <Icon className="h-[42%] w-[42%]" />
      <AnimatePresence>
        {isHovered && (
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: -8, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute -top-12 left-1/2 z-20 w-max max-w-[190px] -translate-x-1/2 rounded-full border border-white/30 bg-slate-950 px-3 py-1.5 text-[15px] font-medium text-white"
          >
            {tool.name}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export default function RelatedToolsDock({ currentSlug, title }) {
  const router = useRouter();
  const mouseX = useMotionValue(Infinity);
  const spring = { mass: 0.1, stiffness: 150, damping: 12 };
  const baseItemSize = 52;
  const magnification = 74;
  const distance = 180;
  const resolvedSlug = currentSlug || inferSlug(title);

  const relatedTools = useMemo(() => {
    const bySlug = new Map(LIVE_TOOLS.map((tool) => [tool.slug, tool]));
    const orderedSlugs =
      RELATED_ORDER[resolvedSlug] ||
      LIVE_TOOLS.map((tool) => tool.slug).filter((slug) => slug !== resolvedSlug);
    return orderedSlugs
      .map((slug) => bySlug.get(slug))
      .filter(Boolean)
      .slice(0, 5);
  }, [resolvedSlug]);

  if (!relatedTools.length) return null;

  return (
    <div className="relative mt-16 overflow-hidden rounded-[1.75rem] bg-primary px-5 py-9 text-white md:px-10 md:py-11">
      <div className="relative mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.78fr_1fr] lg:items-center">
        <div>
          <p className="text-[15px] font-semibold uppercase tracking-[0.42em] text-white/80">
            Related tools
          </p>
          <h2 className="mt-4 max-w-lg text-3xl leading-[0.95] text-white md:text-5xl">
            Keep the workflow moving.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-white/82">
            Jump into the next useful tool with a quick dock-style shortcut.
          </p>
        </div>

        <div className="relative">
          <motion.div
            onMouseMove={({ pageX }) => mouseX.set(pageX)}
            onMouseLeave={() => mouseX.set(Infinity)}
            className="flex items-end justify-center gap-3 py-8"
            role="toolbar"
            aria-label="Related tools dock"
          >
            {relatedTools.map((tool) => (
              <DockItem
                key={tool.slug}
                tool={tool}
                mouseX={mouseX}
                spring={spring}
                distance={distance}
                magnification={magnification}
                baseItemSize={baseItemSize}
                onClick={() => router.push(tool.href)}
              />
            ))}
          </motion.div>

          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {relatedTools.map((tool, index) => (
              <button
                key={tool.slug}
                type="button"
                onClick={() => router.push(tool.href)}
                className="group inline-flex items-center gap-2 text-left text-[15px] text-white/72 transition hover:text-white"
              >
                <span className="h-px w-4 bg-white/35 transition group-hover:w-6 group-hover:bg-white" />
                <span className="text-[15px] text-white/45">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {tool.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
