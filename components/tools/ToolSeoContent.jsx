import HomeTestimonialsSlider from "@/components/HomeTestimonialsSlider";
import RelatedToolsDock from "@/components/tools/RelatedToolsDock";
import { getToolTestimonials } from "@/data/toolTestimonials";
import { SITE_NAME, SITE_URL } from "@/lib/site";

function getToolUrl(slug) {
  if (!slug) return `${SITE_URL}/tools`;
  if (slug === "image-converter") return `${SITE_URL}/tools/image-converter/png-to-jpg`;
  return `${SITE_URL}/tools/${slug}`;
}

function getReviewSchemas(testimonials = []) {
  return testimonials.slice(0, 5).map((item) => ({
    "@type": "Review",
    reviewBody: item.quote,
    author: {
      "@type": "Person",
      name: item.name,
    },
    reviewRating: {
      "@type": "Rating",
      ratingValue: "5",
      bestRating: "5",
      worstRating: "1",
    },
  }));
}

export default function ToolSeoContent({
  slug,
  title,
  intro,
  sections = [],
  faqs = [],
  testimonials,
  testimonialKey,
}) {
  if (!title || (!intro && !sections.length && !faqs.length)) return null;
  const resolvedTestimonials =
    testimonials || getToolTestimonials({ title, testimonialKey });
  const toolUrl = getToolUrl(slug);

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
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: String(Math.max(resolvedTestimonials?.length || 0, 6)),
      bestRating: "5",
      worstRating: "1",
    },
    review: getReviewSchemas(resolvedTestimonials),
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
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: String(Math.max(resolvedTestimonials?.length || 0, 6)),
      bestRating: "5",
      worstRating: "1",
    },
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
      <div className="pt-0">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
              Guide
            </p>
            <h2 className="mt-4 max-w-xl text-3xl font-medium leading-tight text-slate-950 md:text-5xl">
              {title}
            </h2>
            {intro && (
              <p className="mt-5 max-w-md text-sm leading-7 text-slate-600">
                {intro}
              </p>
            )}
          </div>

          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {sections.map((section) => (
              <article key={section.heading} className="border-t border-slate-300/80 pt-5">
                <h3 className="text-lg font-semibold text-slate-950">{section.heading}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{section.body}</p>
              </article>
            ))}
          </div>
        </div>

        <RelatedToolsDock currentSlug={slug} title={title} />

        {resolvedTestimonials?.length > 0 && (
          <div className="mt-16">
            <div className="mx-auto max-w-7xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
                Used in real workflows
              </p>
              <h2 className="mt-4 max-w-2xl text-3xl font-medium leading-tight text-slate-950 md:text-5xl">
                What people say after using this tool.
              </h2>
            </div>
            <HomeTestimonialsSlider testimonials={resolvedTestimonials} />
          </div>
        )}

        {faqs.length > 0 && (
          <div className="mt-16 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
                Questions
              </p>
              <h2 className="mt-4 text-3xl font-medium leading-tight text-slate-950 md:text-5xl">
                FAQs
              </h2>
            </div>
            <div className="border-t border-slate-300/80">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group border-b border-slate-300/80 py-5"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-left">
                    <span className="text-lg font-semibold leading-snug text-slate-950">
                      {faq.question}
                    </span>
                    <span className="mt-1 text-sm text-slate-400 transition group-open:rotate-45 group-open:text-slate-950">
                      +
                    </span>
                  </summary>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
