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
      const { label, copied } = event.detail || {};
      const message = label || "Copied";

      /*
       * Browsers block clipboard writes in some embeds and on insecure
       * origins. The copy helper reports that instead of staying silent, so
       * say so rather than showing a confirmation that is not true.
       */
      if (copied === false) {
        toast.error("Copy was blocked by the browser", {
          description: `${message} — select the text and copy it manually.`,
          duration: 3600,
        });
        return;
      }

      toast.success(message, { duration: 1600 });
    };

    window.addEventListener("colormind:copy", onCopy);
    return () => window.removeEventListener("colormind:copy", onCopy);
  }, []);

  return null;
}
