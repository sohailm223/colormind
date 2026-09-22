import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Code2, Layers3 } from "lucide-react";
import CopyCode from "@/components/pro-tips/CopyCode";
import TechLogo from "@/components/pro-tips/TechLogo";
import { getAllProTips, getProTip, getProTipCategories, getProTipCategory, getProTipsForCategory } from "@/lib/proTips/service";
import { SITE_NAME, SITE_URL } from "@/lib/site";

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
  const previousTip = siblingTips[(currentIndex - 1 + siblingTips.length) % siblingTips.length];
  const nextTip = siblingTips[(currentIndex + 1) % siblingTips.length];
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

      {/* ---------------------------------------------------------- hero */}
      <section className="px-4 pb-10 pt-28 md:px-6 md:pt-36">
        <div className="mx-auto w-full max-w-6xl">
          <Link
            href={`/pro-tips/${category.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-primary transition hover:border-primary/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {category.name}
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-primary">
                {category.name}
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                {tip.level}
              </p>
              <h1 className="mt-4 font-heading text-4xl leading-[0.98] md:text-6xl">
                {tip.title}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
                {tip.summary}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                {[
                  [Layers3, `${(tip.why || []).length} reasons`],
                  [Code2, "Copy-ready code"],
                  [CheckCircle2, `${(tip.platformTips || []).length} platform notes`],
                ].map(([Icon, label]) => (
                  <span
                    key={label}
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-[11px] font-black text-slate-600"
                  >
                    <Icon className="h-3.5 w-3.5 text-primary" />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* The code is the artefact: it leads, the reasoning follows. */}
            <section className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3">
                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                  Copy-ready example
                </span>
                <CopyCode code={tip.code} />
              </div>
              <pre className="max-h-[420px] overflow-auto bg-[#fbfaf7] p-5 text-xs leading-6 text-slate-700 thin-scroll">
                <code>{tip.code}</code>
              </pre>
            </section>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- reasons */}
      <section className="px-4 py-10 md:px-6">
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 md:p-8">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">
              Why this matters
            </p>
            <h2 className="mt-4 font-heading text-3xl leading-tight md:text-4xl">
              The production reason.
            </h2>
            <div className="mt-6 space-y-4">
              {(tip.why || []).map((point, index) => (
                <div key={point} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-[11px] font-black text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm leading-7 text-slate-600">{point}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">
                Platform notes
              </p>
              <Layers3 className="h-4 w-4 text-slate-400" />
            </div>
            <h2 className="mt-4 font-heading text-3xl leading-tight md:text-4xl">
              How it holds up outside a demo.
            </h2>
            <div className="mt-6 space-y-3">
              {(tip.platformTips || []).map((note) => (
                <div
                  key={note}
                  className="rounded-2xl border border-slate-200 bg-[#fbfaf7] px-4 py-3"
                >
                  <p className="text-sm leading-6 text-slate-600">{note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- previous / next */}
      <section className="px-4 py-10 md:px-6">
        <nav
          className="mx-auto grid w-full max-w-6xl gap-4 md:grid-cols-2"
          aria-label="Next and previous pro tips"
        >
          <Link
            href={`/pro-tips/${category.slug}/${previousTip.slug}`}
            className="group rounded-[1.5rem] border border-slate-200 bg-white p-5 transition hover:border-primary/40"
          >
            <span className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous tip
            </span>
            <p className="mt-3 font-heading text-2xl leading-tight text-slate-950 group-hover:text-primary">
              {previousTip.title}
            </p>
          </Link>
          <Link
            href={`/pro-tips/${category.slug}/${nextTip.slug}`}
            className="group rounded-[1.5rem] border border-slate-200 bg-white p-5 text-right transition hover:border-primary/40"
          >
            <span className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
              Next tip
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <p className="mt-3 font-heading text-2xl leading-tight text-slate-950 group-hover:text-primary">
              {nextTip.title}
            </p>
          </Link>
        </nav>
      </section>

      {/* ------------------------------------------------------ other stacks */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-6xl rounded-[1.5rem] border border-slate-200 bg-white p-6 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">
                Explore other stacks
              </p>
              <h2 className="mt-3 font-heading text-3xl leading-tight md:text-4xl">
                Jump into a different technology.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600">
              Move from this {category.name} note into related HTML, CSS, Next.js, JavaScript,
              React, WordPress, and performance lessons.
            </p>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {crossStackTips.map(({ category: stack, tip: stackTip }) => (
              <Link
                key={stack.slug}
                href={`/pro-tips/${stack.slug}/${stackTip.slug}`}
                className="group flex min-h-40 flex-col rounded-2xl border border-slate-200 bg-[#fbfaf7] p-5 transition hover:border-primary/40 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-4">
                  <TechLogo slug={stack.slug} />
                  <span className="text-[11px] font-black uppercase tracking-[0.16em] text-primary">
                    {stack.name}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-2xl leading-tight group-hover:text-primary">
                  {stackTip.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                  {stackTip.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
