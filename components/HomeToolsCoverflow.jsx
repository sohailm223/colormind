"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Grid,
  ImageIcon,
  LayoutGrid,
  Maximize2,
  Palette,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import "swiper/css";
import SectionHeading from "@/components/ui/section-heading";

const TOOL_IMAGES = {
  "image-optimizer": "/1.webp",
  "image-resizer": "/2.webp",
  "image-downloader": "/3.webp",
  "image-converter": "/4.webp",
  "password-generator": "/5.webp",
  filedrops: "/6.webp",
  "code-diff-checker": "/7.webp",
  "palette-studio": "/1.webp",
  colorlens: "/2.webp",
  "color-palette": "/3.webp",
};

const TOOL_META = {
  "image-optimizer": {
    icon: ImageIcon,
    tags: ["Lossless WebP", "Batch Compress", "Zero Uploads"],
    badge: "Most Popular",
  },
  "image-resizer": {
    icon: Maximize2,
    tags: ["Social Presets", "Smart Crop", "Pixel Accurate"],
    badge: "Essential",
  },
  "image-downloader": {
    icon: ImageIcon,
    tags: ["URL Extractor", "Bulk Download", "Original Quality"],
    badge: "Web Utility",
  },
  "image-converter": {
    icon: ImageIcon,
    tags: ["PNG • JPG • WebP", "AVIF Support", "Fast Export"],
    badge: "Universal",
  },
  "password-generator": {
    icon: ShieldCheck,
    tags: ["High Entropy", "Zero Logs", "Custom Rules"],
    badge: "Security",
  },
  filedrops: {
    icon: Upload,
    tags: ["Expiring Links", "Private Sharing", "Self-Destruct"],
    badge: "Fast Handoff",
  },
  "code-diff-checker": {
    icon: Code2,
    tags: ["Side-by-Side", "Unified Diff", "Local Memory"],
    badge: "Developer",
  },
  "palette-studio": {
    icon: Palette,
    tags: ["WCAG Contrast", "CSS Variables", "Tailwind Export"],
    badge: "Flagship",
  },
  colorlens: {
    icon: Palette,
    tags: ["Name Identifier", "HEX • RGB • HSL", "Image Dropper"],
    badge: "Creative",
  },
  "color-palette": {
    icon: Palette,
    tags: ["Curated Palettes", "Color Harmony", "Export Ready"],
    badge: "Inspiration",
  },
};

const CATEGORIES = [
  { id: "all", label: "All Tools", count: 10 },
  { id: "Image", label: "Image Suite", count: 4 },
  { id: "Color", label: "Color Studio", count: 3 },
  { id: "Security", label: "Security & Sharing", count: 2 },
  { id: "Developer", label: "Developer Tools", count: 1 },
];

function CategoryPill({ category }) {
  const styles = {
    Image: "bg-emerald-100/70 text-emerald-800 border-emerald-200/60",
    Color: "bg-amber-100/70 text-amber-800 border-amber-200/60",
    Security: "bg-sky-100/70 text-sky-800 border-sky-200/60",
    Developer: "bg-purple-100/70 text-purple-800 border-purple-200/60",
  }[category] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ${styles}`}>
      {category}
    </span>
  );
}

function GridToolCard({ tool }) {
  const meta = TOOL_META[tool.slug] || {};
  const Icon = meta.icon || Sparkles;

  return (
    <Link
      href={tool.href}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition duration-300 group-hover:bg-primary group-hover:text-white">
            <Icon className="h-5 w-5" />
          </span>
          <div className="flex items-center gap-2">
            {meta.badge && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                {meta.badge}
              </span>
            )}
            <CategoryPill category={tool.category} />
          </div>
        </div>

        <h3 className="mt-4 font-heading text-2xl font-normal leading-tight text-slate-950 transition group-hover:text-primary">
          {tool.name}
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2 md:text-sm">
          {tool.summary}
        </p>

        {meta.tags && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {meta.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-50 px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 border border-slate-100"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-semibold text-slate-400">Free • No sign-up</span>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition group-hover:translate-x-0.5">
          Launch tool
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

function CarouselToolCard({ tool }) {
  const image = TOOL_IMAGES[tool.slug] || "/1.webp";
  const meta = TOOL_META[tool.slug] || {};
  const Icon = meta.icon || Sparkles;

  return (
    <Link
      href={tool.href}
      className="group block overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
      aria-label={`Open ${tool.name}`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Image
          src={image}
          alt={`${tool.name} preview`}
          fill
          quality={92}
          sizes="(min-width: 1536px) 340px, (min-width: 1024px) 300px, 86vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        <span className="absolute top-3 right-3">
          <CategoryPill category={tool.category} />
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <h3 className="font-heading text-xl font-normal text-slate-950 transition group-hover:text-primary">
            {tool.name}
          </h3>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
          {tool.summary}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-[11px] font-semibold text-slate-400">Browser-first</span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
            Launch
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function HomeToolsCoverflow({ tools = [] }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "carousel"
  const [swiper, setSwiper] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Filter tools based on active category and search query
  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesCategory =
        activeCategory === "all" || tool.category?.toLowerCase() === activeCategory.toLowerCase();
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        tool.name.toLowerCase().includes(query) ||
        tool.summary.toLowerCase().includes(query) ||
        tool.category?.toLowerCase().includes(query) ||
        (TOOL_META[tool.slug]?.tags || []).some((t) => t.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [tools, activeCategory, searchQuery]);

  return (
    <section id="tools-catalog" className="relative overflow-hidden bg-[#faf8f5] px-4 py-16 md:px-6 md:py-24 border-t border-black/[0.04]">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Complete Toolkit"
            icon={Sparkles}
            title="Pick the tool. {{Finish the task.}}"
            description="Browse 10 free, private utilities designed for everyday image, color, password, file sharing, and code comparison workflows."
            descriptionClassName="mt-3"
          />

          {/* View Mode Toggle (Grid vs Carousel) */}
          <div className="flex items-center gap-2 self-start md:self-end">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  viewMode === "grid"
                    ? "bg-slate-950 text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("carousel")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  viewMode === "carousel"
                    ? "bg-slate-950 text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Showcase
              </button>
            </div>
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="mt-10 flex flex-col gap-4 border-b border-slate-200/80 pb-6 md:flex-row md:items-center md:justify-between">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "border border-slate-200/80 bg-white text-slate-700 hover:border-primary/40 hover:bg-slate-50"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools (e.g. webp, hex, diff)..."
              className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pl-9 pr-8 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Tools Content: Grid or Carousel */}
        {filteredTools.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-heading text-2xl font-semibold text-slate-900">No tools found</p>
            <p className="mt-2 text-sm text-slate-500">
              No matching tools found for &quot;{searchQuery}&quot;. Try selecting another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className="mt-4 rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-primary"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View */
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <GridToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          /* Carousel Showcase Mode */
          <div className="relative mt-8">
            <div className="flex items-center justify-between pb-4">
              <span className="text-xs font-bold text-slate-500">
                Showing {filteredTools.length} tools
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => swiper?.slidePrev()}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"
                  aria-label="Previous tool"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => swiper?.slideNext()}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"
                  aria-label="Next tool"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <Swiper
              modules={[Autoplay]}
              slidesPerView={1.15}
              loop={filteredTools.length > 3}
              speed={750}
              spaceBetween={18}
              onSwiper={setSwiper}
              onSlideChange={(inst) => setActiveIndex(inst.realIndex)}
              autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
              breakpoints={{
                640: { slidesPerView: 2.15, spaceBetween: 20 },
                1024: { slidesPerView: 3.2, spaceBetween: 24 },
                1280: { slidesPerView: 3.5, spaceBetween: 28 },
              }}
              className="!overflow-visible py-2"
            >
              {filteredTools.map((tool) => (
                <SwiperSlide key={tool.slug}>
                  <CarouselToolCard tool={tool} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}

        {/* Bottom Fast Launch Strip */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-[#f4f0ea]/70 p-5 sm:flex-row sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-primary shadow-sm">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-950">Looking for a full index?</p>
              <p className="text-xs text-slate-600">Access all tools, API integrations, and developer documentation.</p>
            </div>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary"
          >
            Explore Complete Directory
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
