import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles, Terminal, Zap } from "lucide-react";
import {
  getAllProTips,
  getProTipCategories,
  getProTipCategory,
  getProTipsForCategory,
} from "@/lib/proTips/service";
import TechLogo from "@/components/pro-tips/TechLogo";
import CopyCode from "@/components/pro-tips/CopyCode";
import ProTipsScrollTracker from "@/components/pro-tips/ProTipsScrollTracker";

const LEVEL_CHIPS = {
  Beginner: "border-primary/30 bg-primary/5 text-primary",
  Intermediate: "border-amber-200 bg-amber-50 text-amber-700",
  Advanced: "border-rose-200 bg-rose-50 text-rose-700",
};

export default async function ProTipsView({ activeSlug = "next-js" }) {
  const proTipCategories = await getProTipCategories();
  const activeCategory = await getProTipCategory(activeSlug);
  const activeTips = await getProTipsForCategory(activeCategory.slug);
  const featuredTip = activeTips[0];

  const allTips = await getAllProTips();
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
      <section className="px-4 pb-10 pt-28 md:px-6 md:pt-36">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Practical field notes
              </span>

              <h1 className="mt-6 max-w-3xl font-heading text-4xl leading-[0.98] md:text-6xl">
                Pro tips for{" "}
                <span className="italic text-primary">builders</span> who ship.
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
                Focused lessons for the stacks developers use every day — each with a production
                reason, a copy-ready example, and notes for the platforms you actually deploy on.
              </p>

              <div className="mt-8 flex flex-col gap-6 border-t border-slate-200 pt-6 sm:flex-row">
                {[
                  ["Stacks", proTipCategories.length],
                  ["Field notes", allTips.length],
                  ["Depth", "Beginner to advanced"],
                ].map(([label, value], index) => (
                  <div
                    key={label}
                    className={`min-w-[140px] ${index > 0 ? "sm:border-l sm:border-slate-200 sm:pl-8" : ""}`}
                  >
                    <p className="text-xs font-semibold text-slate-500">{label}</p>
                    <p className="mt-2 text-2xl text-slate-950">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Featured note: the artefact first, the copy button is real. */}
            {featuredTip ? (
              <section className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3">
                  <span className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                    <TechLogo slug={activeCategory.slug} className="h-6 w-6 rounded-lg text-[10px]" />
                    Featured in {activeCategory.name}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {activeTips.length} notes in this stack
                  </span>
                </div>

                <div className="p-5">
                  <h2 className="font-heading text-2xl leading-tight text-slate-950 md:text-3xl">
                    {featuredTip.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{featuredTip.summary}</p>

                  <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfaf7]">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3">
                      <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                        Copy-ready example
                      </span>
                      <CopyCode code={featuredTip.code} />
                    </div>
                    <pre className="max-h-[220px] overflow-auto p-4 text-xs leading-6 text-slate-700 thin-scroll">
                      <code>{featuredTip.code || "// Open the note for implementation context."}</code>
                    </pre>
                  </div>

                  <Link
                    href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`}
                    className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-black text-white transition hover:bg-primary/90"
                  >
                    Read the full note
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- switchboard */}
      <section className="px-4 pb-10 md:px-6">
        <nav className="mx-auto w-full max-w-7xl" aria-label="Pro tip topics">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-500">
              Technology switchboard
            </p>
            <p className="text-xs font-semibold text-slate-400">
              Pick a stack, then open a focused field note.
            </p>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {proTipCategories.map((category) => {
              const active = activeCategory.slug === category.slug;
              return (
                <Link
                  key={category.slug}
                  href={`/pro-tips/${category.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition ${
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  <TechLogo
                    slug={category.slug}
                    className={
                      active
                        ? "h-9 w-9 rounded-xl bg-white/15 text-white"
                        : "h-9 w-9 rounded-xl border border-slate-200 bg-[#fbfaf7] text-primary"
                    }
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-black">{category.name}</span>
                    <span className={`block text-[11px] font-semibold ${active ? "text-white/75" : "text-slate-400"}`}>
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
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">
                {activeCategory.name} field notes
              </p>
              <h2 className="mt-3 font-heading text-3xl leading-tight md:text-4xl">
                Choose the idea you can use today.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600">
              {activeCategory.summary} Each note includes production context, copy-ready examples,
              and platform-specific advice.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
            <aside className="rounded-[1.5rem] border border-slate-200 bg-white p-5 lg:sticky lg:top-[104px]">
              <TechLogo slug={activeCategory.slug} className="h-12 w-12 rounded-2xl text-sm" />
              <h3 className="mt-5 font-heading text-2xl leading-tight text-slate-950">
                {activeCategory.name}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{activeCategory.summary}</p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-3">
                  <p className="text-[11px] font-black uppercase tracking-[0.16em] text-slate-500">
                    Notes
                  </p>
                  <p className="mt-1.5 text-2xl text-primary">{activeTips.length}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#fbfaf7] px-3 py-3">
                  <p className="text-[11px] font-black uppercase tracking-[0.16em] text-slate-500">
                    Levels
                  </p>
                  <p className="mt-1.5 text-xs font-bold leading-5 text-slate-700">
                    Beginner to advanced
                  </p>
                </div>
              </div>

              <p className="mt-6 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
                Other tracks
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {proTipCategories
                  .filter((category) => category.slug !== activeCategory.slug)
                  .map((category) => (
                    <Link
                      key={category.slug}
                      href={`/pro-tips/${category.slug}`}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#fbfaf7] px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-primary/40 hover:text-primary"
                    >
                      <TechLogo slug={category.slug} className="h-5 w-5 rounded-md text-[9px]" />
                      {category.name}
                    </Link>
                  ))}
              </div>

              {featuredTip ? (
                <Link
                  href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`}
                  className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-xs font-black text-white transition hover:bg-primary/90"
                >
                  Open first note
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : null}
            </aside>

            <div className="space-y-3">
              {activeTips.map((tip, index) => (
                <Link
                  key={tip.slug}
                  href={`/pro-tips/${activeCategory.slug}/${tip.slug}`}
                  className="group block rounded-[1.5rem] border border-slate-200 bg-white p-5 transition hover:border-primary/40"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex min-w-0 gap-4">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-xs font-black text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-heading text-2xl leading-tight text-slate-950 group-hover:text-primary">
                          {tip.title}
                        </h3>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                          {tip.summary}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-fit shrink-0 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] ${LEVEL_CHIPS[tip.level] || "border-slate-200 bg-white text-slate-500"}`}
                    >
                      {tip.level}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- method */}
      <section className="bg-[#f6f3ee] px-4 py-16 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-4 md:grid-cols-3">
          {[
            ["Learn", "Read one focused tip and understand why it works.", BookOpen],
            ["Apply", "Use the idea immediately in your stack or workflow.", Terminal],
            ["Improve", "Measure the result and keep the pattern for later.", Zap],
          ].map(([title, copy, Icon]) => (
            <article
              key={title}
              className="rounded-[1.5rem] border border-slate-200 bg-white p-6"
            >
              <Icon className="h-5 w-5 text-primary" />
              <h2 className="mt-5 font-heading text-2xl text-slate-950">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">{copy}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
