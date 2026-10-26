"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

const TOAST_ID = "scroll-tool-discovery";

export default function ScrollDiscoveryToast() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    toast.dismiss(TOAST_ID);

    if (!pathname || pathname === "/tools" || pathname.startsWith("/tools/")) return undefined;

    const storageKey = `scroll-discovery:${pathname}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) return undefined;
    } catch {
      // Private browsing can disable session storage; the prompt can still work.
    }

    let ticking = false;

    const showPrompt = () => {
      try {
        window.sessionStorage.setItem(storageKey, "shown");
      } catch {
        // Showing the prompt does not depend on storage being available.
      }

      toast("Need a faster way to finish the job?", {
        id: TOAST_ID,
        description: "Open the free browser toolbox — no signup, no install.",
        duration: 10000,
        action: {
          label: "Explore tools",
          onClick: () => router.push("/tools"),
        },
        cancel: {
          label: "Dismiss",
          onClick: () => {},
        },
      });
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const pageHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const threshold = Math.min(720, Math.max(280, pageHeight * 0.18));
        if (pageHeight > 0 && window.scrollY >= threshold) {
          window.removeEventListener("scroll", onScroll);
          showPrompt();
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      toast.dismiss(TOAST_ID);
    };
  }, [pathname, router]);

  return null;
}
