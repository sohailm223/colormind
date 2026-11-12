import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import CopyCode from "@/components/pro-tips/CopyCode";
import TipTerminal from "@/components/pro-tips/TipTerminal";
import { terminalLabel } from "@/lib/proTipsTerminal";
import TechLogo from "@/components/pro-tips/TechLogo";
import ProTipContents from "@/components/pro-tips/ProTipContents";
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

  const title = buildTipTitle(tip, category);
  const description = buildTipDescription(tip);
  const canonical = `${SITE_URL}/pro-tips/${category.slug}/${tip.slug}`;

  return {
    // Keep PixHolm only when the full title still fits a typical search result.
    title: { absolute: title },
    description,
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
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      images: [{ url: "/og-main.png", width: 1200, height: 630, alt: tip.title }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] },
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
  const previousIndex = currentIndex - 1;
  const nextIndex = currentIndex + 1;
  const previousTip = previousIndex >= 0 ? siblingTips[previousIndex] : null;
  const nextTip = nextIndex < siblingTips.length ? siblingTips[nextIndex] : null;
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
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Pro Tips", item: `${SITE_URL}/pro-tips` },
          { "@type": "ListItem", position: 3, name: category.name, item: `${SITE_URL}/pro-tips/${category.slug}` },
          { "@type": "ListItem", position: 4, name: tip.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main
      className="bg-[#fbfaf7] pt-20 text-slate-950 md:pt-24"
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

      {/* ------------------------------------------------------- masthead */}
      <section id="overview" className="scroll-mt-28 overflow-hidden bg-[radial-gradient(circle_at_12%_20%,rgba(108,121,96,0.16),transparent_32%),linear-gradient(135deg,#eef1e7_0%,#fbfaf7_60%,#e5eadc_100%)] px-4 pb-10 pt-7 md:px-6 md:pb-12 md:pt-9">
        <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(34rem,1.22fr)] lg:items-center lg:gap-12">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href={`/pro-tips/${category.slug}`} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 transition hover:text-primary"><ArrowLeft className="h-3.5 w-3.5" />All {category.name} tips</Link>
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500"><Clock className="h-3.5 w-3.5 text-primary" />3–5 min</span>
            </div>

            <p className="mt-8 flex flex-wrap items-center gap-3 font-highlight text-[15px] uppercase tracking-[0.22em] text-primary">
              <TechLogo slug={category.slug} className="h-8 w-8 rounded-xl bg-white text-[15px] text-primary shadow-sm" />
              {category.name} · {tip.level}
            </p>

            <h1 className="mt-5 max-w-[18ch] font-heading text-[clamp(2.1rem,3.7vw,3.35rem)] leading-[1.02] tracking-[-0.03em]">{tip.title}</h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">{tip.summary}</p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-full bg-white px-3 py-2 text-primary shadow-sm">Production pattern</span><span className="rounded-full bg-white px-3 py-2 text-slate-600 shadow-sm">Copy-ready</span><span className="rounded-full bg-white px-3 py-2 text-slate-600 shadow-sm">Verification included</span></div>
          </div>

          <div id="code" className="scroll-mt-28 overflow-hidden rounded-[1.5rem] bg-[color-mix(in_srgb,#151a13_88%,var(--nk-primary))] p-2 shadow-[0_24px_65px_rgba(21,19,16,0.2)] md:p-3">
            <div className="flex items-center justify-between gap-3 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c8d7ba]"><span>Start with the code</span><span className="text-white/45">{String(tip.code || "").split("\n").length} lines</span></div>
            <TipTerminal tone="dark" code={tip.code} label={terminalLabel(tip.code, `${category.name} snippet`)} action={<CopyCode code={tip.code} variant="dark" />} className="rounded-[1.1rem]" />
          </div>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-8 border-b border-slate-200/80 py-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)_15rem] lg:items-start lg:gap-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">In this tip</p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-600">A practical guide to applying this {category.name} pattern confidently, understanding why it works, and verifying the result before release.</p>
          </div>
          <ul className="space-y-3 border-slate-200 lg:border-l lg:pl-8">
            {(tip.why || []).slice(0, 3).map((point) => <li key={point} className="flex gap-3 text-sm leading-6 text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{point}</span></li>)}
            {(tip.why || []).length === 0 ? <li className="flex gap-3 text-sm leading-6 text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Production-ready guidance with a copyable example.</li> : null}
          </ul>
          <div className="border-slate-200 lg:border-l lg:pl-6">
            <ProTipContents />
          </div>
        </div>
      </section>

      <section className="px-4 pt-7 md:px-6 md:pt-9">
        <div className="mx-auto w-full max-w-7xl">
          <div id="implementation" className="scroll-mt-32 mt-6 p-1 md:p-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">How to use it</p>
            <h2 className="mt-3 font-heading text-3xl">From snippet to working result.</h2>
            <ol className="mt-7 grid gap-6 md:grid-cols-3 md:gap-8">
              {[
                ["Add", "Copy the snippet into the relevant file and keep the surrounding project structure intact."],
                ["Adapt", "Replace example values with the names, paths, and constraints used by your project."],
                ["Verify", "Run the page, test the expected behavior, and check the browser console before shipping."],
              ].map(([title, copy], index) => <li key={title} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 md:pr-5"><span className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span><div><h3 className="font-heading text-xl">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p></div>{index < 2 ? <ArrowRight className="absolute -right-2 top-2 hidden h-5 w-5 text-primary/60 md:block" /> : null}</li>)}
            </ol>
            <div className="mt-5 flex gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /><p className="text-sm leading-6"><strong>Common mistake:</strong> copying the code without adapting project-specific paths, runtime boundaries, or browser support.</p></div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------- reasons and notes */}
      <section className="content-auto px-4 py-10 md:px-6 md:py-12">
        <div className="mx-auto grid w-full max-w-7xl gap-10 border-y border-slate-200/80 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-14">
          <div id="reasons" className="scroll-mt-40 px-1 md:p-4">
            <p className="font-highlight text-[15px] uppercase tracking-[0.22em] text-[var(--nk-primary-ink)]">
              Why this matters
            </p>
            <h2 className="mt-4 font-heading text-3xl leading-tight md:text-4xl">
              The production reason.
            </h2>
            <ol className="mt-7 space-y-3">
              {(tip.why || []).map((point) => (
                <li key={point} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 py-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-[var(--nk-primary-ink)]"><CheckCircle2 className="h-4 w-4" /></span>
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
              </div>

              <h2 className="mt-5 font-heading text-3xl leading-tight text-[#f6f3ee] md:text-4xl">
                How it holds up outside a demo.
              </h2>

              {/* every note is written "Platform: what to do", so it prints as
                  a numbered shelf of platform keys and their advice */}
              <div className="mt-7 space-y-2">
                {(tip.platformTips || []).map((note, index) => {
                  const parts = note.match(/^([^:]{2,32}):\s*(.+)$/);
                  return (
                    <details key={note} className="group rounded-xl bg-white/[0.07] p-1" open={index === 0}>
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-3 font-highlight text-[11px] uppercase tracking-[0.16em] text-[#b6c5a4]">
                        <span>{parts ? parts[1] : "Platform note"}</span><span className="text-lg transition group-open:rotate-45">+</span>
                      </summary>
                      <p className="px-3 pb-3 text-sm leading-7 text-[#f6f3ee]/75">{parts ? parts[2] : note}</p>
                    </details>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="verify" className="content-auto scroll-mt-32 px-4 pb-10 md:px-6">
        <div className="mx-auto w-full max-w-7xl py-6 md:py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Verification checklist</p>
          <div className="mt-5 grid md:grid-cols-2 md:gap-x-10">
            {[
              "The expected result appears without console errors.",
              "Keyboard and touch interactions still work at narrow widths.",
              "The implementation handles empty, loading, and failure states.",
              "Performance and accessibility checks show no new regression.",
            ].map((item) => <div key={item} className="flex gap-3 border-b border-slate-200 py-4"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><p className="text-sm leading-6 text-slate-700">{item}</p></div>)}
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-600"><strong className="text-slate-900">Undo safely:</strong> keep the change isolated in one commit or file so you can revert it without removing unrelated work.</p>
        </div>
      </section>

      {/* ------------------------------------------------ previous / next */}
      <section className="px-4 pb-6 md:px-6">
        <nav
          className="mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-2"
          aria-label="Next and previous pro tips"
        >
          {previousTip ? <Link
            href={`/pro-tips/${category.slug}/${previousTip.slug}`}
            className="group flex min-h-[8.5rem] flex-col justify-between rounded-[1.5rem] p-6 transition-colors hover:bg-primary/5"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
              <span className="inline-flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous note
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight transition-colors group-hover:text-primary">
              {previousTip.title}
            </p>
          </Link> : <div />}

          {nextTip ? <Link
            href={`/pro-tips/${category.slug}/${nextTip.slug}`}
            className="group flex min-h-[8.5rem] flex-col justify-between rounded-[1.5rem] p-6 text-right transition-colors hover:bg-primary/5"
          >
            <span className="flex items-center justify-between gap-4 font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
              <span className="inline-flex items-center gap-2">
                Next note
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </span>
            <p className="mt-6 font-heading text-2xl leading-tight transition-colors group-hover:text-primary">
              {nextTip.title}
            </p>
          </Link> : <Link href={`/pro-tips/${category.slug}`} className="group flex min-h-[8.5rem] flex-col justify-between rounded-[1.5rem] bg-primary/5 p-6 text-right"><span className="font-highlight text-[11px] uppercase tracking-[0.2em] text-slate-500">End of this track</span><p className="mt-6 font-heading text-2xl leading-tight">Back to all {category.name} tips</p></Link>}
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
              <h2 className="mt-3 font-heading text-3xl leading-tight md:text-4xl">
                Jump into a different technology.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600">
              Continue with a related technology or return to the {category.name} collection.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {crossStackTips.map(({ category: stack, tip: stackTip }) => (
              <Link
                key={stack.slug}
                href={`/pro-tips/${stack.slug}/${stackTip.slug}`}
                className="group relative flex min-h-52 flex-col overflow-hidden rounded-[1.5rem] p-6 transition-colors hover:bg-primary/5"
              >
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
