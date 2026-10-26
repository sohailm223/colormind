"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

/* ------------------------------------------------------------------ *
 * Route-level error boundary.
 *
 * Any render error inside a route used to fall all the way out of the app with
 * no way back. This keeps the chrome, explains what happened, and offers a
 * retry plus the two places people usually want next.
 * ------------------------------------------------------------------ */

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <main className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32">
      <section className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.24em] text-slate-500">
          Something broke on this page
        </p>

        <h1 className="mt-6 max-w-[22ch] font-heading text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.0] tracking-[-0.03em]">
          That did not render.
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
          The error has been logged. Try again — if it keeps happening, the tools below still work.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-[#151310] px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#f6f3ee] transition-colors hover:bg-[#38402f]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </button>
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,#6c7960_12%,#fbfaf7)] px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#4f5a46] transition-colors hover:bg-[color-mix(in_srgb,#6c7960_20%,#fbfaf7)]"
          >
            All tools
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-slate-700 transition-colors hover:text-slate-950"
          >
            Home
          </Link>
        </div>
      </section>
    </main>
  );
}
