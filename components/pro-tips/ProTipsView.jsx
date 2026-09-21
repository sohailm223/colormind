import Link from "next/link";
import { ArrowRight, BookOpen, Copy, Sparkles, Terminal, Zap } from "lucide-react";
import { getProTipCategories, getProTipCategory, getProTipsForCategory } from "@/lib/proTips/service";
import TechLogo from "@/components/pro-tips/TechLogo";
import ProTipsScrollTracker from "@/components/pro-tips/ProTipsScrollTracker";

const levelStyles = {
  Beginner: "bg-primary/10 text-primary",
  Intermediate: "bg-amber-100 text-amber-700",
  Advanced: "bg-rose-100 text-rose-700",
};

export default async function ProTipsView({ activeSlug = "next-js" }) {
  const proTipCategories = await getProTipCategories();
  const activeCategory = await getProTipCategory(activeSlug);
  const activeTips = await getProTipsForCategory(activeCategory.slug);
  const featuredTip = activeTips[0];

  return (
    <main id="pro-tips-page" className="relative overflow-hidden bg-[#fbfaf7] text-slate-950">
      <ProTipsScrollTracker selector="#pro-tips-page" page={`pro-tips-${activeCategory.slug}`} />
      <section className="relative overflow-hidden px-4 pb-0 pt-28 md:px-6 md:pt-32">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] opacity-70">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(rgba(108,121,96,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(108,121,96,0.08) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[680px] bg-[radial-gradient(circle_at_48%_10%,rgba(108,121,96,0.18),transparent_30%),radial-gradient(circle_at_10%_42%,rgba(243,198,111,0.18),transparent_25%)]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.16em] text-primary shadow-sm backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Practical field notes
              </div>
              <h1 className="mt-7 max-w-4xl font-heading text-6xl font-medium leading-[0.88] md:text-7xl xl:text-8xl">
                Pro Tips for{" "}
                <span className="italic text-primary">builders</span>
                <span className="block text-slate-500">who ship.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                Focused lessons for the stacks developers use every day. Each category now has its own
                crawlable page, so users and search engines can land directly on the right topic.
              </p>
            </div>

            <div className="overflow-hidden rounded-[1.75rem] bg-white p-4">
              <div className="flex items-center gap-2 border-b border-slate-200 px-3 pb-3">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="ml-3 text-[11px] text-slate-500">{activeCategory.name} field note</span>
              </div>
              <div className="p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-primary">
                  Featured
                </p>
                <h2 className="mt-4 font-heading text-3xl leading-tight text-slate-950 md:text-5xl">
                  {featuredTip.title}
                </h2>
                <p className="mt-5 text-sm leading-7 text-slate-600">{featuredTip.summary}</p>
                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-[#f6f3ee]">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                      Code
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500">
                      <Copy className="h-3 w-3" />
                      Copy
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 text-xs leading-6 text-primary">
                    <code>{featuredTip.code || "// Open the tip page for implementation context."}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 rounded-t-[1.75rem] bg-white p-4 pb-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-primary">
                  Technology switchboard
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Pick a stack, then open a focused field note.
                </p>
              </div>
              <Link
                href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-black text-white transition hover:-translate-y-0.5"
              >
                Start with {activeCategory.name}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <nav className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-7" aria-label="Pro tip topics">
              {await Promise.all(proTipCategories.map(async (category) => {
                const active = activeCategory.slug === category.slug;
                const categoryTips = await getProTipsForCategory(category.slug);
                return (
                  <Link
                    key={category.slug}
                    href={`/pro-tips/${category.slug}`}
                    className={`group rounded-2xl px-4 py-4 transition hover:-translate-y-0.5 ${
                      active
                        ? "bg-primary text-white"
                        : "bg-[#f6f3ee] text-slate-700 hover:bg-primary hover:text-white"
                    }`}
                  >
                    <TechLogo slug={category.slug} className={active ? "bg-white/15 text-white" : "group-hover:bg-white/15 group-hover:text-white"} />
                    <span className="mt-4 block text-sm font-black">{category.name}</span>
                    <span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-white/15" : "bg-white text-primary group-hover:bg-white/15 group-hover:text-white"}`}>
                      {categoryTips.length} tips
                    </span>
                  </Link>
                );
              }))}
            </nav>
          </div>
        </div>
      </section>

      <section className="relative bg-white px-4 py-16 md:px-6 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 grid gap-6 lg:grid-cols-[0.52fr_0.48fr] lg:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">
                {activeCategory.name} field notes
              </p>
              <h2 className="mt-4 font-heading text-5xl leading-[0.92] text-slate-950 md:text-7xl">
                Choose the idea
                <span className="block italic text-slate-500">you can use today.</span>
              </h2>
            </div>
            <p className="text-sm leading-7 text-slate-600 md:text-base">
              {activeCategory.summary} Each note includes production context, copy-ready examples,
              and platform-specific advice.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[0.34fr_0.66fr]">
            <aside className="h-fit rounded-[1.75rem] bg-[#f6f3ee] p-6 lg:sticky lg:top-[104px]">
              <TechLogo slug={activeCategory.slug} className="h-14 w-14 rounded-3xl" />
              <h3 className="mt-7 font-heading text-4xl leading-none text-slate-950">{activeCategory.name}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-600">{activeCategory.summary}</p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Notes</p>
                  <p className="mt-3 font-heading text-4xl text-primary">{activeTips.length}</p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Level Mix</p>
                  <p className="mt-3 text-sm font-bold leading-6 text-slate-700">
                    Beginner to Advanced
                  </p>
                </div>
              </div>
              <p className="mt-8 text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                Other tracks
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {proTipCategories.filter((category) => category.slug !== activeCategory.slug).map((category) => (
                  <Link
                    key={category.slug}
                    href={`/pro-tips/${category.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:bg-primary hover:text-white"
                  >
                    <TechLogo slug={category.slug} className="h-6 w-6 rounded-lg text-[10px]" />
                    {category.name}
                  </Link>
                ))}
              </div>
              <Link
                href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-black text-white transition hover:-translate-y-0.5"
              >
                Open first note
                <ArrowRight className="h-4 w-4" />
              </Link>
            </aside>

            <div className="space-y-3">
            {activeTips.map((tip, index) => (
              <Link
                key={tip.slug}
                href={`/pro-tips/${activeCategory.slug}/${tip.slug}`}
                className="group block rounded-[1.35rem] bg-[#fbfaf7] p-6 transition hover:-translate-y-1 hover:bg-primary hover:text-white"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div className="flex gap-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-primary group-hover:bg-white/15 group-hover:text-white">
                      {index + 1}
                    </span>
                    <div>
                      <h2 className="font-heading text-2xl leading-tight text-slate-950 group-hover:text-white md:text-3xl">
                        {tip.title}
                      </h2>
                      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 group-hover:text-white/75">{tip.summary}</p>
                    </div>
                  </div>
                  <span className={`w-fit rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] group-hover:bg-white/15 group-hover:text-white ${levelStyles[tip.level]}`}>
                    {tip.level}
                  </span>
                </div>
              </Link>
            ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f6f3ee] px-4 py-20 md:px-6">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {[
            ["Learn", "Read one focused tip and understand why it works.", BookOpen],
            ["Apply", "Use the idea immediately in your stack or workflow.", Terminal],
            ["Improve", "Measure the result and keep the pattern for later.", Zap],
          ].map(([title, copy, Icon]) => (
            <article key={title} className="border-t border-primary/25 pt-6">
              <Icon className="h-6 w-6 text-primary" />
              <h2 className="mt-6 font-heading text-3xl text-slate-950">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{copy}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
