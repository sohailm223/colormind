import { SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = {
  title: `Terms of Use | ${SITE_NAME}`,
  description:
    "Terms for using ColorMind.space tools, guides, image utilities, password generation, and FileDrops Beta.",
  keywords: [
    "ColorMind terms",
    "ColorMind terms of use",
    "image tools terms",
    "FileDrops terms",
    "developer tools acceptable use",
  ],
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: `Terms of Use | ${SITE_NAME}`,
    description:
      "Terms for using ColorMind.space tools, guides, image utilities, password generation, and FileDrops Beta.",
    url: "/terms",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: `${SITE_NAME} terms of use` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Terms of Use | ${SITE_NAME}`,
    description: "Acceptable use terms for ColorMind.space browser tools and guides.",
    images: ["/og-main.png"],
  },
};

export default function TermsPage() {
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/terms#webpage`,
    url: `${SITE_URL}/terms`,
    name: "Terms of Use",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <main className="min-h-screen bg-[#f6f3ee] px-4 pb-20 pt-32 text-slate-950 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <article className="mx-auto max-w-3xl">
        <p className="text-[11px] font-black uppercase tracking-[0.32em] text-primary">
          Terms
        </p>
        <h1 className="mt-5 font-heading text-5xl font-medium leading-none sm:text-6xl">
          Terms of Use
        </h1>
        <p className="mt-6 text-sm leading-7 text-slate-600">
          By using {SITE_NAME}, you agree to use the tools responsibly and only with content you
          own, control, or have permission to process.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-slate-650">
          <section>
            <h2 className="font-heading text-2xl text-slate-950">Acceptable use</h2>
            <p className="mt-3">
              Do not upload illegal content, malware, credentials, private data you are not
              authorized to share, or copyrighted files you do not have permission to process.
            </p>
          </section>
          <section>
            <h2 className="font-heading text-2xl text-slate-950">FileDrops Beta</h2>
            <p className="mt-3">
              FileDrops is currently a beta tool for temporary handoffs. Do not rely on it as
              permanent storage, backup storage, or a secure archive for critical files.
            </p>
          </section>
          <section>
            <h2 className="font-heading text-2xl text-slate-950">No professional advice</h2>
            <p className="mt-3">
              Guides and pro tips are educational content for developers and creators. Validate any
              technical change in your own project before deploying it to production.
            </p>
          </section>
          <section>
            <h2 className="font-heading text-2xl text-slate-950">Contact</h2>
            <p className="mt-3">
              Questions about these terms can be sent to{" "}
              <a className="font-bold text-primary" href={`mailto:${SITE_EMAIL}`}>
                {SITE_EMAIL}
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
