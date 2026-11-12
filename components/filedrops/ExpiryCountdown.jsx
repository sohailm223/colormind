"use client";

import { Clock3 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

function getRemaining(expiresAt) {
  const end = Number(expiresAt || 0);
  const diff = Math.max(0, end - Date.now());
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff / (60 * 60 * 1000)) % 24);
  const minutes = Math.floor((diff / (60 * 1000)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { diff, days, hours, minutes, seconds };
}

export default function ExpiryCountdown({ expiresAt, createdAt, compact = false }) {
  const [remaining, setRemaining] = useState(() => getRemaining(expiresAt));
  const progress = useMemo(() => {
    const start = Number(createdAt || 0);
    const end = Number(expiresAt || 0);
    const total = start && end && end > start ? end - start : FIVE_DAYS_MS;
    const used = total - remaining.diff;
    return Math.max(0, Math.min(100, (used / total) * 100));
  }, [createdAt, expiresAt, remaining.diff]);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getRemaining(expiresAt)), 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const items = [
    ["Days", remaining.days],
    ["Hours", remaining.hours],
    ["Min", remaining.minutes],
    ["Sec", remaining.seconds],
  ];

  return (
    <div className={`rounded-[1.25rem] bg-[#f7faf3] ${compact ? "p-4" : "p-5"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Clock3 className="h-4 w-4" />
          Link expiry countdown
        </div>
        <span className="rounded-full bg-white/80 px-3 py-1 text-[15px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          5 day link
        </span>
      </div>

      <div className={`mt-4 grid grid-cols-4 ${compact ? "gap-2" : "gap-3"}`}>
        {items.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white/80 px-2 py-3 text-center">
            <div className={`${compact ? "text-xl" : "text-2xl"} font-semibold text-slate-950`}>
              {String(value).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[15px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary via-lime-400 to-amber-400 transition-[width] duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 text-[15px] font-semibold text-slate-500">
        Files are automatically unavailable after the timer reaches zero.
      </p>
    </div>
  );
}
