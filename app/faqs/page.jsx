import Link from "next/link";
import { ArrowRight, HelpCircle, MessageCircle } from "lucide-react";
import { homeFaqs } from "@/data/homeFaqs";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

const extraFaqs = [
  {
    question: "Which image formats can I optimize or convert?",
    answer:
      "The image tools support common web formats, including PNG, JPG, JPEG, WebP, and AVIF where the selected workflow supports it. Each tool page lists its exact inputs and outputs.",
  },
  {
    question: "How long do FileDrops links stay active?",
    answer:
      "You can choose a one, five, or seven day expiry. A drop also stops after its download allowance is reached, and receive keys are temporary and single-use.",
  },
  {
    question: "Where are saved palettes and passwords stored?",
    answer:
      "Saved palettes and password-vault items are tied to your signed-in account. Password values are encrypted before storage and revealed only through the authenticated vault flow.",
  },
  {
    question: "Can I use the tools for commercial work?",
    answer:
      "Yes. You can use generated and processed output in personal or commercial projects. You remain responsible for having permission to use the files and content you provide.",
  },
  {
    question: "What should I do if a tool fails?",
    answer:
      "Try again with a smaller file or a current browser. If the problem continues, send the tool name, file type, and visible error through the contact page so it can be reproduced.",
  },
];

const allFaqs = [...homeFaqs, ...extraFaqs];

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about PixHolm's free browser tools, privacy, accounts, image formats, FileDrops, saved work, and commercial use.",
  alternates: { canonical: `${SITE_URL}/faqs` },
  openGraph: {
    title: "Frequently Asked Questions | PixHolm.com",
    description: "Clear answers about PixHolm tools, privacy, accounts, files, and saved work.",
    url: "/faqs",
  },
};

export default function FaqsPage() {
  const canonicalUrl = `${SITE_URL}/faqs`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        url: canonicalUrl,
        name: "Frequently Asked Questions",
        description:
          "Answers about PixHolm's browser tools, privacy, accounts, FileDrops, saved work, and commercial use.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#developer-toolkit-service` },
        breadcrumb: { "@id": breadcrumbId },
        inLanguage: "en-US",
        mainEntity: allFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "FAQs", item: canonicalUrl },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#fbfaf7] pb-20 pt-28 text-slate-950 md:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />

      <section className="px-4 md:px-6">
        <div className="mx-auto max-w-6xl">
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-normal text-primary">
            <HelpCircle className="h-4 w-4" /> Help centre
          </p>
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)] lg:items-end">
            <h1 className="max-w-[16ch] font-heading text-[clamp(2.5rem,6vw,4.75rem)] font-normal leading-[0.98] tracking-[-0.035em]">
              Questions, answered clearly.
            </h1>
            <p className="max-w-xl text-base leading-8 text-slate-600">
              Practical details about using the tools, keeping files private, saving work, and knowing what happens after an upload.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14 bg-[color-mix(in_srgb,var(--brand-primary)_9%,#fbfaf7)] px-4 py-12 md:px-6 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-sm font-semibold uppercase tracking-normal text-primary">12 common questions</p>
            <h2 className="mt-4 font-heading text-3xl font-normal leading-tight">Start here.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Each answer is short enough to scan and specific enough to act on.
            </p>
          </aside>

          <div className="overflow-hidden rounded-[2rem] bg-white px-5 shadow-[0_24px_80px_rgba(15,23,42,0.07)] sm:px-8">
            {allFaqs.map((faq, index) => (
              <details key={faq.question} className="group border-b border-slate-200 last:border-b-0">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-6 [&::-webkit-details-marker]:hidden">
                  <span className="text-sm tabular-nums text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex-1 font-heading text-xl leading-snug sm:text-2xl">{faq.question}</span>
                  <span className="relative h-4 w-4 shrink-0 before:absolute before:left-0 before:top-1/2 before:h-px before:w-4 before:bg-primary after:absolute after:left-1/2 after:top-0 after:h-4 after:w-px after:bg-primary after:transition-transform group-open:after:rotate-90" />
                </summary>
                <p className="max-w-3xl pb-7 pl-10 pr-6 text-base leading-8 text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pt-14 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-[2rem] bg-slate-950 p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-normal text-primary-soft">
              <MessageCircle className="h-4 w-4" /> Still curious?
            </p>
            <h2 className="mt-3 font-heading text-3xl font-normal">Ask a person.</h2>
          </div>
          <Link href="/contact" className="inline-flex items-center gap-2 self-start rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-primary-soft sm:self-auto">
            Contact us <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
