import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Layers3 } from "lucide-react";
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
    <main className="relative overflow-hidden bg-[#fbfaf7] text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(proTipSchema) }}
      />
      <section className="relative px-4 pb-20 pt-32 md:px-6 md:pt-40">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] opacity-70">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(rgba(108,121,96,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(108,121,96,0.08) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />
        </div>
        <div className="relative mx-auto max-w-6xl">
          <Link
            href={`/pro-tips/${category.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white px-4 py-2 text-xs font-bold text-primary transition hover:-translate-y-0.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {category.name}
          </Link>

          <p className="mt-10 text-[10px] font-black uppercase tracking-[0.28em] text-primary">
            {category.name} / {tip.level}
          </p>
          <h1 className="mt-5 max-w-4xl font-heading text-5xl font-medium leading-[0.92] md:text-7xl">
            {tip.title}
          </h1>
          <p className="mt-7 max-w-3xl text-base leading-8 text-slate-600 md:text-lg">
            {tip.summary}
          </p>

          <article className="mt-12 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <section className="rounded-[2rem] bg-white p-6 md:p-8">
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-primary">
                Why this matters
              </p>
              <h2 className="mt-4 font-heading text-4xl leading-none text-slate-950">
                The production reason.
              </h2>
              <div className="mt-7 space-y-5">
                {(tip.why || []).map((point) => (
                  <div key={point} className="flex gap-4">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-primary" />
                    <p className="text-sm leading-7 text-slate-600">{point}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="overflow-hidden rounded-[2rem] bg-[#f6f3ee]">
              <div className="flex items-center justify-between px-5 py-4">
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                  Copy-ready example
                </span>
                <CopyCode code={tip.code} />
              </div>
              <pre className="overflow-x-auto border-t border-slate-200/80 p-5 text-xs leading-6 text-primary">
                <code>{tip.code}</code>
              </pre>
            </section>
          </article>

          <section className="mt-10 rounded-[2rem] bg-primary px-6 py-8 text-white md:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
              <div>
                <Layers3 className="h-7 w-7 text-white/70" />
                <h2 className="mt-5 font-heading text-4xl leading-none">
                  Platform notes.
                </h2>
                <p className="mt-4 text-sm leading-7 text-white/75">
                  How this applies outside a perfect demo, including frameworks, CMS platforms,
                  stores, and builder workflows.
                </p>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {(tip.platformTips || []).map((note) => (
                  <div key={note} className="rounded-2xl bg-white/10 p-4">
                    <p className="text-sm leading-6 text-white/85">{note}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <nav className="mt-10 grid gap-4 md:grid-cols-2" aria-label="Next and previous pro tips">
            <Link
              href={`/pro-tips/${category.slug}/${previousTip.slug}`}
              className="group rounded-[1.5rem] bg-white p-5 transition hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous tip
              </span>
              <p className="mt-3 font-heading text-2xl leading-tight text-slate-950 group-hover:text-primary">
                {previousTip.title}
              </p>
            </Link>
            <Link
              href={`/pro-tips/${category.slug}/${nextTip.slug}`}
              className="group rounded-[1.5rem] bg-white p-5 text-right transition hover:-translate-y-0.5"
            >
              <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                Next tip
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <p className="mt-3 font-heading text-2xl leading-tight text-slate-950 group-hover:text-primary">
                {nextTip.title}
              </p>
            </Link>
          </nav>

          <section className="mt-14 rounded-[2rem] bg-white p-6 md:p-8">
            <div className="grid gap-6 lg:grid-cols-[0.42fr_0.58fr] lg:items-end">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-primary">
                  Explore other stacks
                </p>
                <h2 className="mt-4 font-heading text-4xl leading-none text-slate-950 md:text-5xl">
                  Jump into a different technology.
                </h2>
              </div>
              <p className="text-sm leading-7 text-slate-600">
                Move from this {category.name} note into related HTML, CSS, Next.js,
                JavaScript, React, WordPress, and performance lessons.
              </p>
            </div>

            <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {crossStackTips.map(({ category: stack, tip: stackTip }) => (
                <Link
                  key={stack.slug}
                  href={`/pro-tips/${stack.slug}/${stackTip.slug}`}
                  className="group min-h-40 rounded-[1.5rem] bg-[#f6f3ee] p-5 transition hover:-translate-y-1 hover:bg-primary hover:text-white"
                >
                  <div className="flex items-center justify-between gap-4">
                    <TechLogo slug={stack.slug} className="group-hover:bg-white/15 group-hover:text-white" />
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-primary group-hover:text-white/70">
                      {stack.name}
                    </span>
                  </div>
                  <h3 className="mt-7 font-heading text-2xl leading-tight">
                    {stackTip.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600 group-hover:text-white/75">
                    {stackTip.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
