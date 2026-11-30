"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

// Small copy-to-clipboard button used by the colour detail instruments.
export default function CopyValue({ value, label, compact = false }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label} value`}
      className={`inline-flex items-center justify-center rounded-lg border border-[var(--d-line)] font-mono text-xs text-[#4a4e3e] transition-colors hover:border-[var(--d-accent-line)] hover:bg-[var(--d-accent-soft)] hover:text-[var(--d-ink)] ${compact ? "h-6 w-6" : "min-h-10 gap-1.5 px-2.5"}`}
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      <span aria-live="polite" className={compact ? "sr-only" : ""}>{copied ? "copied" : "copy"}</span>
    </button>
  );
}
