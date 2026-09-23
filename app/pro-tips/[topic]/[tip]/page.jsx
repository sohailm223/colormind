import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, SquareTerminal } from "lucide-react";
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

export async function generateMetadata({ params }) {
  const category = await getProTipCategory(params.topic);
  const tip = await getProTip(params.topic, params.tip);

  if (!tip || category.slug !== params.topic) {
    return {};
  }

  return {
    title: tip.seo?.metaTitle || `${tip.title} | ${category.name} Pro Tip`,
    description: tip.seo?.metaDescription || tip.summary,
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
      canonical: `/pro-tips/${category.slug}/${tip.slug}`,
    },
  };
}

export default async function ProTipDetailPage({ params }) {
  const category = await getProTipCategory(params.topic);
  const tip = await getProTip(params.topic, params.tip);

  if (!tip || category.slug !== params.topic) {
    notFound();
  }

  const siblingTips = await getProTipsForCategory(category.slug);
  const currentIndex = siblingTips.findIndex((item) => item.slug === params.tip);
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
      className="bg-[color-mix(in_srgb,var(--nk-ink)_88%,var(--nk-primary))] pt-28 text-[#f6f3ee] md:pt-32"
      style={{ "--nk-ink": "#151310", "--nk-primary": "#6c7960" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(proTipSchema) }}
      />

      {/* ------------------------------------------------- readout strip */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 md:px-6">
        <Link
          href={`/pro-tips/${category.slug}`}
          className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[#f6f3ee]/55 transition hover:text-[#b6c5a4]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {category.name}
        </Link>
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[#b6c5a4]/80">
          {tip.level}
          <span aria-hidden="true" className="px-2 text-[#f6f3ee]/25">
            /
          </span>
          note {pad(position)} of {pad(siblingTips.length)}
        </p>
      </div>

      {/* ------------------------------------------------------- masthead */}
      <section className="px-4 md:px-6">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-[color-mix(in_srgb,var(--nk-ink)_80%,var(--nk-primary))] px-6 py-10 md:px-10 md:py-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[38%] right-[2%] select-none font-heading text-[clamp(9rem,22vw,17rem)] leading-[0.8] tracking-[-0.05em] text-[#b6c5a4] opacity-[0.13]"
          >
            {pad(position)}
          </span>

          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)] lg:items-end lg:gap-14">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-3 font-highlight text-[10.5px] uppercase tracking-[0.24em] text-[#b6c5a4]">
                <TechLogo slug={category.slug} className="h-7 w-7 rounded-lg text-[10px]" />
                {category.name}
                <span aria-hidden="true" className="h-px w-8 bg-[#b6c5a4]/45" />
                {tip.level}
              </p>

              <h1 className="mt-6 max-w-[24ch] font-heading text-[clamp(2.4rem,5.2vw,4.4rem)] font-normal leading-[0.98] tracking-[-0.03em]">
                {tip.title}
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-[#f6f3ee]/70">{tip.summary}</p>
            </div>

            {/* spec strip — each cell jumps to the section it counts */}
            <dl className="grid grid-cols-3 gap-4">
              {[
                ["Code", "Copy-ready", "#code"],
                ["Reasons", pad((tip.why || []).length), "#reasons"],
                ["Notes", pad((tip.platformTips || []).length), "#notes"],
              ].map(([label, value, href]) => (
                <div key={label} className="rounded-2xl bg-black/25 px-4 py-4">
                  <dt className="font-highlight text-[10px] uppercase tracking-[0.16em] text-[#f6f3ee]/60">
                    {label}
                  </dt>
                  <dd className="mt-2">
                    <a
                      href={href}
                      className="font-heading text-lg leading-none text-[#f6f3ee] transition-colors hover:text-[#b6c5a4] sm:text-xl"
                    >
                      {value}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- terminal */}
      <section id="code" className="scroll-mt-28 px-4 pt-6 md:px-6 md:pt-8">
        <div className="mx-auto w-full max-w-6xl">
          <TipTerminal
            tone="dark"
            code={tip.code}
            label={terminalLabel(tip.code, `${category.name} snippet`)}
            action={<CopyCode code={tip.code} variant="dark" />}
          />
          <p className="mt-3 px-1 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[#f6f3ee]/50">
            Copy-ready · {String(tip.code || "").split("\n").length} lines · printed as a terminal
          </p>
        </div>
      </section>

      {/* ------------------------------------------- reasons and notes */}
      <section className="px-4 py-6 md:px-6 md:py-8">
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div
            id="reasons"
            className="relative scroll-mt-28 overflow-hidden rounded-[2rem] bg-[color-mix(in_srgb,var(--nk-ink)_74%,var(--nk-primary))] p-6 md:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-30 blur-3xl"
            />
            <div className="relative">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-[#b6c5a4]">
                  Why this matters
                </p>
                <span className="font-highlight text-[10.5px] tracking-[0.18em] text-[#f6f3ee]/55">
                  {pad((tip.why || []).length)} points
                </span>
              </div>
              <h2 className="mt-4 font-heading text-3xl font-normal leading-tight md:text-4xl">
                The production reason.
              </h2>
              <ol className="mt-8 space-y-7">
                {(tip.why || []).map((point, index) => (
                  <li key={point} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
                    <span className="font-heading text-xl leading-none text-[#b6c5a4]">
                      {pad(index + 1)}
                    </span>
                    <p className="text-sm leading-7 text-[#f6f3ee]/70">{point}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div
            id="notes"
            className="relative scroll-mt-28 overflow-hidden rounded-[2rem] bg-[color-mix(in_srgb,var(--nk-ink)_74%,var(--nk-primary))] p-6 md:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -bottom-20 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-30 blur-3xl"
            />
            <div className="relative">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-[#b6c5a4]">
                  Platform notes
                </p>
                <SquareTerminal className="h-4 w-4 text-[#f6f3ee]/35" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-heading text-3xl font-normal leading-tight md:text-4xl">
                How it holds up outside a demo.
              </h2>
              {/* every note is written "Platform: what to do", so it prints as a key/value stack */}
              <ul className="mt-8 space-y-6">
                {(tip.platformTips || []).map((note) => {
                  const parts = note.match(/^([^:]{2,32}):\s*(.+)$/);
                  return (
                    <li key={note}>
                      <span className="font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#b6c5a4]">
                        {parts ? parts[1] : "Note"}
                      </span>
                      <p className="mt-2 text-sm leading-6 text-[#f6f3ee]/70">
                        {parts ? parts[2] : note}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ previous / next */}
      <section className="px-4 py-6 md:px-6 md:py-8">
        <nav
          className="mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-2"
          aria-label="Next and previous pro tips"
        >
          <Link
            href={`/pro-tips/${category.slug}/${previousTip.slug}`}
            className="group flex min-h-[8.5rem] flex-col justify-between rounded-[1.75rem] bg-black/25 p-6 transition-colors hover:bg-[color-mix(in_srgb,var(--nk-ink)_62%,var(--nk-primary))]"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[#f6f3ee]/50">
              <span className="inline-flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous note
              </span>
              <span aria-hidden="true" className="text-[#b6c5a4]/60">
                {pad(previousIndex + 1)}
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight transition-colors group-hover:text-[#b6c5a4]">
              {previousTip.title}
            </p>
          </Link>

          <Link
            href={`/pro-tips/${category.slug}/${nextTip.slug}`}
            className="group flex min-h-[8.5rem] flex-col justify-between rounded-[1.75rem] bg-black/25 p-6 text-right transition-colors hover:bg-[color-mix(in_srgb,var(--nk-ink)_62%,var(--nk-primary))]"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[#f6f3ee]/50">
              <span aria-hidden="true" className="text-[#b6c5a4]/60">
                {pad(nextIndex + 1)}
              </span>
              <span className="inline-flex items-center gap-2">
                Next note
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight transition-colors group-hover:text-[#b6c5a4]">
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
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-[#b6c5a4]">
                Explore other stacks
              </p>
              <h2 className="mt-3 font-heading text-3xl font-normal leading-tight md:text-4xl">
                Jump into a different technology.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-[#f6f3ee]/55">
              {pad(siblingTips.length)} {category.name} notes on this shelf, and six more stacks beside it.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {crossStackTips.map(({ category: stack, tip: stackTip }) => (
              <Link
                key={stack.slug}
                href={`/pro-tips/${stack.slug}/${stackTip.slug}`}
                className="group relative flex min-h-44 flex-col overflow-hidden rounded-[1.75rem] bg-black/25 p-5 transition-colors hover:bg-[color-mix(in_srgb,var(--nk-ink)_62%,var(--nk-primary))]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-[var(--nk-primary)] opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
                />
                <div className="relative flex items-center justify-between gap-4">
                  <TechLogo slug={stack.slug} className="h-8 w-8 rounded-xl text-[10px]" />
                  <span className="font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[#b6c5a4]">
                    {stack.name}
                  </span>
                </div>
                <h3 className="relative mt-5 font-heading text-2xl leading-tight transition-colors group-hover:text-[#b6c5a4]">
                  {stackTip.title}
                </h3>
                <p className="relative mt-2 line-clamp-2 text-sm leading-6 text-[#f6f3ee]/55">
                  {stackTip.summary}
                </p>
                <span className="relative mt-auto inline-flex items-center gap-2 pt-4 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[#f6f3ee]/55 transition-colors group-hover:text-[#b6c5a4]">
                  Open the note
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
