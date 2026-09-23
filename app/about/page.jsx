import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_DESCRIPTION, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = {
  title: { absolute: `About ${SITE_NAME} — Browser Tools for Web Workflows` },
  description:
    "Learn about ColorMind.space, a practical toolkit for image workflows, developer utilities, web performance, and production-friendly pro tips.",
  keywords: [
    "about ColorMind.space",
    "browser based developer tools",
    "image workflow tools",
    "web performance guides",
    "developer productivity tools",
  ],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About ${SITE_NAME}`,
    description:
      "Learn about ColorMind.space tools for image workflows, developer utilities, performance, and practical web guides.",
    url: "/about",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: `${SITE_NAME} about page` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `About ${SITE_NAME}`,
    description:
      "Browser-based image, security, and developer workflow tools from ColorMind.space.",
    images: ["/og-main.png"],
  },
};

const principles = [
  "Tools should be fast enough for repeat production work.",
  "Guides should include copy-ready examples developers can actually use.",
  "Image, security, and performance workflows should stay simple and browser-friendly.",
];

const platformFacts = [
  ["Live tools", String(LIVE_TOOLS.length)],
  ["Core access", "Free, no signup"],
  ["Processing", "Browser-first where possible"],
  ["File sharing", "Intentional uploads only"],
];

export default function AboutPage() {
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE_URL}/about#webpage`,
    url: `${SITE_URL}/about`,
    name: `About ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    author: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <main className="min-h-screen bg-[#f6f3ee] px-4 pb-20 pt-32 text-slate-950 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <section className="mx-auto max-w-5xl">
        <p className="text-[11px] font-black uppercase tracking-[0.32em] text-primary">
          About ColorMind.space
        </p>
        <div className="mt-5 grid gap-10 lg:grid-cols-[0.9fr_1fr] lg:items-end">
          <h1 className="font-heading text-5xl font-medium leading-[0.95] sm:text-7xl">
            Practical tools for people who build the web.
          </h1>
          <p className="text-base leading-8 text-slate-600">
            {SITE_NAME} is maintained by the ColorMind team. The site focuses on
            everyday production workflows: optimizing image assets, resizing batches, converting
            formats, generating secure passwords, sharing temporary files, and publishing concise
            field notes for developers.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {principles.map((item) => (
            <div key={item} className="rounded-[1.5rem] bg-white/75 p-6">
              <CheckCircle2 className="h-6 w-6 text-primary" />
              <p className="mt-5 text-sm leading-7 text-slate-650">{item}</p>
            </div>
          ))}
        </div>

        <section className="mt-14 rounded-[1.75rem] bg-white/80 p-6 ring-1 ring-slate-200/80 md:p-8">
          <p className="text-[11px] font-black uppercase tracking-[0.28em] text-primary">
            Stable platform facts
          </p>
          <h2 className="mt-4 font-heading text-4xl leading-tight text-slate-950">
            What ColorMind.space is built to do.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
            ColorMind.space is a browser-based toolkit for common web workflows. Core tools are free to open and use without an account; FileDrops is the exception because sharing requires files you intentionally choose to upload.
          </p>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {platformFacts.map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-[#f6f3ee] p-4">
                <dt className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">{label}</dt>
                <dd className="mt-2 text-lg font-semibold text-slate-950">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-14 rounded-[1.75rem] bg-primary px-6 py-8 text-white md:px-10">
          <p className="text-[11px] font-black uppercase tracking-[0.28em] text-white/70">
            Editorial approach
          </p>
          <h2 className="mt-4 max-w-2xl font-heading text-4xl leading-tight">
            Written for real implementation, not filler.
          </h2>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-white/80">
            Pro Tips are designed to include context, concrete examples, and platform-specific notes
            so developers can evaluate the idea quickly before copying it into a project.
          </p>
          <Link
            href="/pro-tips"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-primary"
          >
            Read pro tips
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 border-t border-slate-300 pt-8 text-sm leading-7 text-slate-600">
          Questions, corrections, or partnership ideas? Email{" "}
          <a className="font-bold text-primary" href={`mailto:${SITE_EMAIL}`}>
            {SITE_EMAIL}
          </a>
          .
        </div>
      </section>
    </main>
  );
}
