import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = {
  title: { absolute: `Contact ${SITE_NAME} — Support and Partnerships` },
  description: "Contact ColorMind.space about its online tools, guides, partnerships, or support.",
  keywords: [
    "contact ColorMind.space",
    "ColorMind support",
    "developer tools support",
    "image tools feedback",
    "ColorMind partnerships",
  ],
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: `Contact ${SITE_NAME}`,
    description: "Contact ColorMind.space for tool feedback, support, partnerships, and guide corrections.",
    url: "/contact",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: `${SITE_NAME} contact page` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Contact ${SITE_NAME}`,
    description: "Contact ColorMind.space about browser tools, guides, support, and partnerships.",
    images: ["/og-main.png"],
  },
};

export default function ContactPage() {
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}/contact#webpage`,
    url: `${SITE_URL}/contact`,
    name: `Contact ${SITE_NAME}`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <main className="min-h-screen px-4 pb-20 pt-32 text-slate-950 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />
      <section className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold text-primary">Contact ColorMind</p>
        <h1 className="mt-3 font-heading text-4xl leading-tight sm:text-6xl">
          Let&apos;s talk about what you&apos;re building.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
          Send questions, product feedback, partnership ideas, or support requests. Include the tool name and any relevant details so we can help quickly.
        </p>

        <a
          href={`mailto:${SITE_EMAIL}`}
          className="mt-8 inline-flex items-center gap-3 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Mail className="h-4 w-4" />
          {SITE_EMAIL}
        </a>

        <div className="mt-12 border-t border-slate-200 pt-6">
          <Link href="/tools" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:opacity-80">
            Explore the tools
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
