import { SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = {
  title: `Privacy Policy | ${SITE_NAME}`,
  description:
    "Privacy information for ColorMind.space tools, analytics, file uploads, and contact workflows.",
  keywords: [
    "ColorMind privacy policy",
    "image tools privacy",
    "browser tools privacy",
    "FileDrops privacy",
    "ColorMind data handling",
  ],
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_NAME}`,
    description:
      "Privacy information for ColorMind.space tools, analytics, file uploads, and contact workflows.",
    url: "/privacy",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: `${SITE_NAME} privacy policy` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Privacy Policy | ${SITE_NAME}`,
    description: "How ColorMind.space handles browser tools, analytics, uploads, and contact messages.",
    images: ["/og-main.png"],
  },
};

export default function PrivacyPage() {
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/privacy#webpage`,
    url: `${SITE_URL}/privacy`,
    name: "Privacy Policy",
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
          Privacy
        </p>
        <h1 className="mt-5 font-heading text-5xl font-medium leading-none sm:text-6xl">
          Privacy Policy
        </h1>
        <p className="mt-6 text-sm leading-7 text-slate-600">
          {SITE_NAME} is built for practical browser-based workflows. This page explains what data
          may be processed when you use the website.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-slate-650">
          <section>
            <h2 className="font-heading text-2xl text-slate-950">Tool usage</h2>
            <p className="mt-3">
              Image tools may process files in your browser or through temporary server requests,
              depending on the feature. FileDrops Beta creates temporary share links and stores
              uploaded files only for the beta workflow duration.
            </p>
          </section>
          <section>
            <h2 className="font-heading text-2xl text-slate-950">Analytics</h2>
            <p className="mt-3">
              The site may use Vercel Analytics, Vercel Speed Insights, and Google Tag Manager to
              understand performance and usage patterns. These tools help improve loading speed,
              content quality, and product reliability.
            </p>
          </section>
          <section>
            <h2 className="font-heading text-2xl text-slate-950">Contact</h2>
            <p className="mt-3">
              If you email {SITE_EMAIL}, your message and email address are used to respond to your
              request. Do not send sensitive credentials or private files through email.
            </p>
          </section>
          <section>
            <h2 className="font-heading text-2xl text-slate-950">Requests</h2>
            <p className="mt-3">
              For privacy questions or deletion requests, contact{" "}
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
