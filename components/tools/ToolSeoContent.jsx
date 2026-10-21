import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import RelatedToolsDock from "@/components/tools/RelatedToolsDock";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/*
 * Related reading for each tool, rendered as ordinary links in the page body.
 * In-body links are what actually pass relevance between a tool, its sibling
 * tools, and the guides that support it — the dock below is a shortcut for
 * people, this block is the crawlable structure. Tools without an entry fall
 * back to their same-category siblings from the catalog.
 */
const RELATED_CONTENT = {
  "gradient-generator": [
    {
      kicker: "Guide",
      title: "Build a CSS gradient generator with code export",
      description: "The pro tip behind this studio: preview colour stops, keep contrast accessible, and export clean CSS.",
      href: "/pro-tips/css/css-gradient-generator-code-export",
    },
    {
      kicker: "Tool",
      title: "Palette Studio",
      description: "Generate the palette first, then pour it into a gradient here — lock, reroll, and check WCAG contrast.",
      href: "/tools/palette-studio",
    },
    {
      kicker: "Tool",
      title: "Color Palette Generator",
      description: "Curated palettes by mood and category when you need gradient colours that already agree with each other.",
      href: "/tools/color-palette",
    },
    {
      kicker: "Tool",
      title: "Contrast Checker",
      description: "Placing text over a gradient? Check the lightest stop against your ink before you ship it.",
      href: "/tools/colorlens/contrast-checker",
    },
    {
      kicker: "Guide",
      title: "CSS pro tips",
      description: "Gradient patterns, fluid spacing, motion, and layout techniques from the CSS desk.",
      href: "/pro-tips/css",
    },
  ],
  "palette-studio": [
    {
      kicker: "Tool",
      title: "CSS Gradient Generator",
      description: "Turn a finished palette into layered, animated CSS gradients with code export.",
      href: "/tools/gradient-generator",
    },
    {
      kicker: "Tool",
      title: "Color Palette Generator",
      description: "Browse curated palettes by category when a reroll is not finding the mood.",
      href: "/tools/color-palette",
    },
    {
      kicker: "Tool",
      title: "Contrast Checker",
      description: "Verify palette pairs against WCAG before they become a design system.",
      href: "/tools/colorlens/contrast-checker",
    },
    {
      kicker: "Guide",
      title: "CSS pro tips",
      description: "Put palette colours to work with maintainable styling patterns.",
      href: "/pro-tips/css",
    },
  ],
  "color-palette": [
    {
      kicker: "Tool",
      title: "Palette Studio",
      description: "Take a curated palette further: lock colours, reroll, and export design tokens.",
      href: "/tools/palette-studio",
    },
    {
      kicker: "Tool",
      title: "CSS Gradient Generator",
      description: "Blend palette colours into mesh, aurora, and animated gradients.",
      href: "/tools/gradient-generator",
    },
    {
      kicker: "Tool",
      title: "ColorLens",
      description: "Name any colour from a HEX value or an uploaded image.",
      href: "/tools/colorlens",
    },
  ],
  colorlens: [
    {
      kicker: "Tool",
      title: "Palette Studio",
      description: "Build a working palette around the colour you just named.",
      href: "/tools/palette-studio",
    },
    {
      kicker: "Tool",
      title: "CSS Gradient Generator",
      description: "Fade named colours into layered gradients with animation and code export.",
      href: "/tools/gradient-generator",
    },
    {
      kicker: "Index",
      title: "Colour names A–Z",
      description: "Every recognised colour name ColorLens knows, each on its own page.",
      href: "/tools/colorlens/colours",
    },
  ],
  "image-optimizer": [
    {
      kicker: "Guide",
      title: "Use next/image for image optimization",
      description: "Pair compressed files with responsive delivery in Next.js.",
      href: "/pro-tips/next-js/next-image-optimization",
    },
    {
      kicker: "Guide",
      title: "Performance pro tips",
      description: "LCP, bundles, and asset budgets — where optimized images pay off.",
      href: "/pro-tips/performance",
    },
    {
      kicker: "Tool",
      title: "Image Resizer",
      description: "Resize to the exact slot before compressing, not after.",
      href: "/tools/image-resizer",
    },
    {
      kicker: "Tool",
      title: "Image Converter",
      description: "Move heavy PNGs to WebP or AVIF for the biggest wins.",
      href: "/tools/image-converter/png-to-webp",
    },
    {
      kicker: "Tool",
      title: "PixVitals Website Image Audit",
      description: "Not sure which images need work? Scan the site first and fix by evidence.",
      href: "/tools/website-image-audit",
    },
  ],
  "image-resizer": [
    {
      kicker: "Tool",
      title: "Image Optimizer",
      description: "Compress resized images so the dimensions win is not lost to file weight.",
      href: "/tools/image-optimizer",
    },
    {
      kicker: "Tool",
      title: "Image Converter",
      description: "Convert formats while you standardise sizes across a set.",
      href: "/tools/image-converter/png-to-jpg",
    },
    {
      kicker: "Guide",
      title: "Performance pro tips",
      description: "Why right-sized images move Core Web Vitals more than most code changes.",
      href: "/pro-tips/performance",
    },
  ],
  "image-downloader": [
    {
      kicker: "Tool",
      title: "Image Optimizer",
      description: "Downloaded assets are rarely web-ready — compress them before reuse.",
      href: "/tools/image-optimizer",
    },
    {
      kicker: "Tool",
      title: "Image Resizer",
      description: "Bring found images down to the dimensions your layout needs.",
      href: "/tools/image-resizer",
    },
    {
      kicker: "Tool",
      title: "Image Converter",
      description: "Normalize a mixed bag of formats into one web-friendly set.",
      href: "/tools/image-converter/png-to-webp",
    },
    {
      kicker: "Tool",
      title: "PixVitals Website Image Audit",
      description: "Audit the page's images for weight, dimensions, and missing alt text before downloading them.",
      href: "/tools/website-image-audit",
    },
  ],
  "image-converter": [
    {
      kicker: "Tool",
      title: "Image Optimizer",
      description: "Convert first, then compress for the final file size.",
      href: "/tools/image-optimizer",
    },
    {
      kicker: "Tool",
      title: "Image Resizer",
      description: "Set dimensions in the same pass as the format change.",
      href: "/tools/image-resizer",
    },
    {
      kicker: "Guide",
      title: "Performance pro tips",
      description: "Modern formats plus a budget: how the savings compound.",
      href: "/pro-tips/performance",
    },
  ],
  "website-image-audit": [
    {
      kicker: "Tool",
      title: "Image Optimizer",
      description: "The scan found the heavy files — now compress them without losing visual quality.",
      href: "/tools/image-optimizer",
    },
    {
      kicker: "Tool",
      title: "Image Converter",
      description: "Move oversized PNG and JPEG files to WebP or AVIF, the formats the report recommends.",
      href: "/tools/image-converter/png-to-webp",
    },
    {
      kicker: "Tool",
      title: "Image Resizer",
      description: "Bring 4000px originals down to the dimensions the layout actually displays.",
      href: "/tools/image-resizer",
    },
    {
      kicker: "Guide",
      title: "Use next/image for image optimization",
      description: "Prevent the problems at the source with responsive, right-sized delivery in Next.js.",
      href: "/pro-tips/next-js/next-image-optimization",
    },
    {
      kicker: "Guide",
      title: "Performance pro tips",
      description: "LCP, asset budgets, and the Core Web Vitals payoffs of fixing image weight.",
      href: "/pro-tips/performance",
    },
  ],
  "password-generator": [
    {
      kicker: "Tool",
      title: "FileDrops",
      description: "Send credentials and files over expiring links instead of chat threads.",
      href: "/tools/filedrops",
    },
    {
      kicker: "Guide",
      title: "JavaScript pro tips",
      description: "The Web Crypto patterns behind in-browser generation.",
      href: "/pro-tips/javascript",
    },
  ],
  filedrops: [
    {
      kicker: "Tool",
      title: "Password Generator",
      description: "Generate the secret you are about to hand off, in the same session.",
      href: "/tools/password-generator",
    },
    {
      kicker: "Tool",
      title: "Image Downloader",
      description: "Gather assets from a page, then share them as one expiring drop.",
      href: "/tools/image-downloader",
    },
  ],
  "code-diff-checker": [
    {
      kicker: "Guide",
      title: "JavaScript pro tips",
      description: "Patterns for the code you are reviewing, from async work to modules.",
      href: "/pro-tips/javascript",
    },
    {
      kicker: "Guide",
      title: "React pro tips",
      description: "Component design and state patterns that survive review.",
      href: "/pro-tips/react",
    },
  ],
};

function relatedContentFor(slug, currentTool) {
  if (RELATED_CONTENT[slug]) return RELATED_CONTENT[slug];
  if (!currentTool) return [];
  return LIVE_TOOLS.filter(
    (tool) => tool.href && tool.category === currentTool.category && tool.slug !== slug,
  )
    .slice(0, 3)
    .map((tool) => ({
      kicker: "Tool",
      title: tool.name,
      description: tool.summary,
      href: tool.href,
    }));
}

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
    useCases: ["Hero backgrounds", "Mesh gradients", "Animated banners", "Photo overlays"],
    trust: ["48 layered presets", "CSS-accurate SVG export", "Reduced-motion safe keyframes"],
    next: ["Copy CSS or Tailwind", "Share gradient link", "Reopen from copy history"],
  },
  "website-image-audit": {
    useCases: ["Site audits", "Core Web Vitals fixes", "Image SEO checks", "Client reports"],
    trust: ["Measured responses, not guesses", "Partial scans labelled honestly", "Untested checks never scored"],
    next: ["Fix heavy files in the Optimizer", "Convert to WebP", "Rescan to verify the improvement"],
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
  const related = relatedContentFor(slug, currentTool);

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
        {/* Guide: full-width heading, then the sections as an editorial
            bento — a featured opening chapter, full-size headings, and
            oversized watermark numerals instead of a plain numbered list. */}
        <div className="mt-4">
          <p className="inline-flex rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.34em] text-primary">
            Guide
          </p>
          <h2 className="mt-5 w-full text-3xl leading-[1.12] text-slate-950 md:text-5xl md:leading-[1.08]">
            {title}
          </h2>
          {/* The intro is not repeated here when the Quick answer card above
              already carries it; without a catalog entry it belongs here. */}
          {intro && !currentTool && (
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600">
              {intro}
            </p>
          )}

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {sections.map((section, index) => {
              const featured = index === 0;
              const spansWide =
                featured || (index === sections.length - 1 && sections.length % 2 === 0);
              return (
                <article
                  key={section.heading}
                  className={`relative overflow-hidden rounded-[1.5rem] bg-white/75 p-6 ring-1 ring-slate-200/80 md:p-7 ${
                    spansWide ? "md:col-span-2" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-4 right-3 select-none font-heading text-[5.5rem] leading-none text-primary/[0.08]"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div
                    className={`relative ${
                      featured
                        ? "grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10"
                        : ""
                    }`}
                  >
                    <div>
                      <p className="font-highlight text-xs font-bold tracking-[0.18em] text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-2.5 w-full text-xl leading-snug text-slate-950 md:text-2xl">
                        {section.heading}
                      </h3>
                    </div>
                    <p className="text-[15px] leading-7 text-slate-600 md:text-base md:leading-8">
                      {section.body}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {related.length ? (
          <div className="mt-14">
            <p className="text-[10px] font-black uppercase tracking-[0.26em] text-primary">
              Keep reading
            </p>
            <h2 className="mt-3 text-2xl text-slate-950 md:text-3xl">
              Related guides &amp; tools
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.href + item.title}
                  href={item.href}
                  className="group flex flex-col rounded-[1.35rem] bg-white/80 p-5 ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)]"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                      {item.kicker}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </span>
                  <span className="mt-3 text-lg leading-snug text-slate-950">{item.title}</span>
                  <span className="mt-2 text-sm leading-6 text-slate-600">{item.description}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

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

        <ToolFaqAccordion faqs={faqs} />
      </div>
    </section>
  );
}
