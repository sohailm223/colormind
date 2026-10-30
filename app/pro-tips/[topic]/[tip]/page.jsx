import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Code2, Layers3, Sparkles } from "lucide-react";
import CopyCode from "@/components/pro-tips/CopyCode";
import TipTerminal, { terminalLabel } from "@/components/pro-tips/TipTerminal";
import TechLogo from "@/components/pro-tips/TechLogo";
import { getAllProTips, getProTip, getProTipCategories, getProTipCategory, getProTipsForCategory } from "@/lib/proTips/service";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/* Position in the stack prints as a two-digit numeral, the way the rest of the
   knowledge base numbers its shelves. */
const pad = (value) => String(value).padStart(2, "0");

export async function generateStaticParams() {
  const proTipCategories = await getProTipCategories();
  const categoryTips = await Promise.all(
    proTipCategories.map(async (category) => ({
      category,
      tips: await getProTipsForCategory(category.slug),
    })),
  );

  return categoryTips.flatMap(({ category, tips }) =>
    tips.map((tip) => ({
      topic: category.slug,
      tip: tip.slug,
    })),
  );
}

const buildTipTitle = (tip, category) => {
  if (tip.seo?.metaTitle) return tip.seo.metaTitle;

  const bare = `${tip.title} · ${category.name} tip`;
  return bare.length + " | PixHolm".length <= 60 ? `${bare} | PixHolm` : bare;
};

const buildTipDescription = (tip) => {
  const description = tip.seo?.metaDescription || tip.metaDescription || tip.summary || "";
  return description.length < 100
    ? `${description} See practical notes for using it in a production project.`
    : description;
};

export async function generateMetadata({ params }) {
  const { topic, tip: tipSlug } = await params;
  const category = await getProTipCategory(topic);
  const tip = await getProTip(topic, tipSlug);

  if (!tip || category.slug !== topic) {
    return {};
  }

  return {
    // Keep PixHolm only when the full title still fits a typical search result.
    title: { absolute: buildTipTitle(tip, category) },
    description: buildTipDescription(tip),
    keywords: [
      tip.seo?.focusKeyword,
      ...(Array.isArray(tip.seo?.tags) ? tip.seo.tags : []),
      tip.title,
      tip.summary,
      category.name,
      category.slug === "next-js" ? "next.js image optimization" : null,
      category.slug === "performance" ? "reduce LCP with image optimization" : null,
      category.slug === "wordpress" ? "fix WordPress SEO issues" : null,
      category.slug === "css" ? "CSS gradient generator" : null,
    ].filter(Boolean),
    alternates: {
      canonical: `${SITE_URL}/pro-tips/${category.slug}/${tip.slug}`,
    },
  };
}

export default async function ProTipDetailPage({ params }) {
  const { topic, tip: tipSlug } = await params;
  const category = await getProTipCategory(topic);
  const tip = await getProTip(topic, tipSlug);

  if (!tip || category.slug !== topic) {
    notFound();
  }

  const siblingTips = await getProTipsForCategory(category.slug);
  const currentIndex = siblingTips.findIndex((item) => item.slug === tipSlug);
  const previousIndex = (currentIndex - 1 + siblingTips.length) % siblingTips.length;
  const nextIndex = (currentIndex + 1) % siblingTips.length;
  const previousTip = siblingTips[previousIndex];
  const nextTip = siblingTips[nextIndex];
  /* where this note sits on its shelf, printed as a numeral */
  const position = currentIndex + 1;
  const proTipCategories = await getProTipCategories();
  const allTips = await getAllProTips();
  const crossStackTips = proTipCategories
    .filter((item) => item.slug !== category.slug)
    .map((item) => ({
      category: item,
      tip: allTips.find((tipItem) => tipItem.category?.slug === item.slug),
    }))
    .filter((item) => item.tip);

  const pageUrl = `${SITE_URL}/pro-tips/${category.slug}/${tip.slug}`;
  const articleId = `${pageUrl}#tech-article`;
  const howToId = `${pageUrl}#how-to`;
  const howToSteps = [
    ...(tip.why || []).slice(0, 3),
    ...(tip.platformTips || []).slice(0, 3),
  ].map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    name: index < (tip.why || []).slice(0, 3).length ? `Reason ${index + 1}` : `Application ${index + 1}`,
    text: step,
  }));
  const proTipSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": articleId,
        headline: tip.title,
        description: tip.summary,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": pageUrl,
        },
        url: pageUrl,
        articleSection: category.name,
        proficiencyLevel: tip.level,
        inLanguage: "en-US",
        author: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
        },
        publisher: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/logo.png`,
          },
        },
        about: {
          "@type": "Thing",
          name: category.name,
        },
        teaches: tip.summary,
        hasPart: { "@id": howToId },
      },
      {
        "@type": "HowTo",
        "@id": howToId,
        name: tip.title,
        description: tip.summary,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": pageUrl,
        },
        step: howToSteps,
        tool: [
          {
            "@type": "HowToTool",
            name: category.name,
          },
        ],
      },
    ],
  };

  return (
    <main
      className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32"
      style={{
        "--nk-ink": "#151310",
        "--nk-primary": "var(--brand-primary)",
        "--nk-primary-ink": "color-mix(in_srgb,var(--nk-primary)_80%,var(--nk-ink))",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(proTipSchema) }}
      />

      {/* ------------------------------------------------- readout strip */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 md:px-6">
        <Link
          href={`/pro-tips/${category.slug}`}
          className="inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {category.name}
        </Link>
        <p className="font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
          {tip.level}
          <span aria-hidden="true" className="px-2 text-slate-300">
            /
          </span>
          note {pad(position)} of {pad(siblingTips.length)}
          <span aria-hidden="true" className="px-2 text-slate-300">
            /
          </span>
          {pad((tip.why || []).length)} reasons · {pad((tip.platformTips || []).length)} notes
        </p>
      </div>

      {/* ------------------------------------------------------- masthead */}
      <section className="px-4 md:px-6">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 right-0 hidden select-none font-heading text-[clamp(8rem,17vw,13rem)] leading-none tracking-[-0.05em] text-primary/10 md:block"
          >
            {pad(position)}
          </span>

          <div className="relative max-w-3xl">
            <p className="flex flex-wrap items-center gap-3 font-highlight text-[15px] uppercase tracking-[0.24em] text-[var(--nk-primary-ink)]">
              <TechLogo slug={category.slug} className="h-7 w-7 rounded-lg text-[15px]" />
              {category.name}
              <span aria-hidden="true" className="h-px w-8 bg-primary/40" />
              {tip.level}
            </p>

            <h1 className="mt-6 max-w-[20ch] font-heading text-[clamp(2.25rem,4.5vw,3.9rem)] font-normal leading-[0.98] tracking-[-0.03em]">
              {tip.title}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">{tip.summary}</p>
          </div>
        </div>
      </section>

      <nav aria-label="On this page" className="sticky top-[4.75rem] z-20 mt-8 px-4 md:top-[5.25rem] md:px-6">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-2 overflow-x-auto rounded-[1.25rem] bg-[#f1f2ec]/95 p-2.5 shadow-[0_12px_35px_rgba(21,19,16,0.08)] backdrop-blur-xl">
          <span className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-700">
            <BookOpen className="h-4 w-4 text-primary" /> On this page
          </span>
          <a href="#code" className="inline-flex flex-none items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-slate-600 shadow-sm transition hover:text-primary">
            <Code2 className="h-4 w-4" /> Code example
          </a>
          <a href="#reasons" className="inline-flex flex-none items-center gap-2 rounded-full px-4 py-2 text-sm text-slate-600 transition hover:bg-white hover:text-primary">
            <CheckCircle2 className="h-4 w-4" /> Why it matters
          </a>
          <a href="#notes" className="inline-flex flex-none items-center gap-2 rounded-full px-4 py-2 text-sm text-slate-600 transition hover:bg-white hover:text-primary">
            <Layers3 className="h-4 w-4" /> Platform notes
          </a>
        </div>
      </nav>

      {/* ----------------------------------------------------- terminal */}
      <section id="code" className="scroll-mt-28 px-4 pt-8 md:px-6 md:pt-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-highlight text-[15px] uppercase tracking-[0.18em] text-[var(--nk-primary-ink)]">Code example</p>
              <h2 className="mt-2 font-heading text-2xl font-normal leading-tight md:text-3xl">Copy, adapt, and ship.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-500">Read the numbered lines, copy the complete snippet, then adjust the values for your project.</p>
          </div>
          <div className="overflow-hidden rounded-[1.6rem] bg-[#111510] p-2 shadow-[0_24px_70px_rgba(21,19,16,0.22)] md:p-3">
            <TipTerminal
              tone="dark"
              code={tip.code}
              label={terminalLabel(tip.code, `${category.name} snippet`)}
              action={<CopyCode code={tip.code} variant="dark" />}
              className="rounded-[1.15rem]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2 pt-3 text-[15px] text-white/45 md:px-4">
              <span className="inline-flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-[#b6c5a4]" /> Production-ready starting point</span>
              <span>{String(tip.code || "").split("\n").length} lines · copy with one click</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------- reasons and notes */}
      <section className="px-4 py-10 md:px-6 md:py-12">
        <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-14">
          <div id="reasons" className="scroll-mt-40 rounded-[1.75rem] bg-white p-5 shadow-[0_18px_55px_rgba(21,19,16,0.06)] md:p-8">
            <p className="font-highlight text-[15px] uppercase tracking-[0.22em] text-[var(--nk-primary-ink)]">
              Why this matters
            </p>
            <h2 className="mt-4 font-heading text-3xl font-normal leading-tight md:text-4xl">
              The production reason.
            </h2>
            <ol className="mt-7 space-y-3">
              {(tip.why || []).map((point, index) => (
                <li key={point} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 rounded-[1.1rem] bg-primary/[0.055] p-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-heading text-base leading-none text-[var(--nk-primary-ink)] shadow-sm">
                    {pad(index + 1)}
                  </span>
                  <p className="pt-0.5 text-sm leading-7 text-slate-700">{point}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* the other thing worth darkening: what breaks in production */}
          <div
            id="notes"
            className="relative scroll-mt-40 overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink)_82%,var(--nk-primary))] p-6 shadow-[0_18px_55px_rgba(21,19,16,0.15)] md:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-35 blur-3xl"
            />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2.5">
                  <TechLogo slug={category.slug} className="h-7 w-7 rounded-lg text-[15px]" />
                  <span className="font-highlight text-[15px] uppercase tracking-[0.22em] text-[#b6c5a4]">
                    Platform notes
                  </span>
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 font-highlight text-[15px] tracking-[0.16em] text-[#f6f3ee]/70">
                  {pad((tip.platformTips || []).length)}
                </span>
              </div>

              <h2 className="mt-5 font-heading text-3xl font-normal leading-tight text-[#f6f3ee] md:text-4xl">
                How it holds up outside a demo.
              </h2>

              {/* every note is written "Platform: what to do", so it prints as
                  a numbered shelf of platform keys and their advice */}
              <ul className="mt-9 space-y-7">
                {(tip.platformTips || []).map((note, index) => {
                  const parts = note.match(/^([^:]{2,32}):\s*(.+)$/);
                  return (
                    <li key={note} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4">
                      <span aria-hidden="true" className="font-heading text-lg leading-none text-[#b6c5a4]">
                        {pad(index + 1)}
                      </span>
                      <span className="min-w-0">
                        <span className="font-highlight text-[15px] uppercase tracking-[0.16em] text-[#b6c5a4]">
                          {parts ? parts[1] : "Note"}
                        </span>
                        <span className="mt-2 block text-sm leading-6 text-[#f6f3ee]/75">
                          {parts ? parts[2] : note}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ previous / next */}
      <section className="px-4 pb-6 md:px-6">
        <nav
          className="mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-2"
          aria-label="Next and previous pro tips"
        >
          <Link
            href={`/pro-tips/${category.slug}/${previousTip.slug}`}
            className="group flex min-h-[8.5rem] flex-col justify-between rounded-[1.5rem] p-6 transition-colors hover:bg-primary/5"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
              <span className="inline-flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous note
              </span>
              <span aria-hidden="true" className="text-slate-300">
                {pad(previousIndex + 1)}
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight transition-colors group-hover:text-primary">
              {previousTip.title}
            </p>
          </Link>

          <Link
            href={`/pro-tips/${category.slug}/${nextTip.slug}`}
            className="group flex min-h-[8.5rem] flex-col justify-between rounded-[1.5rem] p-6 text-right transition-colors hover:bg-primary/5"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
              <span aria-hidden="true" className="text-slate-300">
                {pad(nextIndex + 1)}
              </span>
              <span className="inline-flex items-center gap-2">
                Next note
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight transition-colors group-hover:text-primary">
              {nextTip.title}
            </p>
          </Link>
        </nav>
      </section>

      {/* ---------------------------------------------------- other stacks */}
      <section className="px-4 pb-20 pt-6 md:px-6 md:pt-8">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-7">
            <div className="min-w-0">
              <p className="font-highlight text-[15px] uppercase tracking-[0.22em] text-[var(--nk-primary-ink)]">
                Explore other stacks
              </p>
              <h2 className="mt-3 font-heading text-3xl font-normal leading-tight md:text-4xl">
                Jump into a different technology.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600">
              {pad(siblingTips.length)} {category.name} notes on this shelf, and six more stacks beside it.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {crossStackTips.map(({ category: stack, tip: stackTip }, index) => (
              <Link
                key={stack.slug}
                href={`/pro-tips/${stack.slug}/${stackTip.slug}`}
                className="group relative flex min-h-52 flex-col overflow-hidden rounded-[1.5rem] p-6 transition-colors hover:bg-primary/5"
              >
                {/* the shelf numeral, set as a ghost behind the tile */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-5 top-4 select-none font-heading text-[3.75rem] leading-none tracking-[-0.04em] text-[var(--nk-primary-ink)] opacity-10 transition-opacity duration-500 group-hover:opacity-25"
                >
                  {pad(index + 1)}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[var(--nk-primary)] opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
                />

                <div className="relative flex items-center gap-3">
                  <TechLogo slug={stack.slug} className="h-9 w-9 rounded-xl text-[15px]" />
                  <span className="font-highlight text-[15px] uppercase tracking-[0.18em] text-[var(--nk-primary-ink)]">
                    {stack.name}
                  </span>
                </div>

                <h3 className="relative mt-6 max-w-[20ch] font-heading text-2xl leading-tight transition-colors group-hover:text-[var(--nk-primary-ink)]">
                  {stackTip.title}
                </h3>
                <p className="relative mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                  {stackTip.summary}
                </p>

                <span className="relative mt-auto inline-flex items-center gap-2 pt-6 font-highlight text-[15px] uppercase tracking-[0.18em] text-slate-500 transition-colors group-hover:text-[var(--nk-primary-ink)]">
                  Open the note
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
