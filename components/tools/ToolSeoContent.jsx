import RelatedToolsDock from "@/components/tools/RelatedToolsDock";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { LIVE_TOOLS } from "@/data/tools";
import { getToolTestimonials } from "@/data/toolTestimonials";
import { SITE_NAME, SITE_URL } from "@/lib/site";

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
    trust: ["5GB free transfer", "No login needed", "1-7 day expiry", "3-download limit"],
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
};

function getToolUrl(slug) {
  if (!slug) return `${SITE_URL}/tools`;
  if (slug === "image-converter") return `${SITE_URL}/tools/image-converter/png-to-jpg`;
  return `${SITE_URL}/tools/${slug}`;
}

export default function ToolSeoContent({
  slug,
  title,
  intro,
  sections = [],
  faqs = [],
}) {
  if (!title || (!intro && !sections.length && !faqs.length)) return null;
  const toolUrl = getToolUrl(slug);
  const currentTool = LIVE_TOOLS.find((tool) => tool.slug === slug);
  const workflow = WORKFLOW_DETAILS[slug] || {
    useCases: ["Fast browser workflow", "Repeat production tasks", "Client work", "Daily utility"],
    trust: ["Free to use", "Focused interface", "Related tool handoff"],
    next: ["Use related tools", "Save useful results", "Return from recent tools"],
  };
  const testimonials = getToolTestimonials({ title, testimonialKey: slug }).slice(0, 4);

  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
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
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${toolUrl}#product`,
    name: title,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    category: "Browser-based developer tool",
    description: intro || `${title} by ${SITE_NAME}`,
    url: toolUrl,
    image: `${SITE_URL}/og-main.png`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: toolUrl,
    },
  };
  const softwareApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${toolUrl}#software-application`,
    name: title,
    applicationCategory: "WebApplication",
    operatingSystem: "Web",
    url: toolUrl,
    description: intro || `${title} by ${SITE_NAME}`,
    image: `${SITE_URL}/og-main.png`,
    author: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      price: "0",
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
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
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
        name: title,
        item: toolUrl,
      },
    ],
  };

  return (
    <section className="mx-auto mt-10 max-w-7xl px-4 pb-16 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <div className="overflow-hidden rounded-[1.75rem]  ">
        {intro && currentTool && (
          <article className="mb-10 max-w-4xl rounded-[1.5rem] bg-white/80 p-6 ring-1 ring-slate-200/80 md:p-8">
            <p className="text-[10px] font-black uppercase tracking-[0.26em] text-primary">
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
            <p className="inline-flex rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.34em] text-primary">
              Guide
            </p>
            <h2 className="mt-5 max-w-xl text-3xl font-medium leading-tight text-slate-950 md:text-5xl">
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
                <h3 className="text-lg font-semibold text-slate-950">{section.heading}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{section.body}</p>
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
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                {currentTool?.category || "Workflow"}
              </p>
              <h3 className="mt-3 text-xl text-slate-950">{heading}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {items.map((item) => (
                  <span key={item} className="rounded-full bg-[#f4f5ef] px-3 py-1.5 text-xs font-semibold text-slate-600">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        {testimonials.length > 0 && (
          <div className="mt-12">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary">
                  User notes
                </p>
                <h3 className="mt-3 font-heading text-3xl text-slate-950 md:text-4xl">
                  What people use it for.
                </h3>
              </div>
              {/* <p className="max-w-md text-sm leading-6 text-slate-500">
                Short practical feedback from common design, development, and content workflows.
              </p> */}
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {testimonials.map((item) => (
                <article key={`${item.name}-${item.role}`} className="rounded-[1.25rem] bg-white/82 p-5 ring-1 ring-slate-200/80">
                  <p className="text-base font-semibold leading-7 text-slate-950">
                    &quot;{item.quote}&quot;
                  </p>
                  <div className="mt-6 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-black text-white">
                      {item.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-black text-slate-950">{item.name}</span>
                      <span className="mt-0.5 block text-xs font-semibold text-slate-500">{item.role}</span>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        <ToolFaqAccordion faqs={faqs} />
      </div>
    </section>
  );
}
