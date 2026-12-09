import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

import {
  Masthead,
  NumberedRows,
  PAGE_VARS,
  PillLinks,
  Readout,
} from "@/components/pages/DocShell";
import { SITE_EMAIL, SITE_NAME, SITE_SOCIAL_LINKS, SITE_URL, serializeJsonLd } from "@/lib/site";

export const metadata = {
  title: { absolute: `Contact ${SITE_NAME} — Support and Partnerships` },
  description: "Contact PixHolm for support with free image, colour, file-sharing and developer tools, partnership enquiries, product feedback, or guide corrections.",
  keywords: [
    "contact PixHolm.com",
    "PixHolm support",
    "developer tools support",
    "image tools feedback",
    "PixHolm partnerships",
  ],
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: `Contact ${SITE_NAME}`,
    description: "Contact PixHolm for tool support, feedback, partnerships, accessibility questions and corrections to our practical guides.",
    url: "/contact",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} contact page` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Contact ${SITE_NAME}`,
    description: "Get in touch about PixHolm browser tools, account support, product feedback, partnerships and practical web guides.",
    images: ["/opengraph-image"],
  },
};

const ROUTES = [
  {
    title: "Something broke.",
    text: "Tell us the tool, the page URL, your browser and what you expected to happen. If a file was involved, the format and rough size are usually enough to reproduce it — please do not send the file itself.",
  },
  {
    title: "Something is missing.",
    text: "Tool requests are welcome, and specific beats general: the job you were trying to finish, the format or platform involved, and what you used instead. Requests that fit the browser-first model get built first.",
  },
  {
    title: "A guide needs a correction.",
    text: "Code and configuration drift. If a snippet in an article or pro tip no longer works on a current release, send the article URL and the version you tested — corrections go into the piece, credited if you want the credit.",
  },
];

export default function ContactPage() {
  const pageUrl = `${SITE_URL}/contact`;
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Contact ${SITE_NAME}`,
        description: metadata.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        about: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Contact", item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32" style={PAGE_VARS}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactJsonLd) }}
      />

      <Readout backHref="/" backLabel="Home" label="Contact" />

      <Masthead
        eyebrow="Contact"
        title="Tell us what broke, or what is missing."
        lead="One inbox, read by the people who build the tools. Expect a reply within two working days — sooner if it is a bug that blocks a release."
      />

      {/* ------------------------------------------------------------ the inbox */}
      <section className="px-4 pt-14 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[linear-gradient(135deg,#eef1e7_0%,#f8f7f2_68%,#e3e8da_100%)] p-5 shadow-[0_18px_55px_rgba(21,19,16,0.07)] ring-1 ring-black/[0.04] md:p-7">
            <span aria-hidden="true" className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-primary/15 blur-3xl" />
            <div className="relative grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary text-white shadow-[0_10px_25px_rgba(108,121,96,0.22)]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-highlight text-[15px] uppercase tracking-[0.2em] text-primary">Direct email</p>
                  <h2 className="mt-2 font-heading text-2xl leading-tight md:text-3xl">Straight to the people building PixHolm.</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">No ticket queue or chatbot. Include the tool, page URL, browser, and what you expected; a human will reply within two working days.</p>
                </div>
              </div>
              <a href={`mailto:${SITE_EMAIL}`} className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-primary">
                {SITE_EMAIL}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- routes */}
      <section className="px-4 pt-16 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="font-highlight text-[15px] uppercase tracking-[0.24em] text-slate-500">
            What to write about
          </h2>
          <NumberedRows className="mt-8" items={ROUTES} />
        </div>
      </section>

      {/* -------------------------------------------------------------- socials */}
      <section className="px-4 pb-20 pt-16 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <h2 className="font-highlight text-[15px] uppercase tracking-[0.24em] text-slate-500">
                Elsewhere
              </h2>
              <ul className="mt-6 flex flex-wrap gap-2">
                {SITE_SOCIAL_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      rel="me noopener noreferrer"
                      target="_blank"
                      className="inline-flex rounded-full bg-[color-mix(in_srgb,var(--nk-primary)_10%,#fbfaf7)] px-4 py-2.5 font-highlight text-[15px] uppercase tracking-[0.14em] text-[var(--nk-primary-ink)] transition-colors hover:bg-[color-mix(in_srgb,var(--nk-primary)_20%,#fbfaf7)]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-md text-sm leading-7 text-slate-600">
                For bug reports, email is faster than social — the message does not get truncated
                and it stays searchable when we fix it.
              </p>
            </div>

            <div>
              <h2 className="font-highlight text-[15px] uppercase tracking-[0.24em] text-slate-500">
                Before you write
              </h2>
              <p className="mt-6 max-w-md text-sm leading-7 text-slate-600">
                Two answers we get asked for constantly: how a tool handles your files is documented
                on the{" "}
                <Link
                  href="/privacy"
                  className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
                >
                  privacy page
                </Link>
                , and commercial use is covered by the{" "}
                <Link
                  href="/terms"
                  className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
                >
                  terms
                </Link>
                .
              </p>
              <div className="mt-7">
                <PillLinks
                  links={[
                    { label: "All tools", href: "/tools" },
                    { label: "Pro tips", href: "/pro-tips" },
                    { label: "Blog", href: "/blog" },
                    { label: "About", href: "/about" },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
