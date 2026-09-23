"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/lib/clipboard";

const VARIANTS = {
  light: {
    button:
      "inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 transition hover:text-primary",
    icon: "h-3 w-3",
  },
  dark: {
    button:
      "inline-flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 font-highlight text-[10px] uppercase tracking-[0.16em] text-white/75 transition hover:border-white/50 hover:text-white",
    icon: "h-3 w-3",
  },
};

export default function CopyCode({ code, variant = "light" }) {
  const [copied, setCopied] = useState(false);
  const style = VARIANTS[variant] || VARIANTS.light;

  const handleCopy = async () => {
    await copyText(code, "Code copied", {
      source: "pro_tips",
      copy_type: "code_snippet",
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button type="button" onClick={handleCopy} className={style.button}>
      {copied ? <Check className={style.icon} /> : <Copy className={style.icon} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
