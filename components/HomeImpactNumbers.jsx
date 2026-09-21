"use client";

import { useEffect, useRef, useState } from "react";
import { Clock3, FolderUp, LockKeyhole, Zap } from "lucide-react";

const stats = [
  {
    value: 10,
    suffix: "",
    label: "live browser tools",
    detail: "Image, colour, password, code, and sharing workflows in one place.",
    icon: Zap,
  },
  {
    value: 5,
    suffix: "GB",
    label: "FileDrops transfer",
    detail: "Send larger ZIPs, previews, reports, and project files with expiry controls.",
    icon: FolderUp,
  },
  {
    value: 7,
    suffix: " days",
    label: "max link expiry",
    detail: "Choose temporary FileDrops links that clean up after the handoff window.",
    icon: Clock3,
  },
  {
    value: 0,
    suffix: "",
    label: "signup walls",
    detail: "Start the useful work first. Login can wait until saved workflows matter.",
    icon: LockKeyhole,
  },
];

function CountUp({ value, active }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    const duration = 900;
    const startedAt = performance.now();
    let frame = 0;

    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);

  return count;
}

export default function HomeImpactNumbers() {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.28 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <article
            key={stat.label}
            className="group relative overflow-hidden rounded-[1.35rem] bg-white/82 p-5 ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:bg-white hover:ring-primary/30"
            style={{ transitionDelay: `${index * 35}ms` }}
          >
            <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-100">
              <span
                className="block h-full bg-primary transition-[width] duration-1000 ease-out"
                style={{ width: active ? `${Math.max(18, (index + 1) * 22)}%` : "0%" }}
              />
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-heading text-4xl leading-none text-slate-950">
                <CountUp value={stat.value} active={active} />
                <span className="text-2xl text-primary">{stat.suffix}</span>
              </span>
            </div>
            <h3 className="mt-5 text-sm font-black uppercase tracking-[0.18em] text-primary">
              {stat.label}
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">{stat.detail}</p>
          </article>
        );
      })}
    </div>
  );
}
