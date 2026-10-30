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
import TipTerminal, { terminalLabel } from "@/components/pro-tips/TipTerminal";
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
      <section className="px-4 pb-8 pt-28 md:px-6 md:pt-32">
        <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#eef1e9_0%,#fbfaf7_52%,#f0ede5_100%)] p-5 shadow-[0_24px_80px_rgba(21,19,16,0.08)] md:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.84fr_1.16fr] lg:items-center">
            <div className="min-w-0 lg:pr-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[15px] font-black uppercase tracking-[0.18em] text-primary shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Practical field notes
              </span>

              <h1 className="mt-6 max-w-3xl font-heading text-[clamp(2.7rem,5vw,4.5rem)] leading-[0.94] tracking-[-0.035em]">
                Pro tips for{" "}
                <span className="italic text-primary">builders</span> who ship.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                Focused lessons for the stacks developers use every day — each with a production
                reason, a copy-ready example, and notes for the platforms you actually deploy on.
              </p>

              <div className="mt-7 grid grid-cols-3 gap-2">
                {[
                  ["Stacks", proTipCategories.length],
                  ["Field notes", allTips.length],
                  ["Depth", "Beginner to advanced"],
                ].map(([label, value], index) => (
                  <div
                    key={label}
                    className="rounded-2xl bg-white/70 p-3 shadow-sm md:p-4"
                  >
                    <p className="text-[15px] font-black uppercase tracking-[0.12em] text-slate-500">{label}</p>
                    <p className={`mt-2 text-slate-950 ${index === 2 ? "text-sm font-semibold leading-5" : "text-2xl"}`}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Featured note: the artefact first, the copy button is real. */}
            {featuredTip ? (
              <section className="overflow-hidden rounded-[1.65rem] bg-[#111510] p-2 shadow-[0_24px_70px_rgba(21,19,16,0.2)] md:p-3">
                <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 md:px-4">
                  <span className="inline-flex items-center gap-2 text-[15px] font-black uppercase tracking-[0.18em] text-[#c8d7ba]">
                    <TechLogo slug={activeCategory.slug} className="h-6 w-6 rounded-lg text-[15px]" />
                    Featured in {activeCategory.name}
                  </span>
                  <span className="text-[15px] font-semibold text-white/45">
                    {activeTips.length} notes in this stack
                  </span>
                </div>

                <div className="rounded-[1.2rem] bg-[#f9f8f4] p-5 md:p-6">
                  <h2 className="font-heading text-2xl leading-tight text-slate-950 md:text-[2rem]">
                    {featuredTip.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{featuredTip.summary}</p>

                  {/* code always prints as a terminal, here and on the note page */}
                  <TipTerminal
                    className="mt-5"
                    compact
                    maxHeight="none"
                    tone="dark"
                    code={featuredTip.code || "// Open the note for implementation context."}
                    label={terminalLabel(featuredTip.code, `${activeCategory.name} snippet`)}
                    action={<CopyCode code={featuredTip.code} variant="dark" />}
                  />

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className={`rounded-full px-3 py-1.5 text-[15px] font-black uppercase tracking-[0.14em] ${LEVEL_CHIPS[featuredTip.level] || "bg-slate-100 text-slate-600"}`}>
                      {featuredTip.level} · {String(featuredTip.code || "").split("\n").length} lines
                    </span>
                    <Link
                      href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`}
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-black text-white transition hover:-translate-y-0.5 hover:bg-primary/90"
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
      <section className="px-4 py-8 md:px-6">
        <nav className="mx-auto w-full max-w-7xl" aria-label="Pro tip topics">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-[15px] font-black uppercase tracking-[0.22em] text-slate-500">
              Technology switchboard
            </p>
            <p className="text-xs font-semibold text-slate-400">
              Pick a stack, then open a focused field note.
            </p>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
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
                    <span className="block truncate text-sm font-black">{category.name}</span>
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
              <p className="text-[15px] font-black uppercase tracking-[0.22em] text-primary">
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
            <aside className="rounded-[1.5rem] bg-[#eef1e9] p-5 shadow-sm lg:sticky lg:top-[104px]">
              <TechLogo slug={activeCategory.slug} className="h-12 w-12 rounded-2xl text-sm" />
              <h3 className="mt-5 font-heading text-2xl leading-tight text-slate-950">
                {activeCategory.name}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{activeCategory.summary}</p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white/75 px-3 py-3">
                  <p className="text-[15px] font-black uppercase tracking-[0.16em] text-slate-500">
                    Notes
                  </p>
                  <p className="mt-1.5 text-2xl text-primary">{activeTips.length}</p>
                </div>
                <div className="rounded-xl bg-white/75 px-3 py-3">
                  <p className="text-[15px] font-black uppercase tracking-[0.16em] text-slate-500">
                    Levels
                  </p>
                  <p className="mt-1.5 text-xs font-bold leading-5 text-slate-700">
                    Beginner to advanced
                  </p>
                </div>
              </div>

              <p className="mt-6 text-[15px] font-black uppercase tracking-[0.2em] text-slate-500">
                Other tracks
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {proTipCategories
                  .filter((category) => category.slug !== activeCategory.slug)
                  .map((category) => (
                    <Link
                      key={category.slug}
                      href={`/pro-tips/${category.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-white hover:text-primary"
                    >
                      <TechLogo slug={category.slug} className="h-5 w-5 rounded-md text-[15px]" />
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
                  className="group block rounded-[1.5rem] bg-white p-5 shadow-[0_8px_28px_rgba(21,19,16,0.045)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(21,19,16,0.08)]"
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
                      className={`w-fit shrink-0 rounded-full border px-3 py-1 text-[15px] font-black uppercase tracking-[0.12em] ${LEVEL_CHIPS[tip.level] || "border-slate-200 bg-white text-slate-500"}`}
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
      <section className="px-4 pb-20 pt-8 md:px-6 md:pt-12">
        <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-[2rem] bg-[#171b15] px-5 py-8 text-white shadow-[0_28px_80px_rgba(21,19,16,0.18)] md:px-9 md:py-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-[15px] font-black uppercase tracking-[0.2em] text-[#b6c5a4]">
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
              ["01", "Learn", "Understand the production reason and the tradeoff behind the pattern.", "2–4 min", BookOpen],
              ["02", "Apply", "Copy the focused example, adapt the values, and use it in your stack.", "Copy-ready", Terminal],
              ["03", "Improve", "Check the real result, keep what works, and move to the next bottleneck.", "Measure it", Zap],
            ].map(([number, title, copy, meta, Icon]) => (
              <article key={title} className="group relative rounded-[1.4rem] bg-white/[0.065] p-5 transition hover:-translate-y-1 hover:bg-white/[0.1] md:p-6">
                <div className="relative flex items-center justify-between gap-4">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#252c21] shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
                    <Icon className="h-5 w-5 text-[#c8d7ba]" />
                  </span>
                  <span className="font-heading text-4xl leading-none text-white/10 transition group-hover:text-[#b6c5a4]/30">{number}</span>
                </div>
                <h3 className="mt-6 font-heading text-2xl text-white">{title}</h3>
                <p className="mt-2 min-h-[4rem] text-sm leading-6 text-white/60">{copy}</p>
                <span className="mt-5 inline-flex rounded-full bg-white/[0.07] px-3 py-1.5 text-[15px] font-black uppercase tracking-[0.15em] text-[#b6c5a4]">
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
