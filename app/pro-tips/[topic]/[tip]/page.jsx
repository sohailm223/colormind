import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import CopyCode from "@/components/pro-tips/CopyCode";
import { terminalLabel } from "@/lib/proTipsTerminal";
import ProTipContents from "@/components/pro-tips/ProTipContents";
import { DEFAULT_MISTAKE } from "@/lib/proTips/defaults";
import { getAllProTips, getProTip, getProTipCategories, getProTipCategory, getProTipsForCategory } from "@/lib/proTips/service";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Fallback used only when a tip doesn't define tip.mistake = { wrong, right }.

/* ============================ static params + SEO (unchanged) ============================ */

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

/* ============================ design helpers ============================ */

/*
  Light "editor" theme. Tokens live in one place so the whole page can be re-tuned
  from here (or moved into globals.css as CSS variables).
*/
const THEME = {
  "--d-bg": "#f6f4ee",
  "--d-panel": "#ffffff",
  "--d-editor": "#fdfcf8",
  "--d-line": "#dfe2d1",
  "--d-ink": "#1d2016",
  "--d-text": "#2a2d20",
  "--d-muted": "#5d6350",
  "--d-accent": "#4d6330",
  "--d-accent-soft": "#eef3dc",
  "--d-accent-line": "#6b8a3a",
};

const mono = "font-mono"; // map font-mono to JetBrains Mono in tailwind.config / next/font
const label = `${mono} text-xs tracking-[0.06em] text-[var(--d-accent)]`;
const rule = "border-t border-[var(--d-line)]"; // open layout: hairlines instead of boxes

/* tiny syntax highlighter: comments, strings, keywords, function calls */
const TOKEN = /(\/\/.*$)|("[^"]*"|'[^']*'|`[^`]*`)|\b(async|await|function|const|let|var|return|if|else|throw|new|import|from|export|default|class|extends|for|of|in|try|catch|true|false|null|undefined)\b|\b([A-Za-z_$][\w$]*)(?=\()/g;

function highlight(line) {
  const out = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const [text, comment, string, keyword] = m;
    const cls = comment ? "text-[#6b7258]" : string ? "text-[#9a5b12]" : keyword ? "text-[var(--d-accent)]" : "text-[#1f7a68]";
    out.push(<span key={m.index} className={cls}>{text}</span>);
    last = m.index + text.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

function EditorCard({ tip, category }) {
  const lines = String(tip.code || "").split("\n");
  // optional per-tip annotations: tip.codeNotes = [{ line: 3, text: "cache for 900s (15 min)" }]
  const notes = new Map((tip.codeNotes || []).map((n) => [n.line, n.text]));

  return (
    <div id="code" className="scroll-mt-28 overflow-hidden rounded-2xl border border-[var(--d-line)] bg-[var(--d-editor)] ">
      <div className="flex items-center gap-3 border-b border-[var(--d-line)] bg-[#eef0e2] pl-0 pr-2 text-xs">
        <span className={`${mono} border-r border-[var(--d-line)] bg-[var(--d-editor)] px-4 py-3 text-[var(--d-ink)]`}>
          {terminalLabel(tip.code, `${category.name} snippet`)}
        </span>
        <span className={`${mono} hidden text-[var(--d-muted)] sm:inline`}>{lines.length} lines</span>
        <div className="ml-auto"><CopyCode code={tip.code} variant="light" /></div>
      </div>

      <pre className={`${mono} overflow-x-auto py-3.5 text-sm leading-8`} tabIndex={0}>
        <code className="block min-w-max">
          {lines.map((line, i) => {
            const n = i + 1;
            const note = notes.get(n);
            return (
              <span
                key={n}
                className={`flex px-5 hover:bg-[#f4f5ea] ${note ? "bg-[var(--d-accent-soft)] shadow-[inset_2px_0_0_var(--d-accent-line)]" : ""}`}
              >
                <span className="w-9 shrink-0 select-none text-[#8b917a]">{n}</span>
                <span className="whitespace-pre text-[var(--d-text)]">{highlight(line) || " "}</span>
                {note ? <span className="ml-5 font-sans text-xs text-[var(--d-accent)]">← {note}</span> : null}
              </span>
            );
          })}
        </code>
      </pre>

      {tip.codeExplain ? (
        <p className="border-t border-[var(--d-line)] bg-[#f3f4e8] px-5 py-3.5 text-sm leading-6 text-[#4a4e3e]">
          <span className={label}>// {tip.codeExplain.label || "note"}</span> {tip.codeExplain.text}
        </p>
      ) : null}
    </div>
  );
}

function Window({ title, children, className = "" }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-[var(--d-line)] bg-[var(--d-editor)] ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-[var(--d-line)] bg-[#eef0e2] px-4 py-2">
        {[0, 1, 2].map((i) => <span key={i} aria-hidden="true" className="h-2 w-2 rounded-full bg-[#cfd4bb]" />)}
        <span className={`${mono} ml-2 text-xs text-[var(--d-muted)]`}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function SectionHead({ eyebrow, title }) {
  return (
    <>
      <p className={label}>// {eyebrow}</p>
      <h2 className="mt-2.5 font-heading text-[2.1rem] leading-[1.1] tracking-[-0.02em] text-[var(--d-ink)]">{title}</h2>
    </>
  );
}

/* ============================ page ============================ */

export default async function ProTipDetailPage({ params }) {
  const { topic, tip: tipSlug } = await params;
  const category = await getProTipCategory(topic);
  const tip = await getProTip(topic, tipSlug);

  if (!tip || category.slug !== topic) {
    notFound();
  }

  const siblingTips = await getProTipsForCategory(category.slug);
  const currentIndex = siblingTips.findIndex((item) => item.slug === tipSlug);
  const previousTip = currentIndex - 1 >= 0 ? siblingTips[currentIndex - 1] : null;
  const nextTip = currentIndex + 1 < siblingTips.length ? siblingTips[currentIndex + 1] : null;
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
        mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
        url: pageUrl,
        articleSection: category.name,
        proficiencyLevel: tip.level,
        inLanguage: "en-US",
        author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME },
        publisher: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
        },
        about: { "@type": "Thing", name: category.name },
        teaches: tip.summary,
        hasPart: { "@id": howToId },
      },
      {
        "@type": "HowTo",
        "@id": howToId,
        name: tip.title,
        description: tip.summary,
        mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
        step: howToSteps,
        tool: [{ "@type": "HowToTool", name: category.name }],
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

  // everything below comes from the tip itself; defaults only fill gaps
  const mistake = tip.mistake?.wrong ? tip.mistake : DEFAULT_MISTAKE;
  const tags = (tip.tags?.length ? tip.tags : tip.seo?.tags || []).slice(0, 3);
  const wordCount = [tip.summary, ...(tip.why || []), ...(tip.platformTips || []), tip.code]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <main className="bg-[var(--d-bg)] pt-20 font-sans text-[var(--d-text)] md:pt-24" style={THEME}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(proTipSchema) }} />

      {/* ------------------------------------------------------- hero */}
      <section id="overview" className="scroll-mt-28 bg-gradient-to-b from-[#eceee0] to-[var(--d-bg)] px-4 pb-14 pt-8 md:px-6 md:pb-16">
        <div className="mx-auto w-full max-w-[72rem]">
          <nav aria-label="Breadcrumb" className={`${mono} mb-8 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[var(--d-muted)]`}>
            <span>
              <Link href="/pro-tips" className="hover:text-[var(--d-ink)]">tips</Link> /{" "}
              <Link href={`/pro-tips/${category.slug}`} className="hover:text-[var(--d-ink)]">{category.slug}</Link> /{" "}
              <span className="text-[var(--d-ink)]">{tip.slug}</span>
            </span>
            <span className="inline-flex items-center gap-2"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{readMinutes} min read</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
            <div className="min-w-0">
              <p className={label}>$ learn {category.slug} --level {String(tip.level || "").toLowerCase()}</p>
              <h1 className="mt-4 max-w-[16ch] font-heading text-[clamp(2.4rem,4.4vw,3.6rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-[var(--d-ink)]">
                {tip.title}
              </h1>
              <p className="mt-5 max-w-md text-lg leading-8 text-[#4a4e3e]">{tip.summary}</p>
              {tags.length > 0 ? (
                <p className={`${mono} mt-6 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#3d4a28]`}>
                  {tags.map((tag) => <span key={tag}>#{String(tag).toLowerCase().replace(/\s+/g, "-")}</span>)}
                </p>
              ) : null}
            </div>

            <EditorCard tip={tip} category={category} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- body */}
      <section className="px-4 pb-16 md:px-6">
        <div className="mx-auto grid w-full max-w-[72rem] gap-12 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden self-start lg:sticky lg:top-28 lg:block">
            <p className={`${label} mb-3`}>ON THIS PAGE</p>
            <ProTipContents />
          </aside>

          <div className="flex min-w-0 flex-col gap-16">
            {/* why */}
            <div id="reasons" className="scroll-mt-32">
              <SectionHead eyebrow="why this matters" title="The production reason." />
              <ol className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-3">
                {(tip.why || []).slice(0, 3).map((point, i) => (
                  <li key={point} className={`${rule} pt-4`}>
                    <span className={`${mono} text-[var(--d-accent)]`}>{String(i + 1).padStart(2, "0")}</span>
                    <p className="mt-2 text-[15px] leading-7">{point}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* optional: tip.flow = [{ when, does, cost }] explains behaviour request by request */}
            {Array.isArray(tip.flow) && tip.flow.length > 0 ? (
              <div id="how-it-works" className="scroll-mt-32">
                <SectionHead eyebrow="how it works" title="What happens to each request." />
                <div className={`${mono} mt-6 overflow-x-auto rounded-xl border border-[var(--d-line)] bg-[var(--d-editor)] text-[13px]`}>
                  <div className="grid min-w-[34rem] grid-cols-[8rem_1fr_10rem]">
                    {["REQUEST", "WHAT HAPPENS", "COST"].map((h) => (
                      <div key={h} className="border-b border-[var(--d-line)] px-4 py-3 text-xs text-[var(--d-accent)]">{h}</div>
                    ))}
                    {tip.flow.map((row) => (
                      <div key={row.when} className="contents">
                        <div className="border-b border-[var(--d-line)] px-4 py-3 last:border-0">{row.when}</div>
                        <div className="border-b border-[var(--d-line)] px-4 py-3 text-[var(--d-muted)]">{row.does}</div>
                        <div className="border-b border-[var(--d-line)] px-4 py-3 text-[var(--d-accent)]">{row.cost}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {/* common mistake: a diff */}
            <div id="implementation" className="scroll-mt-32">
              <SectionHead eyebrow="common mistake" title="What to avoid when you copy it." />
              <Window title="common-mistake.diff" className="mt-6">
                <div className={`${mono} text-[13px] leading-7`}>
                  <p className="flex gap-3 bg-[#fbe9e4] px-5 py-2 text-[#8a2f1d]">
                    <span aria-hidden="true">-</span>
                    <span><span className="sr-only">Common mistake: </span>{mistake.wrong}</span>
                  </p>
                  <p className="flex gap-3 bg-[#e9f3d8] px-5 py-2 text-[#2f5a1d]">
                    <span aria-hidden="true">+</span>
                    <span><span className="sr-only">Instead: </span>{mistake.right}</span>
                  </p>
                </div>
              </Window>
            </div>

            {/* platform notes: a file tree you can open */}
            <div id="notes" className="scroll-mt-32">
              <SectionHead eyebrow="platform notes" title="How it holds up outside a demo." />
              <Window title="platform-notes.md" className="mt-6">
                <div className="divide-y divide-[var(--d-line)]">
                  {(tip.platformTips || []).map((note, index) => {
                    const parts = note.match(/^([^:]{2,32}):\s*(.+)$/);
                    return (
                      <details key={note} className="group" open={index === 0}>
                        <summary className={`${mono} flex min-h-11 cursor-pointer list-none items-center gap-3 px-5 text-[13px] text-[var(--d-accent)]`}>
                          <span className="transition group-open:rotate-90" aria-hidden="true">▸</span>
                          {parts ? parts[1].toLowerCase() : "platform-note"}
                        </summary>
                        <p className="px-5 pb-4 pl-11 text-sm leading-7">{parts ? parts[2] : note}</p>
                      </details>
                    );
                  })}
                </div>
              </Window>
            </div>

            {/* prev / next */}
            <nav className="grid gap-x-10 gap-y-6 md:grid-cols-2" aria-label="Next and previous pro tips">
              {previousTip ? (
                <Link href={`/pro-tips/${category.slug}/${previousTip.slug}`} className={`${rule} group pt-4 transition-colors hover:border-[var(--d-accent-line)]`}>
                  <span className={`${label} inline-flex items-center gap-2`}><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />PREVIOUS NOTE</span>
                  <p className="mt-2 font-heading text-xl leading-tight text-[var(--d-ink)]">{previousTip.title}</p>
                </Link>
              ) : <div />}
              {nextTip ? (
                <Link href={`/pro-tips/${category.slug}/${nextTip.slug}`} className={`${rule} group pt-4 text-right transition-colors hover:border-[var(--d-accent-line)]`}>
                  <span className={`${label} inline-flex items-center gap-2`}>NEXT NOTE<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                  <p className="mt-2 font-heading text-xl leading-tight text-[var(--d-ink)]">{nextTip.title}</p>
                </Link>
              ) : (
                <Link href={`/pro-tips/${category.slug}`} className={`${rule} pt-4 text-right transition-colors hover:border-[var(--d-accent-line)]`}>
                  <span className={label}>END OF THIS TRACK</span>
                  <p className="mt-2 font-heading text-xl leading-tight text-[var(--d-ink)]">Back to all {category.name} tips</p>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- other stacks */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-[72rem]">
          <SectionHead eyebrow="keep learning" title="Jump into a different technology." />
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {crossStackTips.map(({ category: stack, tip: stackTip }) => (
              <Link
                key={stack.slug}
                href={`/pro-tips/${stack.slug}/${stackTip.slug}`}
                className="group flex flex-col rounded-xl border border-[var(--d-line)] bg-white p-5 transition-colors hover:border-[var(--d-accent-line)] hover:bg-[var(--d-accent-soft)]"
              >
                <span className={`${label} uppercase`}>{stack.name}</span>
                <h3 className="mt-2 max-w-[22ch] font-heading text-xl leading-tight text-[var(--d-ink)]">{stackTip.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--d-muted)]">{stackTip.summary}</p>
                <span className={`${label} mt-auto inline-flex items-center gap-2 pt-5`}>
                  open the note
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}