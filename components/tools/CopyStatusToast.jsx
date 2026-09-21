"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";

export default function CopyStatusToast() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onCopy = (event) => {
      setMessage(event.detail?.label || "Copied");
      window.clearTimeout(window.__colormindCopyToast);
      window.__colormindCopyToast = window.setTimeout(() => setMessage(""), 1500);
    };

    window.addEventListener("colormind:copy", onCopy);
    return () => window.removeEventListener("colormind:copy", onCopy);
  }, []);

  if (!message) return null;

  return (
    <div className="fixed bottom-24 left-1/2 z-[220] -translate-x-1/2 rounded-full bg-slate-950 px-4 py-3 text-sm font-black text-white shadow-[0_18px_55px_rgba(15,23,42,0.22)] md:bottom-8">
      <span className="inline-flex items-center gap-2">
        <Check className="h-4 w-4 text-lime-300" />
        {message}
      </span>
    </div>
  );
}
