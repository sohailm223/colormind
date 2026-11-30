"use client";

import { useEffect, useRef, useState } from "react";
import {
  Code2,
  Download,
  FileImage,
  Files,
  Image as ImageIcon,
  Info,
  KeyRound,
  Maximize2,
  Palette,
  RefreshCw,
  ScanEye,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";

const TOOL_INFO = {
  "image-optimizer": {
    title: "Image Optimizer",
    summary: "Compress images for faster websites and lighter pages.",
    description: "Reduce image file sizes, compare the result, and download web-ready files. The browser handles most of the workflow; server fallback is used only when needed.",
    facts: ["JPG · PNG · WebP", "10 MB per image", "Batch processing"],
    icon: ImageIcon,
  },
  "image-resizer": {
    title: "Image Resizer",
    summary: "Resize and crop images for websites, shops, and social posts.",
    description: "Set exact dimensions or start from a platform preset, adjust the crop, then export one image or a batch. Add more files without replacing the current selection.",
    facts: ["Custom dimensions", "Batch export", "JPG · PNG · WebP"],
    icon: Maximize2,
  },
  "image-downloader": {
    title: "Image Downloader",
    summary: "Find and download images from a public webpage.",
    description: "Scan a public page, preview the images it exposes, and choose which originals to download. Use assets only when you own them or have permission to use them.",
    facts: ["Public pages only", "Preview before saving", "Choose files"],
    icon: Download,
  },
  "image-converter": {
    title: "Image Converter",
    summary: "Convert common image formats for web and creative projects.",
    description: "Convert HEIC/HEIF and common image inputs to PNG, JPG, WebP, AVIF, or GIF, adjust output quality, and download a single result or a batch.",
    facts: ["PNG · JPG · WebP", "AVIF · GIF", "Batch conversion"],
    icon: RefreshCw,
  },
  "password-generator": {
    title: "Password Generator",
    summary: "Create a strong random password with rules you control.",
    description: "Choose the length and character types, generate a password in your browser, and copy it when ready. Saving to the account Vault is optional and requires sign-in.",
    facts: ["8–32 characters", "Generated in browser", "Optional account Vault"],
    icon: KeyRound,
  },
  filedrops: {
    title: "FileDrops",
    summary: "Share files through temporary links, a six-digit key, or QR code.",
    description: "FileDrops uploads files to temporary storage so recipients can download them. Drops support files up to 5 GB each, expire after the selected period, and stop after three downloads. This sharing tool is not local-only.",
    facts: ["Up to 5 GB per file", "1–7 day expiry", "3 downloads per drop"],
    icon: Files,
  },
  "code-diff-checker": {
    title: "Code Diff Checker",
    summary: "Compare two versions of code and review each change.",
    description: "Paste or upload two snippets, choose a language, and inspect additions and removals side by side. Comparisons and recent history stay in this browser.",
    facts: ["Side-by-side changes", "Runs in browser", "Local history"],
    icon: Code2,
  },
  colorlens: {
    title: "Color Name Finder",
    summary: "Find a recognised colour name from a HEX value or image.",
    description: "Look up the closest recognised colour name, inspect its colour values, or pick colours from an image.",
    facts: ["HEX · RGB · HSL", "Image colour picker", "Similarity match"],
    icon: ScanEye,
  },
  "palette-studio": {
    title: "Palette Studio",
    summary: "Build, share, and export practical colour palettes.",
    description: "Lock favourite swatches, reroll the rest, check contrast, and export colour tokens for common design and frontend workflows.",
    facts: ["WCAG contrast", "CSS · Tailwind · SCSS", "Shareable URL"],
    icon: Palette,
  },
  "color-palette": {
    title: "Color Palette Generator",
    summary: "Explore curated colour palettes for brands, websites, and campaigns.",
    description: "Browse palette collections, copy colour values, and save favourites in this browser for later inspiration.",
    facts: ["Curated collections", "Copy colour values", "Save favourites"],
    icon: Palette,
  },
  "gradient-generator": {
    title: "CSS Gradient Generator",
    summary: "Create layered CSS gradients, preview them live, and export code.",
    description: "Build linear, radial, conic, and repeating gradients with multiple layers. Animation is optional; export CSS, Tailwind, SCSS, SVG, or HTML when the design is ready.",
    facts: ["Linear · radial · conic", "Optional animation", "CSS · Tailwind · SVG"],
    icon: Sparkles,
  },
};

const SUBPAGE_META = [
  ["/color/color-contrast-checker", "Color Contrast Checker", "Check foreground and background colours for readable contrast ratios.", ["WCAG contrast", "HEX values", "Accessibility"]],
  ["/color/color-mixer", "Multi-Color Mixer", "Mix up to ten colors by percentage and compare four mixing models.", ["Up to 10 colors", "RYB · RGB · HSL · OKLab", "Shareable recipes"]],
  ["/color/image-palette-extractor", "Image Palette Extractor", "Extract a useful colour palette from an image.", ["Image colours", "Palette extraction", "Copy values"]],
  ["/color/image-color-picker", "Image Color Picker", "Pick colour values directly from an image.", ["Pick from image", "HEX · RGB", "Browser tool"]],
  ["/color/saved-palettes", "Saved Color Palettes", "Review your saved colour palettes.", ["Saved palettes", "Copy values", "Private workspace"]],
  ["/color/color-picker", "Color Picker", "Choose a colour and copy its web-ready values.", ["HEX · RGB · HSL", "Visual picker", "Copy values"]],
  ["/color/colors", "Named Colors", "Explore named colours and related shades.", ["Named colours", "Browse shades", "Colour values"]],
  ["/tools/password-generator/saved", "Saved Passwords", "Review passwords you chose to save in your account Vault.", ["Account Vault", "Encrypted records", "Sign-in required"]],
];

const ICONS_BY_TITLE = {
  "Color Contrast Checker": ShieldCheck,
  "Multi-Color Mixer": Palette,
  "Image Palette Extractor": FileImage,
  "Image Color Picker": ScanEye,
  "Saved Color Palettes": Palette,
  "Discover Colors": Sparkles,
  "Color Picker": Palette,
  "Saved Passwords": KeyRound,
};

const withIcon = (tool) => ({
  ...tool,
  icon: tool.icon || ICONS_BY_TITLE[tool.title] || FileImage,
});

export function getToolPageMeta(pathname = "") {
  if (!pathname.startsWith("/tools/") && !pathname.startsWith("/color/")) return null;
  if (pathname.startsWith("/tools/filedrops/") || pathname.startsWith("/tools/categories/")) return null;

  const conversionMatch = pathname.match(/^\/tools\/image-converter\/([a-z]+)-to-([a-z]+)$/);
  if (conversionMatch) {
    const [, input, output] = conversionMatch;
    const label = (value) => value.toUpperCase();
    return withIcon({
      title: `${label(input)} to ${label(output)} Converter`,
      summary: `Convert ${label(input)} images to ${label(output)} with this dedicated workspace.`,
      description: `This page accepts ${label(input)} files and exports ${label(output)} files.`,
      facts: [`${label(input)} input only`, `${label(output)} output`, "Batch conversion"],
      icon: RefreshCw,
    });
  }

  const subpage = SUBPAGE_META.find(([href]) => pathname === href || pathname.startsWith(`${href}/`));
  if (subpage) {
    const [, title, summary, facts] = subpage;
    return withIcon({ title, summary, description: summary, facts });
  }

  const tool = LIVE_TOOLS.find((entry) =>
    entry.slug === "image-converter"
      ? pathname.startsWith("/tools/image-converter/")
      : pathname === entry.href || pathname.startsWith(`${entry.href}/`),
  );

  return tool ? TOOL_INFO[tool.slug] || withIcon({ ...tool, description: tool.summary, facts: [] }) : null;
}

export function ToolInfoButton({ tool, className = "" }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const detailsId = `tool-info-${tool?.title?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "details"}`;
  const facts = tool?.facts || [];

  useEffect(() => {
    if (!open) return undefined;

    const closeOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (!tool) return null;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        aria-label={`About ${tool.title}`}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 text-[15px] font-semibold text-slate-600 shadow-sm transition hover:border-primary/35 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <Info className="h-4 w-4 text-primary" />
        <span>Info</span>
      </button>

      {open ? (
        <section
          id={detailsId}
          aria-label={`${tool.title} information`}
          className="absolute right-0 top-[calc(100%+0.65rem)] z-[150] w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_24px_70px_rgba(15,23,42,0.18)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold uppercase tracking-[0.2em] text-primary">At a glance</p>
              <h2 className="mt-2 text-lg font-semibold text-slate-950">{tool.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close tool information"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-[15px] leading-6 text-slate-600">{tool.description || tool.summary}</p>
          {facts.length ? (
            <ul className="mt-4 grid gap-2 border-t border-slate-100 pt-4">
              {facts.map((fact) => (
                <li key={fact} className="flex items-start gap-2 text-[15px] font-semibold leading-5 text-slate-600">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {fact}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

export default function ToolPageHeader({ pathname }) {
  const tool = getToolPageMeta(pathname);
  if (!tool || pathname === "/tools/gradient-generator") return null;

  const Icon = tool.icon || FileImage;
  const facts = tool.facts || [];

  return (
    <header data-tool-page-header className="relative z-[55] border-b border-slate-900/[0.06] bg-[#f6f3ee]/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-[64px] w-full max-w-[1300px] items-center justify-between gap-3 px-4 py-2 sm:px-5 md:gap-5 md:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-slate-900/5">
            <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold leading-tight text-slate-950">{tool.title}</p>
            <p className="mt-0.5 max-w-[65ch] truncate text-[15px] font-medium leading-tight text-slate-500">{tool.summary}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            {facts.slice(0, 2).map((fact) => (
              <span key={fact} className="inline-flex h-9 items-center rounded-full border border-slate-200/90 bg-white/75 px-3 text-[15px] font-semibold text-slate-600">
                {fact}
              </span>
            ))}
          </div>
          <ToolInfoButton tool={tool} />
        </div>
      </div>
    </header>
  );
}
