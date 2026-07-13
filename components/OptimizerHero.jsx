"use client";

import React, { useRef } from "react";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import {
  ArrowRight,
  Check,
  Cog,
  FileImage,
  Lock,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";

const featureCards = [
  {
    title: "Smart Compression",
    description: "Balanced quality and smaller files for production assets.",
    icon: Zap,
  },
  {
    title: "Batch Processing",
    description: "Drop up to 20 images and optimize them in one focused flow.",
    icon: Cog,
  },
  {
    title: "Private Workflow",
    description: "No account required, with browser-first processing where possible.",
    icon: Lock,
  },
];

const previewStats = [
  ["Before", "1.2 MB"],
  ["After", "156 KB"],
  ["Saved", "87%"],
];

export default function OptimizerHero({ onFilesSelected }) {
  const fileInputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [dragActive, setDragActive] = React.useState(false);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    setDragActive(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files || []);
    onFilesSelected(files);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    onFilesSelected(files);
  };

  return (
    <section
      className="relative overflow-hidden bg-[#f6f3ee] px-4 py-16 sm:px-6 lg:py-20"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,78,59,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(6,78,59,0.055) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Browser-first optimizer
            </div>

            <h2 className="mt-6 max-w-2xl text-5xl font-medium leading-[0.92] text-slate-950 md:text-7xl">
              Compress images without the messy workflow.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              Upload JPG, PNG, and WebP files, tune quality, convert formats, and
              download a clean optimized batch in seconds.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {["JPG", "PNG", "WebP", "Bulk ZIP", "Quality Control"].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {previewStats.map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm">
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">
                    {label}
                  </p>
                  <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-[0_28px_90px_rgba(15,23,42,0.08)]">
              <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-emerald-700">
                  87% smaller
                </span>
              </div>

              <div
                className={`mt-4 rounded-[1.5rem] border-2 p-5 transition sm:p-7 ${
                  dragActive
                    ? "border-emerald-500 bg-emerald-50 shadow-[0_18px_55px_rgba(16,185,129,0.18)]"
                    : "border-dashed border-slate-300 bg-[#fbfaf7] hover:border-emerald-400 hover:bg-emerald-50/40"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="optimizer-file-input"
                />

                <label
                  htmlFor="optimizer-file-input"
                  className="flex min-h-[360px] cursor-pointer flex-col items-center justify-center text-center"
                >
                  <span className="flex h-24 w-24 items-center justify-center rounded-3xl border border-emerald-200 bg-white text-emerald-700 shadow-[0_20px_60px_rgba(6,78,59,0.12)]">
                    <Upload className="h-10 w-10" />
                  </span>
                  <span className="mt-8 text-3xl font-black leading-tight text-slate-950">
                    Drag and drop images here
                  </span>
                  <span className="mt-3 text-sm text-slate-500">
                    or <strong className="font-black text-emerald-700">click to browse</strong> from your device
                  </span>
                  <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-500 shadow-sm">
                    <FileImage className="h-4 w-4 text-emerald-600" />
                    JPG, PNG, WebP - max 10MB each
                  </span>
                </label>
              </div>
            </div>

            <div className="pointer-events-none absolute -bottom-8 left-8 hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_18px_55px_rgba(15,23,42,0.1)] md:block">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <ArrowRight className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-black text-slate-950">Auto optimize on upload</p>
                  <p className="mt-1 text-[11px] text-slate-500">Ready for repeat workflows</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 overflow-hidden rounded-[1.5rem] bg-white/70 p-5">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                Optimize workflow
              </p>
              <h2 className="mt-2 text-2xl font-medium text-slate-950">
                Compress once, ship lighter assets.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-600">
              A focused browser-first flow for quality, batches, and private image prep.
            </p>
          </div>

          <Swiper
            modules={[Autoplay, FreeMode]}
            slidesPerView="auto"
            spaceBetween={18}
            loop
            speed={4200}
            allowTouchMove={false}
            freeMode={{ enabled: true, momentum: false }}
            autoplay={{
              delay: 0,
              disableOnInteraction: false,
            }}
            className="optimizer-feature-swiper !max-w-full !overflow-hidden"
          >
            {[...featureCards, ...featureCards].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <SwiperSlide key={`${feature.title}-${index}`} className="optimizer-feature-slide">
                  <div className="flex min-h-36 flex-col justify-between rounded-2xl bg-[#f6f3ee] px-4 py-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="mt-4 text-base font-medium text-slate-950">{feature.title}</h3>
                      <p className="mt-2 text-sm leading-5 text-slate-600">{feature.description}</p>
                    </div>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>
      </div>
      <style jsx global>{`
        .optimizer-feature-swiper .swiper-wrapper {
          align-items: stretch;
          display: flex;
          transition-timing-function: linear !important;
        }

        .optimizer-feature-swiper .swiper-slide {
          flex-shrink: 0;
          height: auto;
        }

        .optimizer-feature-swiper .optimizer-feature-slide {
          width: 360px !important;
        }

        @media (min-width: 768px) {
          .optimizer-feature-swiper .optimizer-feature-slide {
            width: 420px !important;
          }
        }

        @media (min-width: 1280px) {
          .optimizer-feature-swiper .optimizer-feature-slide {
            width: 32% !important;
            min-width: 380px;
          }
        }
      `}</style>
    </section>
  );
}
