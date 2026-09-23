import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";

import { LIVE_TOOLS } from "@/data/tools";

/* ------------------------------------------------------------------ *
 * The 404.
 *
 * Before this, a missing URL returned the framework's default page: no <h1>,
 * the homepage's title, and nothing to do next. It now renders inside the site
 * chrome with a real heading, search, and the tools people most often want.
 * ------------------------------------------------------------------ */

export const metadata = {
  title: "Page not found",
  description: "That page does not exist on ColorMind.space. Try a tool or search instead.",
  robots: { index: false, follow: true },
};

const SHORTCUTS = LIVE_TOOLS.filter((tool) => tool.href).slice(0, 6);

export default function NotFound() {
  return (
    <main className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32">
      <section className="mx-auto w-full max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.24em] text-slate-500">
          404 · nothing at this address
        </p>

        <h1 className="mt-6 max-w-[22ch] font-heading text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.0] tracking-[-0.03em]">
          This page is not here — but the tools are.
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
          The link may be old, or the URL may have a typo. Everything below runs in the browser and
          needs no account.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-full bg-[#151310] px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#f6f3ee] transition-colors hover:bg-[#38402f]"
          >
            <Search className="h-3.5 w-3.5" />
            Search the site
          </Link>
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,#6c7960_12%,#fbfaf7)] px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#4f5a46] transition-colors hover:bg-[color-mix(in_srgb,#6c7960_20%,#fbfaf7)]"
          >
            All tools
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {SHORTCUTS.map((tool, index) => (
            <li key={tool.href}>
              <Link
                href={tool.href}
                className="group flex items-baseline gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-[color-mix(in_srgb,#6c7960_10%,#fbfaf7)]"
              >
                <span className="font-highlight text-[10px] text-slate-400 group-hover:text-[#5f6b55]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-[15px] text-slate-800 group-hover:text-[#4f5a46]">
                  {tool.name.trim()}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-12 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
          Or read the{" "}
          <Link href="/blog" className="underline decoration-dotted underline-offset-4">
            blog
          </Link>{" "}
          and{" "}
          <Link href="/pro-tips" className="underline decoration-dotted underline-offset-4">
            pro tips
          </Link>
        </p>
      </section>
    </main>
  );
}
