import Link from "next/link";
import { ArrowUpRight, CheckCircle2, MessageSquareQuote, ShieldCheck } from "lucide-react";
import { SITE_EMAIL, SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";
import { getApprovedTestimonials } from "@/lib/testimonials";
import TestimonialsExperience from "./TestimonialsExperience";

const PAGE_URL = `${SITE_URL}/testimonials`;

export const metadata = {
  title: "Testimonials and Community Feedback",
  description: `Read how feedback is reviewed and published by ${SITE_NAME}, or share your experience using the browser tools.`,
  alternates: { canonical: `${SITE_URL}/testimonials` },
  openGraph: {
    title: `Testimonials and Community Feedback | ${SITE_NAME}`,
    description: "Honest, permission-based feedback from people using PixHolm tools.",
    url: "/testimonials",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} testimonials` }],
  },
};

const principles = [
  { title: "Shared with permission", body: "Names, roles, and comments are published only after the person who sent them approves their use." },
  { title: "Kept in context", body: "We lightly trim for clarity, never change the meaning, and identify the tool the feedback is about." },
  { title: "No invented ratings", body: "We do not manufacture quotes, anonymous praise, star scores, or aggregate ratings to fill the page." },
];

export default async function TestimonialsPage() {
  const testimonials = await getApprovedTestimonials();
  const reviewsId = `${PAGE_URL}#reviews`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: "Testimonials and Community Feedback",
        description: `Permission-based community feedback about ${SITE_NAME} browser tools.`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
        ...(testimonials.length ? { mainEntity: { "@id": reviewsId } } : {}),
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Testimonials", item: PAGE_URL },
        ],
      },
      ...(testimonials.length ? [{
        "@type": "ItemList",
        "@id": reviewsId,
        name: "Approved PixHolm testimonials",
        numberOfItems: testimonials.length,
        itemListElement: testimonials.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Review",
            author: { "@type": "Person", name: item.name },
            reviewBody: item.quote,
            ...(Number.isFinite(Number(item.rating))
              ? {
                  reviewRating: {
                    "@type": "Rating",
                    ratingValue: Number(item.rating),
                    bestRating: 5,
                    worstRating: 1,
                  },
                }
              : {}),
            itemReviewed: { "@id": `${SITE_URL}/#developer-toolkit-service` },
          },
        })),
      }] : []),
    ],
  };

  return (
    <main className="min-h-screen bg-[#fbfaf7] pb-24 pt-24 text-slate-950 md:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />

      <section className="px-4 md:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.4rem] bg-[#1c2118] px-6 py-14 text-white sm:px-10 md:py-20 lg:px-14">
          <span aria-hidden="true" className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[var(--brand-primary)]/30 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-primary-soft)]"><MessageSquareQuote className="h-4 w-4" /> Community notes</p>
              <h1 className="mt-5 max-w-[14ch] font-heading text-[clamp(2.6rem,6vw,4.75rem)] font-normal leading-[0.96] tracking-[-0.035em]">Good tools earn honest words.</h1>
            </div>
            <p className="max-w-md text-base leading-8 text-white/65">This is where permission-based feedback from PixHolm users will live. We are collecting the first published notes now—and we would rather start truthfully than fill the page with invented praise.</p>
          </div>
        </div>
      </section>

      <TestimonialsExperience testimonials={testimonials} />

      <section className="px-4 pb-16 md:px-6 md:pb-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
            <div className="rounded-[2rem] bg-[color-mix(in_srgb,var(--brand-primary)_11%,#fbfaf7)] p-7 sm:p-9">
              <ShieldCheck className="h-7 w-7 text-primary" />
              <h2 className="mt-8 font-heading text-4xl font-normal leading-none">A clean feedback record.</h2>
              <p className="mt-5 text-base leading-8 text-slate-600">Testimonials should help someone decide whether a tool fits their work. That only happens when the source and context are real.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {principles.map((item, index) => (
                <article key={item.title} className="flex min-h-[260px] flex-col rounded-[2rem] bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.055)] ring-1 ring-black/[0.05]">
                  <span className="text-xs tabular-nums text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <h2 className="mt-8 font-heading text-2xl font-normal leading-tight">{item.title}</h2>
                  <p className="mt-4 text-sm leading-7 text-slate-500">{item.body}</p>
                  <CheckCircle2 className="mt-auto h-5 w-5 text-primary" />
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-[2.25rem] bg-[#eef2e9] px-7 py-10 sm:px-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:py-12">
          <div>
            <p className="text-sm font-semibold text-primary">Used a PixHolm tool?</p>
            <h2 className="mt-3 font-heading text-4xl font-normal leading-tight">Tell us what worked—or what did not.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">Mention the tool, the job you were trying to finish, and whether we may publish your note. Feedback can remain private.</p>
          </div>
          <a href={`mailto:${SITE_EMAIL}?subject=PixHolm%20feedback`} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1c2118] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary)]">Share feedback <ArrowUpRight className="h-4 w-4" /></a>
        </div>
      </section>

      <section className="px-4 pt-10 text-center md:px-6">
        <Link href="/tools" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline decoration-primary/30 underline-offset-4">Explore all tools <ArrowUpRight className="h-4 w-4" /></Link>
      </section>
    </main>
  );
}
