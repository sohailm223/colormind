"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GripVertical,
  ImageIcon,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function AutoImageCompare({
  items = [],
  interval = 5000,
  className,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(50);

  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef(null);
  const draggingRef = useRef(false);

  const isPaused = isHovered || isFocused || isDragging;

  const data = items[activeIndex];

  const goNext = useCallback(() => {
    if (items.length <= 1) return;

    setActiveIndex((current) => (current + 1) % items.length);
  }, [items.length]);

  const goPrevious = useCallback(() => {
    if (items.length <= 1) return;

    setActiveIndex(
      (current) => (current - 1 + items.length) % items.length
    );
  }, [items.length]);

  useEffect(() => {
    if (isPaused || items.length <= 1) return;

    const timer = window.setTimeout(() => {
      goNext();
    }, interval);

    return () => window.clearTimeout(timer);
  }, [activeIndex, interval, isPaused, items.length, goNext]);

  useEffect(() => {
    setPosition(50);
  }, [activeIndex]);

  const updateFromClientX = useCallback((clientX) => {
    const element = containerRef.current;

    if (!element) return;

    const rect = element.getBoundingClientRect();

    const percentage =
      ((clientX - rect.left) / rect.width) * 100;

    setPosition(
      Math.min(100, Math.max(0, percentage))
    );
  }, []);

  const handlePointerDown = (event) => {
    draggingRef.current = true;
    setIsDragging(true);

    updateFromClientX(event.clientX);

    event.currentTarget.setPointerCapture?.(
      event.pointerId
    );
  };

  const handlePointerMove = (event) => {
    if (!draggingRef.current) return;

    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event) => {
    draggingRef.current = false;
    setIsDragging(false);

    if (
      event?.currentTarget?.hasPointerCapture?.(
        event.pointerId
      )
    ) {
      event.currentTarget.releasePointerCapture?.(
        event.pointerId
      );
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();

      setPosition((current) =>
        Math.max(0, current - 3)
      );
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();

      setPosition((current) =>
        Math.min(100, current + 3)
      );
    }

    if (event.key === "Home") {
      setPosition(0);
    }

    if (event.key === "End") {
      setPosition(100);
    }
  };

  const beforeSrc = useMemo(() => {
    if (!data) return "";

    if (data.beforeSrc) {
      return data.beforeSrc;
    }

    const seed =
      data.beforeSeed || data.seed || "optimizer-before";

    return `https://picsum.photos/seed/${seed}/680/460`;
  }, [data]);

  const afterSrc = useMemo(() => {
    if (!data) return "";

    if (data.afterSrc) {
      return data.afterSrc;
    }

    const seed =
      data.afterSeed || data.seed || "optimizer-after";

    return `https://picsum.photos/seed/${seed}/680/460`;
  }, [data]);

  if (!items.length || !data) {
    return null;
  }

  const savingsLabel = String(data.saving).includes("%")
    ? data.saving
    : `${data.saving}%`;

  return (
    <div
      className={cn(
        "group relative w-full max-w-[460px]",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setIsFocused(false);
        }
      }}
    >
      <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] bg-primary/10 opacity-0 blur-3xl transition duration-700 group-hover:opacity-100" />

      <div className="overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white/90 p-3 shadow-[0_30px_80px_-45px_rgba(15,23,42,0.38)] backdrop-blur-xl sm:p-4">

        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-1 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>

            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">
                Image Optimizer
              </p>

              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Drag to compare quality
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={savingsLabel}
              initial={{
                opacity: 0,
                scale: 0.9,
                y: 4,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: -4,
              }}
              transition={{
                duration: 0.3,
              }}
              className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-bold text-white shadow-[0_8px_20px_-10px_rgba(76,95,63,0.7)]"
            >
              <Check className="h-3.5 w-3.5" />

              {savingsLabel} smaller
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Comparison */}
        <div
          ref={containerRef}
          role="slider"
          tabIndex={0}
          aria-label="Before and after image comparison"
          aria-valuenow={Math.round(position)}
          aria-valuemin={0}
          aria-valuemax={100}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className={cn(
            "relative aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-[1.5rem] bg-[#ece9e2] outline-none",
            "cursor-ew-resize ring-1 ring-black/5",
            "focus-visible:ring-2 focus-visible:ring-primary/60"
          )}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeIndex}-${data.seed}`}
              className="absolute inset-0"
              initial={{
                opacity: 0,
                scale: 1.025,
                filter: "blur(6px)",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                scale: 0.985,
                filter: "blur(5px)",
              }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {/* After */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={afterSrc}
                alt={`Optimized ${data.name}`}
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />

              {/* subtle optimized overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/10 via-transparent to-white/5" />

              {/* Before */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  clipPath: `inset(0 ${100 - position}% 0 0)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={beforeSrc}
                  alt={`Original ${data.name}`}
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-slate-950/[0.035]" />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Labels */}
          <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/40 bg-slate-950/65 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-white backdrop-blur-md">
            Original
          </div>

          <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/30 bg-white/85 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-900 backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-primary" />
            Optimized
          </div>

          {/* Divider */}
          <div
            className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_18px_rgba(0,0,0,0.15)]"
            style={{
              left: `${position}%`,
            }}
          />

          {/* Slider handle */}
          <div
            className={cn(
              "pointer-events-none absolute top-1/2 z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full",
              "border-[3px] border-white bg-slate-950 text-white",
              "shadow-[0_10px_30px_-10px_rgba(15,23,42,0.8)]",
              "transition-transform duration-200",
              isDragging && "scale-110"
            )}
            style={{
              left: `${position}%`,
            }}
          >
            <div className="flex items-center gap-[1px]">
              <ArrowLeft className="h-3 w-3" />
              <GripVertical className="h-4 w-4 text-white/80" />
              <ArrowRight className="h-3 w-3" />
            </div>
          </div>

          {/* Drag hint */}
          {!isDragging && position === 50 && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-slate-950/55 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/90 opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
              Drag slider
            </div>
          )}
        </div>

        {/* File information */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${data.name}-${activeIndex}`}
            initial={{
              opacity: 0,
              y: 8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: -6,
            }}
            transition={{
              duration: 0.35,
            }}
            className="mt-3 flex items-center gap-3 rounded-[1.25rem] bg-[#f7f5ef] p-3.5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-slate-200/70">
              <ImageIcon className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-slate-900">
                {data.name}
              </p>

              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-slate-500">
                <span>{data.before}</span>

                <ArrowRight className="h-3 w-3 text-slate-300" />

                <span className="font-bold text-primary">
                  {data.after}
                </span>
              </div>
            </div>

            <div className="hidden text-right sm:block">
              <p className="text-[9px] font-black uppercase tracking-[0.14em] text-slate-400">
                Saved
              </p>

              <p className="mt-0.5 text-sm font-black text-primary">
                {savingsLabel}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        {items.length > 1 && (
          <div className="mt-3 flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5">
              {items.map((item, index) => (
                <button
                  key={`${item.name}-${index}`}
                  type="button"
                  aria-label={`Show ${item.name}`}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500",
                    activeIndex === index
                      ? "w-7 bg-primary"
                      : "w-1.5 bg-slate-200 hover:bg-slate-300"
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-1 text-[10px] font-bold tabular-nums text-slate-400">
                {String(activeIndex + 1).padStart(2, "0")}
                <span className="mx-1 text-slate-300">
                  /
                </span>
                {String(items.length).padStart(2, "0")}
              </span>

              <button
                type="button"
                aria-label="Previous image"
                onClick={goPrevious}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                aria-label="Next image"
                onClick={goNext}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-white transition hover:bg-primary"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}