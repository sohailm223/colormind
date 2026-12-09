import Link from "next/link";

import {
  DarkBox,
  Masthead,
  NumberedRows,
  PAGE_VARS,
  PillLinks,
  Readout,
} from "@/components/pages/DocShell";
import { proTipCategories, getProTipsForCategory } from "@/data/proTips";
import { NAMED_COLOURS } from "@/lib/colorLens";
import { SITE_BRAND_NOTE, SITE_DESCRIPTION, SITE_EMAIL, SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

export const metadata = {
  title: { absolute: `About ${SITE_NAME} — Browser Tools for Web Workflows` },
  description:
    "Learn about PixHolm.com, a practical toolkit for image workflows, developer utilities, web performance, and production-friendly pro tips.",
  keywords: [
    "about PixHolm.com",
    "browser based developer tools",
    "image workflow tools",
    "web performance guides",
    "developer productivity tools",
  ],
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: `About ${SITE_NAME}`,
    description:
      "Learn about PixHolm.com tools for image workflows, developer utilities, performance, and practical web guides.",
    url: "/about",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} about page` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `About ${SITE_NAME}`,
    description: "Browser-based image, security, and developer workflow tools from PixHolm.com.",
    images: ["/opengraph-image"],
  },
};

const TIP_COUNT = proTipCategories.reduce(
  (total, category) => total + getProTipsForCategory(category.slug).length,
  0,
);

const FACTS = [
  ["Browser tools", "Free", "Image, colour, design, security and developer utilities"],
  ["Pro tips", String(TIP_COUNT), `Across ${proTipCategories.length} disciplines`],
  ["Colour names", String(NAMED_COLOURS.length), "CSS, XKCD and curated colour collections"],
  ["Accounts", "Optional", "Core tools stay open without one"],
];

const SECTIONS = [
  {
    title: "What this is.",
    text: `${SITE_NAME} is an independent, browser-based toolkit for the work that sits between design and shipping: compressing and resizing image sets, converting formats, building CSS gradients, naming colours, checking contrast, generating passwords, passing large files to a client, and reviewing a diff. Every tool opens on a URL, runs without an install, and asks for an account only when a feature genuinely stores something for you.`,
  },
  {
    title: "How the tools are built.",
    text: "Colour work, CSS gradient building, resizing, the diff checker and the password generator run in your browser — nothing is uploaded for those. The optimizer and converter stream image uploads through a private temporary working directory for encoding, then remove those files after the response finishes. The image downloader fetches the public page you provide. FileDrops is the deliberate exception: sharing a file means storing it until the link expires.",
  },
  {
    title: "Who writes it.",
    text: `The guides and pro tips are written and tested by the same people who build the tools. Code samples are checked against current releases, and anything that depends on a paid tier or a plugin is called out rather than glossed over. When something here is wrong, the correction goes into the article — mail corrections straight to ${SITE_EMAIL}.`,
  },
];

export default function AboutPage() {
  const pageUrl = `${SITE_URL}/about`;
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `About ${SITE_NAME}`,
        description: SITE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        author: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "About", item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32" style={PAGE_VARS}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutJsonLd) }}
      />

      <Readout backHref="/" backLabel="Home" label="About" />

      <Masthead
        eyebrow="About"
        title="Practical tools for people who build the web."
        lead={`${SITE_NAME} is a small, independent collection of browser tools and practical field notes, built for repeat production work rather than a one-off export.`}
      />

      {/* ------------------------------------------------------------ numbers */}
      <section className="px-4 pt-16 md:px-6">
        <dl className="mx-auto grid w-full max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map(([label, value, note]) => (
            <div key={label}>
              <dt className="font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
                {label}
              </dt>
              <dd className="mt-3">
                <span className="block font-heading text-[clamp(1.8rem,3vw,2.4rem)] leading-none">
                  {value}
                </span>
                <span className="mt-3 block text-sm leading-7 text-slate-600">{note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ----------------------------------------------------------- sections */}
      <section className="px-4 pb-4 pt-16 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <NumberedRows items={SECTIONS} />
        </div>
      </section>

      {/* ---------------------------------------------------------- the dark box */}
      <section className="px-4 pt-16 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <DarkBox eyebrow="The fine print" title="Independent, and honest about it.">
            <p className="max-w-2xl text-sm leading-7 text-[#f6f3ee]/80">
              {SITE_BRAND_NOTE} No tool here resells your files, and nothing is uploaded to an
              account you did not create.
            </p>
            <div className="mt-7">
              <PillLinks
                links={[
                  { label: "Explore all tools", href: "/tools" },
                  { label: "Pro tips", href: "/pro-tips" },
                  { label: "Blog", href: "/blog" },
                  { label: "Contact", href: "/contact" },
                ]}
              />
            </div>
          </DarkBox>
        </div>
      </section>

      {/* ---------------------------------------------------------------- close */}
      <section className="px-4 pb-20 pt-14 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <p className="max-w-3xl text-sm leading-7 text-slate-600">
            Questions, corrections, or a tool you wish existed? Write to{" "}
            <a
              href={`mailto:${SITE_EMAIL}`}
              className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
            >
              {SITE_EMAIL}
            </a>{" "}
            or use the{" "}
            <Link
              href="/contact"
              className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
            >
              contact page
            </Link>
            .
          </p>
          <p className="mt-8 font-highlight text-[15px] uppercase tracking-[0.18em] text-slate-500">
            <Link href="/privacy" className="transition hover:text-slate-950">
              Privacy
            </Link>
            <span className="px-3 text-slate-300">/</span>
            <Link href="/terms" className="transition hover:text-slate-950">
              Terms
            </Link>
            <span className="px-3 text-slate-300">/</span>
            <a href={`mailto:${SITE_EMAIL}`} className="transition hover:text-slate-950">
              {SITE_EMAIL}
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
