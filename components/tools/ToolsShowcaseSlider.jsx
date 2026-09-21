"use client";

import Image from "next/image";
import Link from "next/link";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  Download,
  FileCode2,
  ImageIcon,
  KeyRound,
  Maximize2,
  RefreshCw,
  Share2,
  Wrench,
  Palette,
} from "lucide-react";
import "swiper/css";
import "swiper/css/free-mode";

const TOOL_ICONS = {
  "image-optimizer": ImageIcon,
  "image-resizer": Maximize2,
  "image-downloader": Download,
  "image-converter": RefreshCw,
  "password-generator": KeyRound,
  filedrops: Share2,
  "code-diff-checker": FileCode2,
  colorlens: Palette,
  "palette-studio": Palette,
  "color-palette": Palette,
};

const TOOL_IMAGES = {
  "image-optimizer": "/optimizer-og.png",
  "image-resizer": "/og-main.png",
  "image-downloader": "/og-main.png",
  "image-converter": "/og-main.png",
  "password-generator": "/og-main.png",
  filedrops: "/og-main.png",
  "code-diff-checker": "/og-main.png",
  colorlens: "/og-main.png",
  "palette-studio": "/og-main.png",
  "color-palette": "/og-main.png",
};

function ToolCard({ tool, index }) {
  const Icon = TOOL_ICONS[tool.slug] || Wrench;
  const image = TOOL_IMAGES[tool.slug] || "/logo.png";
  const CardTag = tool.href ? Link : "article";
  const cardProps = tool.href ? { href: tool.href } : {};

  return (
    <CardTag
      {...cardProps}
      className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_16px_45px_rgba(15,23,42,0.055)] transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_24px_70px_rgba(15,23,42,0.09)]"
    >
      <div className="relative aspect-[1.75/1] overflow-hidden bg-[#f6f3ee]">
        <Image
          src={image}
          alt={`${tool.name} preview`}
          fill
          sizes="(min-width: 1280px) 340px, (min-width: 768px) 42vw, 82vw"
          className={`object-cover transition duration-500 group-hover:scale-105 ${image === "/logo.png" ? "object-contain p-12" : ""}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/92 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-primary backdrop-blur">
          <Icon className="h-3.5 w-3.5" />
          {tool.category}
        </span>
        <span className="absolute right-3 top-3 text-4xl font-black leading-none text-white/35">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <h2 className="truncate text-lg font-bold leading-tight text-slate-950">{tool.name}</h2>
        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-primary">
          {tool.status === "live" ? "Live" : "Soon"}
        </span>
      </div>
    </CardTag>
  );
}

export default function ToolsShowcaseSlider({ tools }) {
  const rows = [
    { items: tools.filter((_, index) => index % 2 === 0), reverse: false },
    { items: tools.filter((_, index) => index % 2 === 1), reverse: true },
  ];

  return (
    <div className="mt-8 w-screen [margin-left:calc(50%_-_50vw)] overflow-hidden py-2">
      <div className="space-y-4 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        {rows.map((row, rowIndex) => (
          <Swiper
            key={rowIndex}
            modules={[Autoplay, FreeMode]}
            slidesPerView="auto"
            spaceBetween={16}
            loop
            speed={row.reverse ? 9000 : 8200}
            freeMode={{ enabled: true, momentum: false }}
            autoplay={{
              delay: 0,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
              reverseDirection: row.reverse,
            }}
            allowTouchMove
            className="tools-showcase-swiper"
          >
            {[...row.items, ...row.items].map((tool, index) => (
              <SwiperSlide
                key={`${tool.slug}-${rowIndex}-${index}`}
                className="!h-auto !w-[min(82vw,320px)] md:!w-[340px]"
              >
                <ToolCard tool={tool} index={index % row.items.length} />
              </SwiperSlide>
            ))}
          </Swiper>
        ))}
      </div>

      <style jsx>{`
        @media (prefers-reduced-motion: reduce) {
          :global(.tools-showcase-swiper .swiper-wrapper) {
            transition-duration: 0ms !important;
          }
        }
      `}</style>
    </div>
  );
}
