import RelatedToolsDock from "@/components/tools/RelatedToolsDock";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

const APP_CATEGORIES = {
  Image: "MultimediaApplication",
  Color: "DesignApplication",
  Design: "DesignApplication",
  Developer: "DeveloperApplication",
  Security: "UtilitiesApplication",
};

const WORKFLOW_DETAILS = {
  "image-optimizer": {
    useCases: ["Core Web Vitals", "WordPress uploads", "Product photos", "Landing pages"],
    trust: ["Batch compression", "Preview before download", "Format-aware output"],
    next: ["Resize images first", "Convert heavy PNGs", "Download selected results"],
  },
  "image-resizer": {
    useCases: ["Social posts", "Website banners", "Product grids", "Ad creatives"],
    trust: ["Add files without replacing", "Rename output files", "Send resized images to optimizer"],
    next: ["Optimize resized assets", "Convert final format", "Download as ZIP"],
  },
  "image-downloader": {
    useCases: ["Asset audits", "CMS migrations", "Reference collection", "Client site reviews"],
    trust: ["Public URLs only", "Preview before saving", "Selective downloads"],
    next: ["Optimize downloaded images", "Resize selected images", "Convert web formats"],
  },
  "image-converter": {
    useCases: ["PNG to JPG", "WebP exports", "CMS cleanup", "Batch format changes"],
    trust: ["Batch processing", "Quality control", "Transparent format warnings"],
    next: ["Resize before export", "Optimize converted images", "Download one or all"],
  },
  "password-generator": {
    useCases: ["Admin accounts", "Client handoffs", "API keys", "Wi-Fi passwords"],
    trust: ["Generated in browser", "Optional local saving", "Project and username labels"],
    next: ["Save for later", "Copy instantly", "Use a unique password per account"],
  },
  filedrops: {
    useCases: ["Client handoffs", "Large ZIP sharing", "Support files", "Temporary previews"],
    trust: ["5 GB per file", "Resumable uploads", "1-7 day expiry", "3-download limit"],
    next: ["Copy private link", "Monitor downloads", "Delete old drops"],
  },
  "code-diff-checker": {
    useCases: ["Code reviews", "Patch inspection", "Before/after snippets", "Local comparisons"],
    trust: ["Runs locally", "Side-by-side view", "Recent browser history"],
    next: ["Copy changed lines", "Jump between changes", "Review related developer tips"],
  },
  colorlens: {
    useCases: ["Brand colours", "Image colour naming", "Accessibility checks", "Palette decisions"],
    trust: ["Recognised colour names", "Similarity scores", "Source labels"],
    next: ["Save palette", "Check contrast", "Explore similar shades"],
  },
  "palette-studio": {
    useCases: ["Brand palettes", "UI themes", "Landing pages", "Design systems"],
    trust: ["URL share state", "WCAG checks", "CSS/Tailwind/SCSS export"],
    next: ["Lock favourite swatches", "Copy CSS variables", "Share palette URL"],
  },
  "color-palette": {
    useCases: ["Website moodboards", "Interior palettes", "Social campaigns", "Brand exploration"],
    trust: ["Curated categories", "One-click copy", "Saved browser collection"],
    next: ["Copy CSS", "Save favourite palettes", "Open Palette Studio"],
  },
  "gradient-generator": {
    useCases: ["Hero backgrounds", "Cards and panels", "Buttons and overlays", "Creative mockups"],
    trust: ["Linear, radial, conic, and repeating layers", "Transparent stops", "Animation stays optional"],
    next: ["Copy CSS", "Export for your stack", "Try a different preset"],
  },
};

function getToolUrl(slug, currentTool) {
  if (currentTool?.href) return `${SITE_URL}${currentTool.href}`;
  if (!slug) return `${SITE_URL}/tools`;
  return `${SITE_URL}/tools/${slug}`;
}

export default function ToolSeoContent({
  slug,
  title,
  intro,
  sections = [],
  faqs = [],
  canonicalPath,
  includeStructuredData = true,
}) {
  if (!title || (!intro && !sections.length && !faqs.length)) return null;
  const currentTool = LIVE_TOOLS.find((tool) => tool.slug === slug);
  const toolUrl = canonicalPath
    ? new URL(canonicalPath, SITE_URL).toString()
    : getToolUrl(slug, currentTool);
  const displayName = canonicalPath ? title : currentTool?.name || title;
  const workflow = WORKFLOW_DETAILS[slug] || {
    useCases: ["Fast browser workflow", "Repeat production tasks", "Client work", "Daily utility"],
    trust: ["Free to use", "Focused interface", "Related tool handoff"],
    next: ["Use related tools", "Save useful results", "Return from recent tools"],
  };

  const faqSchema =
    faqs.length > 0
      ? {
          "@type": "FAQPage",
          "@id": `${toolUrl}#faq`,
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;
  const softwareApplicationSchema = {
    "@type": "SoftwareApplication",
    "@id": `${toolUrl}#software-application`,
    name: displayName,
    applicationCategory: APP_CATEGORIES[currentTool?.category] || "UtilitiesApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires a modern browser with JavaScript enabled",
    isAccessibleForFree: true,
    url: toolUrl,
    description: intro || `${displayName} by ${SITE_NAME}`,
    image: `${SITE_URL}/og-main.png`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": toolUrl,
    },
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: toolUrl,
    },
    featureList: [
      ...sections.map((section) => section.heading),
      ...faqs.slice(0, 3).map((faq) => faq.question),
    ],
  };
  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    "@id": `${toolUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Tools",
        item: `${SITE_URL}/tools`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: displayName,
        item: toolUrl,
      },
    ],
  };
  const structuredDataGraph = {
    "@context": "https://schema.org",
    "@graph": [
      softwareApplicationSchema,
      breadcrumbSchema,
      ...(faqSchema ? [faqSchema] : []),
    ],
  };

  return (
    <section className="content-auto mx-auto mt-10 max-w-7xl px-4 pb-16 md:px-6">
      {includeStructuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredDataGraph) }}
        />
      ) : null}
      <div className="overflow-hidden rounded-[1.75rem]  ">
        {intro && currentTool && (
          <article className="mb-10 max-w-4xl rounded-[1.5rem] bg-white/80 p-6 ring-1 ring-slate-200/80 md:p-8">
            <p className="text-[15px] font-semibold uppercase tracking-[0.26em] text-primary">
              Quick answer
            </p>
            <h2 className="mt-3 text-2xl text-slate-950 md:text-3xl">
              What is {currentTool.name}?
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
              {intro}
            </p>
          </article>
        )}
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <p className="inline-flex rounded-full border border-primary/20 bg-white px-3 py-1.5 text-[15px] font-semibold uppercase tracking-[0.34em] text-primary">
              Guide
            </p>
            <h2 className="mt-5 max-w-xl text-3xl leading-tight text-slate-950 md:text-5xl">
              {title}
            </h2>
            {intro && (
              <p className="mt-5 max-w-md text-base leading-8 text-slate-600">
                {intro}
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {sections.map((section) => (
              <article
                key={section.heading}
                className="rounded-2xl   p-5 "
              >
                {/* <span className="mb-5 block h-px w-14 bg-primary/35" /> */}
                <h3 className="text-lg text-slate-950">{section.heading}</h3>
                <p className="mt-3 text-[15px] leading-6 text-slate-600">{section.body}</p>
              </article>
            ))}
          </div>
        </div>

        <RelatedToolsDock currentSlug={slug} title={title} />

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {[
            ["Best use cases", workflow.useCases],
            ["Trust signals", workflow.trust],
            ["Next useful steps", workflow.next],
          ].map(([heading, items]) => (
            <article key={heading} className="rounded-[1.35rem] bg-white/80 p-5 ring-1 ring-slate-200/80">
              <p className="text-[15px] font-semibold uppercase tracking-[0.22em] text-primary">
                {currentTool?.category || "Workflow"}
              </p>
              <h3 className="mt-3 text-xl text-slate-950">{heading}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {items.map((item) => (
                  <span key={item} className="rounded-full bg-[#f4f5ef] px-3 py-1.5 text-[15px] font-semibold text-slate-600">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <ToolFaqAccordion faqs={faqs} />
      </div>
    </section>
  );
}
