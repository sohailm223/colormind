"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  Eye,
  FileCheck,
  Globe2,
  ImageIcon,
  KeyRound,
  Layers,
  Leaf,
  Maximize2,
  Palette,
  Server,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  Zap,
} from "lucide-react";
import { urlForImage } from "@/lib/sanity/image";
import HomeFaqAccordion from "@/components/HomeFaqAccordion";
import HomeTestimonialsSlider from "@/components/HomeTestimonialsSlider";
import { TOOL_TESTIMONIALS } from "@/data/toolTestimonials";
import { copyText } from "@/lib/clipboard";
import SectionHeading from "@/components/ui/section-heading";
import "swiper/css";

const isLocalImageUrl = (url) => typeof url === "string" && url.startsWith("/");

const resolveBlogImage = (image) =>
  (isLocalImageUrl(image?.url) && image.url) ||
  urlForImage(image)?.width(900).height(640).quality(90).url() ||
  image?.asset?.url ||
  image?.url ||
  image?._upload?.previewImage ||
  "/optimizer-og.png";

const faqs = [
  ["Is ColorMind free to use?", "Yes. Every core tool is 100% free with no sign-up or credit card required for everyday browser-first workflows."],
  ["Do I need an account to use the tools?", "No account is required. Sign-in is completely optional and only used for cloud-syncing palettes and personal password vaults."],
  ["Are my uploaded files private?", "Image optimization, color extraction, and code comparisons run locally on your device in browser memory. FileDrops only temporarily hosts files you intentionally choose to share with an expiring link."],
  ["Which tools are currently available?", "10 production tools: Image Optimizer, Image Resizer, Image Downloader, Image Converter, Palette Studio, ColorLens, Color Palette Generator, Password Vault, FileDrops Sharing, and Code Diff Checker."],
];

const whyUseItems = [
  {
    title: "Browser-first by default",
    description:
      "Image, colour, password, and code workflows run locally where possible, so everyday work stays fast, private, and offline-capable.",
    icon: Globe2,
  },
  {
    title: "One place for small production jobs",
    description:
      "Compress, resize, convert, compare, create palettes, generate passwords, and share files without bouncing between 10 different single-purpose tabs.",
    icon: Star,
  },
  {
    title: "Useful before signup",
    description:
      "Every tool is usable immediately with zero friction. We never lock exports or basic features behind email verification walls.",
    icon: Leaf,
  },
];

const getTipCategoryHref = (category) =>
  `/pro-tips/${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/* ====================================================================
   Code Snippet with Terminal Chrome & Copy Action
   ==================================================================== */
function CodeSnippetBox({ code, language = "javascript" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.preventDefault();
    e.stopPropagation();
    copyText(code, "Code snippet copied");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative mt-5 overflow-hidden rounded-xl border border-white/10 bg-slate-900/90 shadow-inner">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-2 font-mono text-[10px] text-white/50">{language}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-emerald-300">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/* ====================================================================
   Flagship Pillars Showcase (Image Suite, Color Studio, FileDrops)
   ==================================================================== */
function FlagshipPillarsFeature() {
  const [activePillar, setActivePillar] = useState("image");

  const pillars = {
    image: {
      eyebrow: "Image Optimization Suite",
      title: "Compress and resize images without quality degradation.",
      description:
        "High-performance image processing running directly in your browser. Slash asset payloads up to 90% in WebP and AVIF formats while keeping sharp visual clarity.",
      bullets: [
        "Lossless WebP & AVIF compression with custom quality targets",
        "Exact social presets for Instagram, Hero Banners, and Ads",
        "100% client-side WebAssembly Sharp engine with zero server lag",
      ],
      ctaLabel: "Launch Image Optimizer",
      ctaHref: "/tools/image-optimizer",
      preview: (
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 text-white shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/20 text-emerald-300">
                <ImageIcon className="h-5 w-5" />
              </span>
              <span className="font-heading text-xl font-semibold">Image Studio</span>
            </div>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
              -87% average
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-white/[0.05] p-3.5">
              <p className="font-mono text-[10px] uppercase text-white/50">Original File</p>
              <p className="mt-1 font-mono text-xl font-bold text-white">1.2 MB</p>
              <p className="text-[11px] text-white/60">hero-banner.png</p>
            </div>
            <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/30 p-3.5">
              <p className="font-mono text-[10px] uppercase text-emerald-400">Optimized WebP</p>
              <p className="mt-1 font-mono text-xl font-bold text-emerald-300">156 KB</p>
              <p className="text-[11px] text-emerald-400/80">Saved 1,044 KB</p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.05] p-3 text-xs text-white/70">
            <span>EXIF preserved • Alpha transparency</span>
            <span className="font-bold text-emerald-300">Browser Sharp</span>
          </div>
        </div>
      ),
    },
    color: {
      eyebrow: "Color Intelligence Studio",
      title: "Harmonious palettes with real contrast verification.",
      description:
        "Build brand-grade palettes, identify precise color names from photos or HEX values, and verify WCAG accessibility contrast scores before writing any code.",
      bullets: [
        "Real WCAG AA & AAA contrast verification and score simulator",
        "Detect recognized color names from any uploaded visual asset",
        "1-click export to CSS Custom Properties, Tailwind CSS, or SCSS",
      ],
      ctaLabel: "Launch Palette Studio",
      ctaHref: "/tools/palette-studio",
      preview: (
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 text-white shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/20 text-amber-300">
                <Palette className="h-5 w-5" />
              </span>
              <span className="font-heading text-xl font-semibold">Palette Studio</span>
            </div>
            <span className="rounded-full bg-amber-500/20 px-3 py-1 font-mono text-xs font-bold text-amber-300">
              WCAG AAA • 10.4:1
            </span>
          </div>

          <div className="mt-5 grid grid-cols-5 gap-2 rounded-xl bg-white/[0.05] p-2.5">
            {["#263328", "#536554", "#8EA390", "#D3DDD2", "#F4F7F3"].map((color) => (
              <div key={color} className="flex h-20 flex-col justify-between rounded-lg p-1.5 text-[9px] font-mono font-bold" style={{ backgroundColor: color }}>
                <span className="mix-blend-difference text-white">HEX</span>
                <span className="mix-blend-difference text-white truncate">{color}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.05] p-3 text-xs text-white/70">
            <span>Export tokens: CSS • Tailwind • SCSS</span>
            <span className="font-bold text-amber-300">Live Contrast</span>
          </div>
        </div>
      ),
    },
    security: {
      eyebrow: "FileDrops & Security Vault",
      title: "Share files and store logins without the inbox risk.",
      description:
        "Upload files to generate private, temporary self-destructing links. Generate high-entropy passwords locally without ever leaving digital traces on remote servers.",
      bullets: [
        "Ephemeral FileDrops links that automatically delete on expiry",
        "Zero cloud storage of passwords or unshared assets",
        "Cryptographically secure client-side entropy generator",
      ],
      ctaLabel: "Try FileDrops",
      ctaHref: "/tools/filedrops",
      preview: (
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 text-white shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-500/20 text-sky-300">
                <Upload className="h-5 w-5" />
              </span>
              <span className="font-heading text-xl font-semibold">FileDrops Sharing</span>
            </div>
            <span className="rounded-full bg-sky-500/20 px-3 py-1 font-mono text-xs font-bold text-sky-300">
              Auto-Destruct Active
            </span>
          </div>

          <div className="mt-5 rounded-xl bg-white/[0.05] p-4">
            <p className="font-bold text-white text-sm">photo-session-final.zip (1.2 GB)</p>
            <div className="mt-2 flex items-center justify-between font-mono text-xs text-emerald-300">
              <span>https://files.colormind.space/drop-842x</span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-white">Link Ready</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs">
            <div className="rounded-xl bg-white/[0.05] p-3">
              <span className="text-white/50 block font-mono text-[10px]">EXPIRATION</span>
              <span className="font-bold text-white mt-1 block">5 Days</span>
            </div>
            <div className="rounded-xl bg-white/[0.05] p-3">
              <span className="text-white/50 block font-mono text-[10px]">MAX PAYLOAD</span>
              <span className="font-bold text-white mt-1 block">5 GB</span>
            </div>
          </div>
        </div>
      ),
    },
  };

  const current = pillars[activePillar];

  return (
    <section className="relative overflow-hidden bg-[#faf8f5] px-4 py-16 md:px-6 md:py-24 border-t border-black/[0.04]">
      <div className="mx-auto max-w-7xl">
        {/* Pillar Switcher Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {[
            { id: "image", label: "Image Suite", icon: ImageIcon },
            { id: "color", label: "Color Studio", icon: Palette },
            { id: "security", label: "FileDrops & Vault", icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activePillar === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePillar(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition md:text-sm ${
                  isActive
                    ? "bg-slate-950 text-white shadow-md"
                    : "border border-slate-200/80 bg-white text-slate-700 hover:border-primary hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Pillar Card */}
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center rounded-3xl border border-black/[0.06] bg-white p-6 md:p-10 shadow-sm">
          <div>
            <SectionHeading
              eyebrow={current.eyebrow}
              icon={Sparkles}
              title={current.title}
              description={current.description}
              eyebrowClassName="px-3 text-[11px]"
            />

            <ul className="mt-6 space-y-3">
              {current.bullets.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary"
              >
                {current.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div>{current.preview}</div>
        </div>
      </div>
    </section>
  );
}

/* ====================================================================
   Why ColorMind Section
   ==================================================================== */
function WhyColorMindSection() {
  return (
    <section className="relative overflow-hidden bg-[#f5f2eb] px-4 py-16 md:px-6 md:py-24 border-t border-black/[0.04]">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-center">
          <SectionHeading
            eyebrow="The ColorMind Advantage"
            title="Less switching. {{More finishing.}}"
            description="ColorMind is intentionally built for the real web tasks that matter most: asset compression, colors, code comparison, file handoffs, and credential safety. All in one cohesive, calm toolkit."
            descriptionClassName="max-w-lg"
            eyebrowClassName="px-3 text-[11px]"
          />

          <div className="grid gap-4">
            {whyUseItems.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="group flex flex-col gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:flex-row sm:items-start md:p-6"
                >
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary transition duration-300 group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-7 w-7 stroke-[1.6]" />
                  </span>
                  <div>
                    <h3 className="font-heading text-2xl font-normal leading-snug text-slate-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ====================================================================
   Interactive Practical Pro Tips Section
   ==================================================================== */
function PracticalProTipsSection({
  activeTipCategory = "Next.js",
  activeProTips = [],
  tipCategories = [],
  proTipsByCategory = {},
}) {
  const [selectedCategory, setSelectedCategory] = useState(activeTipCategory || "Next.js");

  const currentTips = (proTipsByCategory && proTipsByCategory[selectedCategory]) || activeProTips || [];
  const featured = currentTips[0];
  const noteIcons = [ImageIcon, Server, Database, Code2];

  if (!featured) return null;

  return (
    <section id="pro-tips" className="relative overflow-hidden bg-[#faf8f5] px-4 py-16 md:px-6 md:py-24 border-t border-black/[0.04]">
      <div className="relative mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.66fr_1.34fr] lg:items-start">
        {/* Left: Sticky Category Nav & Header */}
        <div className="lg:sticky lg:top-24">
          <SectionHeading
            eyebrow="Developer Knowledge Base"
            icon={Code2}
            title="Learn faster. {{Ship cleaner.}}"
            description="Hand-written implementation notes for performance, React patterns, CSS polish, and production decisions that matter."
            descriptionClassName="max-w-lg"
          />

          {/* Interactive Category Tabs (Instant Client-Side Switching) */}
          <div className="mt-6 flex flex-wrap gap-2">
            {tipCategories.map(([name, count]) => {
              const isActive = selectedCategory === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedCategory(name)}
                  className={`inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition ${
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "border border-slate-200/80 bg-white text-slate-700 hover:border-primary/40 hover:bg-slate-50"
                  }`}
                >
                  {name}
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            <Link
              href="/pro-tips"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-primary"
            >
              <BookOpen className="h-4 w-4" />
              Browse All Pro Tips
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: Featured Tip & Cards */}
        <div className="grid gap-5">
          {/* Featured Card with Terminal Code Snippet */}
          <article className="group relative overflow-hidden rounded-2xl border border-black/[0.08] bg-slate-950 p-6 text-white shadow-md md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Zap className="h-3.5 w-3.5" />
                Featured • {selectedCategory}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider text-white">
                {featured.level}
              </span>
            </div>

            <h3 className="mt-5 font-heading text-2xl font-normal leading-snug text-white md:text-3xl">
              {featured.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {featured.description}
            </p>

            {featured.code && (
              <CodeSnippetBox
                code={featured.code}
                language={selectedCategory.toLowerCase().replace(/[^a-z0-9]/g, "")}
              />
            )}

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <Link
                href={getTipCategoryHref(selectedCategory)}
                className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300 transition hover:underline"
              >
                Explore more {selectedCategory} tips
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>

          {/* Remaining Tip Cards */}
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {currentTips.slice(1, 4).map((tip, index) => {
              const Icon = noteIcons[index % noteIcons.length];
              return (
                <Link
                  key={tip.title}
                  href={getTipCategoryHref(selectedCategory)}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                        {tip.level}
                      </span>
                    </div>

                    <h4 className="mt-3 font-heading text-lg font-normal leading-snug text-slate-950 transition group-hover:text-primary">
                      {tip.title}
                    </h4>

                    <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {tip.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-1 text-xs font-bold text-primary pt-2">
                    <span>Read guide</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ====================================================================
   Latest Field Notes / Guides
   ==================================================================== */
function LatestGuidesFeature({ posts = [] }) {
  const [carousel, setCarousel] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const totalPosts = posts.length;
  const [featured, ...rest] = posts;

  return (
    <section className="relative overflow-hidden bg-[#faf8f5] px-4 py-16 md:px-6 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Field Notes & Guides"
            title="Fresh guides {{for better builds.}}"
            description="Recent writing on image optimization SEO, CSS polish, performance benchmarks, and cleaner production launches."
            className="max-w-3xl"
            eyebrowClassName="px-3 text-[11px]"
          />
          <div className="flex items-center gap-3 lg:pb-1">
            <Link
              href="/blog"
              className="mr-2 inline-flex items-center gap-2 border-b border-slate-900 pb-1.5 text-xs font-bold text-slate-800 transition hover:border-primary hover:text-primary"
            >
              All articles
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button type="button" onClick={() => carousel?.slidePrev()} disabled={totalPosts < 2} className="grid h-11 w-11 place-items-center rounded-full bg-slate-950 text-white transition hover:-translate-x-0.5 hover:bg-primary disabled:opacity-30" aria-label="Previous article">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => carousel?.slideNext()} disabled={totalPosts < 2} className="grid h-11 w-11 place-items-center rounded-full bg-slate-950 text-white transition hover:translate-x-0.5 hover:bg-primary disabled:opacity-30" aria-label="Next article">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <Swiper
          modules={[Autoplay]}
          onSwiper={setCarousel}
          onSlideChange={(swiper) => setActiveSlide(swiper.realIndex)}
          autoplay={{ delay: 5500, disableOnInteraction: false, pauseOnMouseEnter: true }}
          loop={totalPosts > 1}
          spaceBetween={28}
          slidesPerView={1.08}
          breakpoints={{ 640: { slidesPerView: 2.35 }, 1024: { slidesPerView: 3.15, spaceBetween: 36 } }}
          className="mt-12 !overflow-visible"
        >
          {featured ? (
            <SwiperSlide className="h-auto">
            <Link
              href={`/blog/${featured.slug}`}
              className="group block h-full"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-slate-100">
                <Image
                  src={resolveBlogImage(featured.featuredImage)}
                  alt={featured.featuredImage?.alt || featured.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 70vw, 44vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
                <span className="absolute left-5 top-5 font-highlight text-xs text-white/90">/ 01</span>
              </div>
              <div className="flex min-h-52 flex-col justify-between pt-6">
                <div>
                  <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                    Featured Article
                  </span>
                  <h3 className="mt-3 font-heading text-2xl font-normal leading-snug text-slate-950 transition group-hover:text-primary">
                    {featured.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 md:text-sm">
                    {featured.excerpt}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>{featured.readingTime} min read</span>
                  <span className="inline-flex items-center gap-1 font-bold text-primary">
                    Read article
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
            </SwiperSlide>
          ) : null}

          {rest.map((post) => (
            <SwiperSlide key={post.slug} className="h-auto">
            <Link
              href={`/blog/${post.slug}`}
              className="group block h-full"
            >
              <span className="relative block aspect-[16/10] overflow-hidden rounded-[2rem] bg-slate-100">
                <Image
                  src={resolveBlogImage(post.featuredImage)}
                  alt={post.featuredImage?.alt || post.title}
                  fill
                  className="object-cover transition duration-700 group-hover:scale-[1.04]"
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 70vw, 44vw"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
                <span className="absolute left-5 top-5 font-highlight text-xs text-white/90">/ {String(posts.indexOf(post) + 1).padStart(2, "0")}</span>
              </span>
              <div className="min-w-0 flex-1 pt-6">
                <span className="block font-heading text-3xl font-normal leading-tight text-slate-950 transition group-hover:text-primary">
                  {post.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {post.readingTime} min read • {post.category?.title || "Workflow"}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
            </SwiperSlide>
          ))}
        </Swiper>
        {totalPosts > 0 ? (
          <div className="mt-10 flex items-center gap-4" aria-label={`Article ${activeSlide + 1} of ${totalPosts}`}>
            <span className="font-highlight text-xs text-slate-950">{String(activeSlide + 1).padStart(2, "0")}</span>
            <span className="relative h-px w-40 overflow-hidden bg-slate-900/15">
              <span className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-500" style={{ width: `${((activeSlide + 1) / totalPosts) * 100}%` }} />
            </span>
            <span className="font-highlight text-xs text-slate-400">{String(totalPosts).padStart(2, "0")}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ====================================================================
   Main HomeEditorialSections Component
   ==================================================================== */
export default function HomeEditorialSections({
  recentPosts = [],
  activeTipCategory = "Next.js",
  activeProTips = [],
  tipCategories = [],
  proTipsByCategory = {},
}) {
  return (
    <>
      {/* 1. Flagship Pillars (Image Suite, Color Studio, FileDrops) */}
      <FlagshipPillarsFeature />

      {/* 2. Why ColorMind Advantage */}
      <WhyColorMindSection />

      {/* 3. Interactive Pro Tips Hub with Instant Switcher & Copy Code */}
      <PracticalProTipsSection
        activeTipCategory={activeTipCategory}
        activeProTips={activeProTips}
        tipCategories={tipCategories}
        proTipsByCategory={proTipsByCategory}
      />

      {/* 4. Verified User Testimonials */}
      <HomeTestimonialsSlider
        testimonials={TOOL_TESTIMONIALS.tools.slice(0, 10)}
        fullBleed
        className="bg-[#faf8f5] border-t border-black/[0.04]"
      />

      {/* 5. Latest Editorial Guides */}
      <LatestGuidesFeature posts={recentPosts} />

      {/* 6. FAQ Accordion */}
      <section id="faq" className="relative overflow-hidden bg-[#f5f2eb] px-4 py-16 md:px-6 md:py-24 border-t border-black/[0.04]">
        <HomeFaqAccordion
          faqs={faqs.map(([question, answer]) => ({
            question,
            answer,
          }))}
        />
      </section>

      {/* 7. High-Impact Closing CTA Banner */}
      <section className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white md:px-6 md:py-20">
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <SectionHeading
            eyebrow="100% Free & Private Toolkit"
            icon={Zap}
            title="Build faster. {{Without the drag.}}"
            description="No mandatory sign-ups, no tracking cookies, and no credit cards. Start optimizing, creating palettes, and comparing code right now."
            theme="dark"
            focusClassName="text-emerald-300"
            titleClassName="mt-3"
            descriptionClassName="mt-3 max-w-xl text-sm md:text-base"
          />
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <Link
              href="/tools"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-8 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-emerald-600"
            >
              Explore All 10 Tools
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pro-tips"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Read Pro Tips
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
