"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Sparkles, X } from "lucide-react";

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

      toast.custom((toastId) => (
        <aside className="relative w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-[1.15rem] border border-white/10 bg-[linear-gradient(125deg,#182016_0%,#2d3928_100%)] px-4 py-3.5 text-white shadow-[0_18px_48px_rgba(15,23,42,0.28)]">
          <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full bg-[#b6c5a4]/20 blur-2xl" />
          <button type="button" onClick={() => toast.dismiss(toastId)} aria-label="Dismiss recommendation" className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"><X className="h-3.5 w-3.5" /></button>
          <div className="relative pr-7">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c8d7ba]"><Sparkles className="h-3 w-3" /> Free browser tools</p>
            <h2 className="mt-1.5 max-w-[18rem] font-heading text-xl font-normal leading-[1.08]">Finish faster in your browser.</h2>
            <p className="mt-1 text-[13px] leading-5 text-white/62">No signup, download or installation.</p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <button type="button" onClick={() => toast.dismiss(toastId)} className="min-h-9 rounded-lg px-2.5 text-xs font-medium text-white/60 transition hover:bg-white/10 hover:text-white">Not now</button>
              <button type="button" onClick={() => { toast.dismiss(toastId); router.push("/tools"); }} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-[#c8d7ba] px-3.5 text-xs font-semibold text-[#121811] transition hover:bg-[#dce7d2]">Explore tools <ArrowRight className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        </aside>
      ), {
        id: TOAST_ID,
        duration: 10000,
        unstyled: true,
        className: "!w-auto !border-0 !bg-transparent !p-0 !shadow-none",
        style: { background: "transparent", border: 0, padding: 0, boxShadow: "none" },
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
