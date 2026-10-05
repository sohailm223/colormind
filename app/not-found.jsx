import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass, MapPin, Route, Search } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";

export const metadata = {
  title: "404 — Page not found",
  description: "The requested ColorMind.space page could not be found.",
  robots: { index: false, follow: true },
};

const shortcuts = LIVE_TOOLS.filter((tool) => tool.href).slice(0, 6);

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] px-4 pb-20 pt-24 text-slate-950 md:px-6 md:pt-28">
      <section className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.25rem] bg-[#1c2118] p-3 text-white sm:p-4">
        <div className="grid overflow-hidden rounded-[1.65rem] lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.95fr)]">
          <div className="relative px-6 py-12 sm:px-10 md:py-16 lg:px-14">
            <span aria-hidden="true" className="absolute -left-10 top-16 h-52 w-52 rounded-full bg-[var(--brand-primary)]/20 blur-3xl" />
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary-soft)]">
                <Compass className="h-3.5 w-3.5" /> 404 · off the map
              </p>
              <h1 className="mt-7 max-w-[12ch] font-heading text-[clamp(2.7rem,5.6vw,5rem)] font-normal leading-[0.92] tracking-[-0.035em]">This route ends here.</h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-white/60">The page may have moved, changed its name, or never existed. Pick up the trail with search, or return to familiar ground.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/search" className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-hover)]"><Search className="h-4 w-4" /> Search ColorMind</Link>
                <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"><ArrowLeft className="h-4 w-4" /> Back home</Link>
              </div>
            </div>
          </div>

          <div className="relative m-2 min-h-[330px] overflow-hidden rounded-[1.4rem] bg-[#e7eadf] p-6 text-[#1c2118] sm:p-8 lg:m-0 lg:min-h-full lg:rounded-l-[2rem]">
            <span aria-hidden="true" className="absolute -right-8 -top-14 font-heading text-[10rem] leading-none text-[#1c2118]/[0.055]">404</span>
            <div className="relative flex h-full flex-col">
              <div className="flex items-center justify-between gap-4 border-b border-[#1c2118]/10 pb-5">
                <span className="font-heading text-2xl">Route report</span>
                <Route className="h-5 w-5 text-[var(--brand-primary)]" />
              </div>
              <div className="flex flex-1 items-center py-8">
                <ol className="w-full">
                  <li className="relative flex gap-4 pb-8 after:absolute after:left-[9px] after:top-6 after:h-[calc(100%-1rem)] after:border-l after:border-dashed after:border-[#1c2118]/25">
                    <span className="mt-1 h-5 w-5 shrink-0 rounded-full border-4 border-[#e7eadf] bg-[#1c2118] ring-1 ring-[#1c2118]/25" />
                    <span><span className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#1c2118]/45">Requested path</span><span className="mt-1 block font-mono text-sm">Unknown destination</span></span>
                  </li>
                  <li className="relative flex gap-4 pb-8 after:absolute after:left-[9px] after:top-6 after:h-[calc(100%-1rem)] after:border-l after:border-dashed after:border-[#1c2118]/25">
                    <span className="mt-1 h-5 w-5 shrink-0 rounded-full border-4 border-[#e7eadf] bg-[var(--brand-primary)] ring-1 ring-[#1c2118]/20" />
                    <span><span className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#1c2118]/45">Status</span><span className="mt-1 block font-heading text-xl">No page at this address</span></span>
                  </li>
                  <li className="flex gap-4">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" />
                    <span><span className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#1c2118]/45">Nearest landmark</span><Link href="/tools" className="mt-1 inline-flex items-center gap-1 font-heading text-xl underline decoration-[#1c2118]/20 underline-offset-4 hover:text-[var(--brand-primary)]">All tools <ArrowUpRight className="h-4 w-4" /></Link></span>
                  </li>
                </ol>
              </div>
              <p className="border-t border-[#1c2118]/10 pt-5 text-xs leading-5 text-[#1c2118]/50">Nothing is broken on your device. This is simply a missing route.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl py-14 md:py-16">
        <div className="flex items-end justify-between gap-6"><div><p className="text-sm font-semibold text-primary">Useful exits</p><h2 className="mt-2 font-heading text-3xl font-normal md:text-[2.15rem]">Try one of the tools.</h2></div><Link href="/tools" className="hidden items-center gap-2 text-sm font-semibold text-primary sm:inline-flex">All tools <ArrowUpRight className="h-4 w-4" /></Link></div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((tool, index) => (
            <Link key={tool.href} href={tool.href} className="group flex min-h-[128px] items-start gap-4 rounded-[1.6rem] bg-white p-5 shadow-[0_10px_35px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.05] transition hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,23,42,0.1)]">
              <span className="text-xs tabular-nums text-primary">{String(index + 1).padStart(2, "0")}</span><span className="min-w-0"><span className="block font-heading text-2xl font-normal leading-none transition group-hover:text-primary">{tool.name.trim()}</span><span className="mt-3 block line-clamp-2 text-sm leading-6 text-slate-500">{tool.summary}</span></span><ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
