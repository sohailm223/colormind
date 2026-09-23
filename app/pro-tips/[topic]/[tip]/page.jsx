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
    <main className="bg-[#fbfaf7] text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(proTipSchema) }}
      />

      {/* ------------------------------------------------- readout strip */}
      <div className="border-b border-slate-200">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 md:px-6">
          <Link
            href={`/pro-tips/${category.slug}`}
            className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {category.name}
          </Link>
          <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500">
            {tip.level}
            <span aria-hidden="true" className="px-2 text-slate-300">
              /
            </span>
            note {pad(position)} of {pad(siblingTips.length)}
          </p>
        </div>
      </div>

      {/* ------------------------------------------------------- masthead */}
      <section className="px-4 pt-10 md:px-6 md:pt-14">
        <div className="relative mx-auto w-full max-w-6xl">
          {/* the note's number, set as a plate behind the headline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 right-0 hidden select-none font-heading text-[clamp(7rem,15vw,11.5rem)] leading-none tracking-[-0.04em] text-primary/10 md:block"
          >
            {pad(position)}
          </span>

          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] lg:items-end lg:gap-16">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-3 font-highlight text-[10.5px] uppercase tracking-[0.24em] text-primary">
                <TechLogo slug={category.slug} className="h-7 w-7 rounded-lg text-[10px]" />
                {category.name}
                <span aria-hidden="true" className="h-px w-8 bg-primary/40" />
                {tip.level}
              </p>

              <h1 className="mt-6 max-w-[26ch] font-heading text-[clamp(2.4rem,5.2vw,4.4rem)] font-normal leading-[0.98] tracking-[-0.03em]">
                {tip.title}
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">{tip.summary}</p>
            </div>

            {/* spec strip — each cell jumps to the section it counts */}
            <dl className="grid grid-cols-3 border-t border-slate-200 lg:border-t-0">
              {[
                ["Code", "Copy-ready", "#code"],
                ["Reasons", pad((tip.why || []).length), "#reasons"],
                ["Notes", pad((tip.platformTips || []).length), "#notes"],
              ].map(([label, value, href], index) => (
                <div key={label} className={index === 0 ? "py-4 pr-4" : "border-l border-slate-200 px-4 py-4"}>
                  <dt className="font-highlight text-[10px] uppercase tracking-[0.18em] text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-2">
                    <a
                      href={href}
                      className="font-heading text-lg leading-none text-slate-950 transition-colors hover:text-primary sm:text-2xl"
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
      <section id="code" className="scroll-mt-28 px-4 pt-10 md:px-6 md:pt-12">
        <div className="mx-auto w-full max-w-6xl">
          <TipTerminal
            code={tip.code}
            label={terminalLabel(tip.code, `${category.name} snippet`)}
            action={<CopyCode code={tip.code} variant="dark" />}
          />
          <p className="mt-3 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-400">
            Copy-ready · {String(tip.code || "").split("\n").length} lines · printed as a terminal
          </p>
        </div>
      </section>

      {/* ------------------------------------------- reasons and notes */}
      <section className="px-4 py-10 md:px-6">
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div id="reasons" className="scroll-mt-28 rounded-[1.5rem] border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-primary">
                Why this matters
              </p>
              <span className="font-highlight text-[10.5px] tracking-[0.18em] text-slate-400">
                {pad((tip.why || []).length)} points
              </span>
            </div>
            <h2 className="mt-4 font-heading text-3xl font-normal leading-tight md:text-4xl">
              The production reason.
            </h2>
            <ol className="mt-7 border-t border-slate-200">
              {(tip.why || []).map((point, index) => (
                <li
                  key={point}
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 border-b border-slate-200 py-5"
                >
                  <span className="font-highlight text-[11px] tracking-[0.18em] text-primary">
                    {pad(index + 1)}
                  </span>
                  <p className="text-sm leading-7 text-slate-600">{point}</p>
                </li>
              ))}
            </ol>
          </div>

          <div id="notes" className="scroll-mt-28 rounded-[1.5rem] border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-primary">
                Platform notes
              </p>
              <SquareTerminal className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-heading text-3xl font-normal leading-tight md:text-4xl">
              How it holds up outside a demo.
            </h2>
            {/* every note is written "Platform: what to do", so it prints as a key/value table */}
            <ul className="mt-7 border-t border-slate-200">
              {(tip.platformTips || []).map((note) => {
                const parts = note.match(/^([^:]{2,32}):\s*(.+)$/);
                return (
                  <li
                    key={note}
                    className="grid gap-1 border-b border-slate-200 py-4 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-5"
                  >
                    <span className="font-highlight text-[10.5px] uppercase leading-5 tracking-[0.14em] text-slate-900">
                      {parts ? parts[1] : "Note"}
                    </span>
                    <p className="text-sm leading-6 text-slate-600">{parts ? parts[2] : note}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ previous / next */}
      <section className="px-4 py-10 md:px-6">
        <nav
          className="mx-auto grid w-full max-w-6xl gap-4 md:grid-cols-2"
          aria-label="Next and previous pro tips"
        >
          <Link
            href={`/pro-tips/${category.slug}/${previousTip.slug}`}
            className="group flex min-h-[9.5rem] flex-col justify-between rounded-[1.5rem] border border-slate-200 bg-white p-6 transition hover:border-primary/40"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500">
              <span className="inline-flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous note
              </span>
              <span aria-hidden="true" className="text-slate-300">
                {pad(previousIndex + 1)}
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight text-slate-950 transition-colors group-hover:text-primary">
              {previousTip.title}
            </p>
          </Link>

          <Link
            href={`/pro-tips/${category.slug}/${nextTip.slug}`}
            className="group flex min-h-[9.5rem] flex-col justify-between rounded-[1.5rem] border border-slate-200 bg-white p-6 text-right transition hover:border-primary/40"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500">
              <span aria-hidden="true" className="text-slate-300">
                {pad(nextIndex + 1)}
              </span>
              <span className="inline-flex items-center gap-2">
                Next note
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight text-slate-950 transition-colors group-hover:text-primary">
              {nextTip.title}
            </p>
          </Link>
        </nav>
      </section>

      {/* ---------------------------------------------------- other stacks */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="min-w-0">
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-primary">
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

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {crossStackTips.map(({ category: stack, tip: stackTip }) => (
              <Link
                key={stack.slug}
                href={`/pro-tips/${stack.slug}/${stackTip.slug}`}
                className="group flex min-h-40 flex-col rounded-[1.5rem] border border-slate-200 bg-white p-5 transition hover:border-primary/40"
              >
                <div className="flex items-center justify-between gap-4">
                  <TechLogo slug={stack.slug} className="h-8 w-8 rounded-xl text-[10px]" />
                  <span className="font-highlight text-[10.5px] uppercase tracking-[0.18em] text-primary">
                    {stack.name}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-2xl leading-tight transition-colors group-hover:text-primary">
                  {stackTip.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{stackTip.summary}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-4 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-400 transition-colors group-hover:text-primary">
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
