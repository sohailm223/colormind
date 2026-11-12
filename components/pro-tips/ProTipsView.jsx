import Link from "next/link";
import { ArrowRight, BookOpen, ChevronDown, Sparkles, Terminal, Zap } from "lucide-react";
import {
  getProTipCategories,
  getProTipCategory,
  getProTipsForCategory,
} from "@/lib/proTips/service";
import TechLogo from "@/components/pro-tips/TechLogo";
import ProTipsScrollTracker from "@/components/pro-tips/ProTipsScrollTracker";
import ProTipsExplorer from "@/components/pro-tips/ProTipsExplorer";

export default async function ProTipsView({ activeSlug = "next-js" }) {
  const proTipCategories = await getProTipCategories();
  const activeCategory = await getProTipCategory(activeSlug);
  const activeTips = await getProTipsForCategory(activeCategory.slug);
  const featuredTip = activeTips[0];

  const categoryCounts = await Promise.all(
    proTipCategories.map(async (category) => ({
      slug: category.slug,
      count: (await getProTipsForCategory(category.slug)).length,
    })),
  );
  const countFor = (slug) => categoryCounts.find((entry) => entry.slug === slug)?.count || 0;

  return (
    <main id="pro-tips-page" className="bg-[#fbfaf7] text-slate-950">
      <ProTipsScrollTracker selector="#pro-tips-page" page={`pro-tips-${activeCategory.slug}`} />

      {/* -------------------------------------------------------- masthead */}
      <section className="overflow-hidden bg-[radial-gradient(circle_at_82%_12%,rgba(108,121,96,0.18),transparent_34%),linear-gradient(135deg,#eef1e7_0%,#fbfaf7_58%,#e5eadc_100%)] px-4 pb-10 pt-28 text-slate-950 md:px-6 md:pb-12 md:pt-32">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-7 lg:grid-cols-[1fr_0.78fr] lg:items-center">
            <div className="min-w-0 lg:pr-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Practical field notes
              </span>

              <h1 className="mt-5 max-w-3xl font-heading text-[clamp(2.2rem,4.1vw,3.75rem)] leading-[1.02] tracking-[-0.03em]">
                Pro tips for{" "}
                <span className="italic text-primary">builders</span> who ship.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                Find a real development problem, understand the decision behind it, and leave with code you can use today.
              </p>

              <div className="mt-7 flex flex-wrap gap-2">{proTipCategories.slice(0, 5).map((category) => <Link key={category.slug} href={`/pro-tips/${category.slug}`} className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:text-primary">{category.name}</Link>)}</div>
            </div>

            {featuredTip ? (
              <section className="overflow-hidden rounded-[1.25rem] bg-white/90 p-5 text-slate-950 shadow-[0_18px_55px_rgba(21,19,16,0.08)] ring-1 ring-black/[0.04] backdrop-blur md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.18em] text-primary">
                    <TechLogo slug={activeCategory.slug} className="h-7 w-7 rounded-lg bg-primary/10 text-[15px] text-primary" />
                    Featured in {activeCategory.name}
                  </span>
                  <span className="text-[15px] font-semibold text-slate-400">
                    {activeTips.length} notes in this stack
                  </span>
                </div>

                <div className="mt-5">
                  <h2 className="font-heading text-2xl leading-tight text-slate-950 md:text-[2rem]"><Link href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`} className="transition hover:text-primary">{featuredTip.title}</Link></h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600">{featuredTip.summary}</p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                      Featured · {featuredTip.level}
                    </span>
                    <Link
                      href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-950"
                    >
                      Read the full note
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- switchboard */}
      <section className="px-4 py-5 md:px-6 md:py-8">
        <nav className="mx-auto w-full max-w-7xl" aria-label="Pro tip topics">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-[15px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Technology switchboard
            </p>
            <p className="text-xs font-semibold text-slate-400">
              Pick a stack, then open a focused field note.
            </p>
          </div>

          <details className="mt-4 rounded-2xl bg-white p-2 shadow-sm md:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-2 text-sm font-semibold">
              <span className="flex items-center gap-3"><TechLogo slug={activeCategory.slug} className="h-9 w-9 rounded-xl text-[15px]" />{activeCategory.name}</span>
              <ChevronDown className="h-4 w-4 text-primary" />
            </summary>
            <div className="grid gap-2 border-t border-slate-100 pt-2">
              {proTipCategories.map((category) => <Link key={category.slug} href={`/pro-tips/${category.slug}`} className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-semibold ${activeCategory.slug === category.slug ? "bg-primary text-white" : "text-slate-700 hover:bg-slate-50"}`}><span>{category.name}</span><span className="text-xs opacity-70">{countFor(category.slug)} tips</span></Link>)}
            </div>
          </details>

          <div className="mt-4 hidden gap-2 md:flex md:overflow-x-auto md:pb-2">
            {proTipCategories.map((category) => {
              const active = activeCategory.slug === category.slug;
              return (
                <Link
                  key={category.slug}
                  href={`/pro-tips/${category.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-w-[170px] flex-1 items-center gap-3 rounded-2xl px-3.5 py-3 transition ${
                    active
                      ? "bg-primary text-white shadow-[0_12px_30px_rgba(108,121,96,0.22)]"
                      : "bg-white text-slate-700 shadow-sm hover:-translate-y-0.5 hover:text-primary"
                  }`}
                >
                  <TechLogo
                    slug={category.slug}
                    className={
                      active
                        ? "h-9 w-9 rounded-xl bg-white/15 text-white"
                        : "h-9 w-9 rounded-xl bg-[#f1f2ec] text-primary"
                    }
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{category.name}</span>
                    <span className={`block text-[15px] font-semibold ${active ? "text-white/75" : "text-slate-400"}`}>
                      {countFor(category.slug)} tips
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </section>

      {/* ---------------------------------------------------- notes list */}
      <section className="px-4 pb-14 md:px-6">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold uppercase tracking-[0.22em] text-primary">
                {activeCategory.name} field notes
              </p>
              <h2 className="mt-3 max-w-2xl font-heading text-3xl leading-tight md:text-4xl">
                Choose the idea you can use today.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600">
              {activeCategory.summary} Each note includes production context, copy-ready examples,
              and platform-specific advice.
            </p>
          </div>

          <div className="mt-8"><ProTipsExplorer tips={activeTips} category={activeCategory} /></div>
        </div>
      </section>

      {/* --------------------------------------------------------- method */}
      <section className="px-4 pb-20 pt-8 md:px-6 md:pt-12">
        <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-[2rem] bg-[#171b15] px-5 py-8 text-white shadow-[0_28px_80px_rgba(21,19,16,0.18)] md:px-9 md:py-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.2em] text-[#b6c5a4]">
                <Sparkles className="h-3.5 w-3.5" /> A repeatable workflow
              </p>
              <h2 className="mt-3 max-w-xl font-heading text-3xl leading-tight md:text-4xl">
                From useful idea to better production code.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-white/60">
              Every field note follows the same short path, so you can understand it, use it, and verify the result without reading a long tutorial.
            </p>
          </div>

          <div className="relative mt-8 grid gap-3 md:grid-cols-3">
            <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-white/10 md:block" />
            {[
              ["Learn", "Understand the production reason and the tradeoff behind the pattern.", "2–4 min", BookOpen],
              ["Apply", "Copy the focused example, adapt the values, and use it in your stack.", "Copy-ready", Terminal],
              ["Improve", "Check the real result, keep what works, and move to the next bottleneck.", "Measure it", Zap],
            ].map(([title, copy, meta, Icon]) => (
              <article key={title} className="group relative rounded-[1.4rem] bg-white/[0.065] p-5 transition hover:-translate-y-1 hover:bg-white/[0.1] md:p-6">
                <div className="relative flex items-center justify-between gap-4">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#252c21] shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
                    <Icon className="h-5 w-5 text-[#c8d7ba]" />
                  </span>
                </div>
                <h3 className="mt-6 font-heading text-2xl text-white">{title}</h3>
                <p className="mt-2 min-h-[4rem] text-sm leading-6 text-white/60">{copy}</p>
                <span className="mt-5 inline-flex rounded-full bg-white/[0.07] px-3 py-1.5 text-[15px] font-semibold uppercase tracking-[0.15em] text-[#b6c5a4]">
                  {meta}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
