"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Bridges the global copy event onto the shadcn toast surface, so every
 * copyText() call across the tools reports itself the same way.
 */
export default function CopyStatusToast() {
  useEffect(() => {
    const onCopy = (event) => {
      toast.success(event.detail?.label || "Copied", { duration: 1600 });
    };

    window.addEventListener("colormind:copy", onCopy);
    return () => window.removeEventListener("colormind:copy", onCopy);
  }, []);

  return null;
}
