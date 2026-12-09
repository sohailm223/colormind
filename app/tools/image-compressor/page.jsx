import Link from "next/link";
import ImageCompressor from "@/components/ImageCompressor";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { TOOL_SEO } from "@/data/toolSeo";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const seo = TOOL_SEO["image-compressor"];
const faqs = seo.faqs;
const canonicalUrl = `${SITE_URL}/tools/image-compressor`;
const relatedTools = [
  ["/tools/image-optimizer", "Image Optimizer"],
  ["/tools/image-resizer", "Image Resizer"],
  ["/tools/image-converter", "Image Converter"],
];

export default function ImageCompressorPage() {
  const softwareApplicationSchema = {
    "@type": "SoftwareApplication",
    "@id": `${canonicalUrl}#software-application`,
    name: "Image Compressor in KB",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires a modern browser with JavaScript enabled",
    isAccessibleForFree: true,
    url: canonicalUrl,
    description: seo.intro,
    image: `${SITE_URL}${getToolOgImage("image-compressor", "PixHolm Image Compressor").url}`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: canonicalUrl,
    },
    featureList: [
      ...seo.sections.map((section) => section.heading),
      ...faqs.slice(0, 3).map((faq) => faq.question),
    ],
  };

  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
      { "@type": "ListItem", position: 3, name: "Image Compressor in KB", item: canonicalUrl },
    ],
  };

  const faqSchema = {
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const pageSchema = {
    "@context": "https://schema.org",
    "@graph": [softwareApplicationSchema, breadcrumbSchema, faqSchema],
  };

  return (
    <main className="bg-[#f3f0e8] text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(pageSchema) }}
      />

      <div className="image-compressor-page-intro">
        <div className="mx-auto max-w-[1180px] px-4 pt-10 md:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
            <Link href="/tools" className="hover:text-slate-950">Tools</Link>
            <span className="px-2">/</span>
            Image Compressor in KB
          </nav>
          <p className="mt-8 font-highlight text-xs uppercase tracking-[0.22em] text-primary">
            Target-size compression
          </p>
          <h1 className="mt-3 font-heading text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.96] tracking-[-0.04em]">
            Image Compressor in KB
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">{seo.intro}</p>
        </div>
      </div>

      <div className="image-compressor-workspace mt-8">
        <ImageCompressor />
      </div>

      <section className="image-compressor-page-intro mx-auto max-w-[1180px] px-4 py-20 md:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          {seo.sections.map((section) => (
            <article key={section.heading} className="rounded-2xl border border-slate-200/80 bg-white/55 p-6">
              <h2 className="font-heading text-2xl">{section.heading}</h2>
              <p className="mt-4 leading-7 text-slate-600">{section.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl">How to compress an image to a target KB size</h2>
            <ol className="mt-6 space-y-4 leading-7 text-slate-600">
              <li>1. Add one or more JPG, PNG, or WebP images.</li>
              <li>2. Choose 50KB, 100KB, 200KB, 500KB, or enter a custom target.</li>
              <li>3. Keep the original format or choose JPG, PNG, or WebP output.</li>
              <li>4. Compress, check the measured result, and download the image.</li>
            </ol>
          </div>

          <div>
            <h2 className="font-heading text-3xl">Related image tools</h2>
            <p className="mt-4 leading-7 text-slate-600">
              Use Image Resizer for exact pixel dimensions, Image Optimizer for general web compression,
              or Image Converter when you primarily need a different file format.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {relatedTools.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <ToolFaqAccordion faqs={faqs} layout="article" title="Image compressor FAQs" />
      </section>
    </main>
  );
}
