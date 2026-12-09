import Link from "next/link";

import {
  DarkBox,
  DocLayout,
  DocSection,
  Masthead,
  PAGE_VARS,
  PillLinks,
  Readout,
} from "@/components/pages/DocShell";
import { SITE_EMAIL, SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

export const metadata = {
  title: { absolute: `Terms of Use | ${SITE_NAME}` },
  description:
    "The terms for using PixHolm.com: acceptable use, your files and content, FileDrops beta limits, Vault responsibility, availability, and liability.",
  keywords: [
    "PixHolm terms",
    "PixHolm terms of use",
    "image tools terms",
    "FileDrops terms",
    "developer tools acceptable use",
  ],
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: `Terms of Use | ${SITE_NAME}`,
    description:
      "Acceptable use, file handling, beta limits and liability for PixHolm.com tools and guides.",
    url: "/terms",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} terms of use` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Terms of Use | ${SITE_NAME}`,
    description: "Acceptable use terms for PixHolm.com browser tools and guides.",
    images: ["/opengraph-image"],
  },
};

const UPDATED = "23 September 2026";

const SECTIONS = [
  { id: "agreement", title: "Using the site" },
  { id: "acceptable-use", title: "Acceptable use" },
  { id: "your-content", title: "Your files and your content" },
  { id: "filedrops", title: "FileDrops: beta limits" },
  { id: "vault", title: "Passwords and the Vault" },
  { id: "availability", title: "Availability and fair use" },
  { id: "no-warranty", title: "No warranty" },
  { id: "liability", title: "Limits of liability" },
  { id: "ip", title: "Intellectual property" },
  { id: "changes", title: "Changes and contact" },
];

export default function TermsPage() {
  const pageUrl = `${SITE_URL}/terms`;
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Terms of Use",
        description: metadata.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        dateModified: "2026-09-23",
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Terms", item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32" style={PAGE_VARS}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(pageJsonLd) }}
      />

      <Readout backHref="/" backLabel="Home" label="Terms" />

      <Masthead
        eyebrow="Terms"
        title="The rules for using these tools."
        lead="Short, specific and written to be read rather than skimmed: what you may do here, what happens to what you upload, and where the limits are. Using the site means accepting these terms."
        meta={`Last updated ${UPDATED}`}
      />

      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <DocLayout sections={SECTIONS}>
            <DocSection id="agreement" number={1} title="Using the site">
              <DarkBox>
                <ul className="space-y-4 text-sm leading-7 text-[#f6f3ee]/85">
                  <li>Use the tools for your own work, commercial or personal, at no cost.</li>
                  <li>Only upload content you own, control, or have permission to process.</li>
                  <li>FileDrops is temporary transfer, not storage or backup.</li>
                  <li>Guides are educational; test changes in your own project before shipping.</li>
                  <li>The service is provided as-is, without warranties.</li>
                </ul>
              </DarkBox>
              <p className="pt-6">
                {SITE_NAME} is operated as an independent project. By opening the site you agree to these
                terms and to the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/privacy">
                  privacy policy
                </Link>
                . If you do not agree with either, stop using the site.
              </p>
            </DocSection>

            <DocSection id="acceptable-use" number={2} title="Acceptable use">
              <p>Do not use this site to:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>upload or process anything illegal, infringing, malicious, or that you have no right to handle;</li>
                <li>share credentials, private keys, personal data about other people, or confidential material through FileDrops links;</li>
                <li>probe, scan, overload or bypass the rate limits and access controls on the API — the endpoints are throttled, and expecting otherwise is not a workaround;</li>
                <li>scrape the site at a volume that degrades it for everyone else, or resell the tools as your own product;</li>
                <li>attempt to extract other users&apos; saved items, drops or account data.</li>
              </ul>
              <p>
                We may suspend access, delete drops, or block an address that breaks these rules, with or
                without notice.
              </p>
            </DocSection>

            <DocSection id="your-content" number={3} title="Your files and your content">
              <p>
                Your files stay yours. You keep all rights to anything you upload or create with the tools,
                including the output of the optimizer, converter, resizer and palette tools, and you may use
                that output commercially.
              </p>
              <p>
                To operate the service we need a narrow permission: to receive the files you submit, process
                them for the request you made, and return the result. That is the whole licence, it ends with
                the request, and it does not include any right to publish, resell, train on, or share your
                content.
              </p>
            </DocSection>

            <DocSection id="filedrops" number={4} title="FileDrops: beta limits">
              <p>
                FileDrops is a beta tool for temporary handoffs. Links expire on the schedule you choose and
                can be deleted by you from the owner view. Uploaded files are held on the deployment that
                served your request — not in a durable, backed-up archive — so a redeploy can remove them.
              </p>
              <p>
                Treat every drop as temporary and disposable. Do not use it as your only copy of anything,
                for legal or regulatory records, or for material you cannot afford to lose. Single uploads
                are subject to a size ceiling, and the numbers are shown in the tool before you upload.
              </p>
            </DocSection>

            <DocSection id="vault" number={5} title="Passwords and the Vault">
              <p>
                The password generator runs in your browser, and the Vault encrypts saved passwords before
                they are stored. What that means in practice:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>We cannot read your saved passwords, and we cannot recover them for you if you lose access to your account.</li>
                <li>Keep an offline copy of anything you cannot afford to lose, such as a recovery code or master credential.</li>
                <li>Generated passwords are only as safe as the device, browser and account protecting them.</li>
              </ul>
              <p>
                A dedicated password manager remains the right home for your full credential set. The Vault
                is for the handful of things you want next to the tools.
              </p>
            </DocSection>

            <DocSection id="availability" number={6} title="Availability and fair use">
              <p>
                The site is provided free of charge and without a service-level agreement. Tools may change,
                move, or be withdrawn, and the beta features may be changed most often. We aim for the tools
                to stay available, but we do not promise uninterrupted service — planned maintenance and
                upstream provider incidents happen.
              </p>
              <p>
                Public API endpoints are rate-limited per address to keep them usable for everyone. Do not
                attempt to circumvent those limits; if you need higher volume for a legitimate workflow,
                write to us and describe it.
              </p>
            </DocSection>

            <DocSection id="no-warranty" number={7} title="No warranty">
              <p>
                The tools, guides and pro tips are provided &quot;as is&quot; and &quot;as available&quot;,
                without warranties of any kind, express or implied, including merchantability, fitness for a
                particular purpose and non-infringement.
              </p>
              <p>
                Always keep your originals and verify important output. An image that compressed further than
                expected, a conversion that flattened transparency, or a snippet that behaved differently in
                your environment is your responsibility to check before you ship it.
              </p>
            </DocSection>

            <DocSection id="liability" number={8} title="Limits of liability">
              <p>
                To the fullest extent permitted by law, {SITE_NAME} and the people who maintain it are not
                liable for indirect, incidental, special, consequential or punitive damages, or for lost
                profits, lost data, or business interruption arising from your use of the site.
              </p>
              <p>
                Where liability cannot be excluded, our total liability is limited to the greater of the
                amount you paid us in the twelve months before the claim (which, for a free service, is
                nothing) or fifty euros. Nothing here limits rights you have under mandatory consumer law in
                your jurisdiction.
              </p>
            </DocSection>

            <DocSection id="ip" number={9} title="Intellectual property">
              <p>
                The site&apos;s code, design, written guides and pro tips belong to {SITE_NAME}. You are
                welcome to quote or link to them with attribution; republishing whole articles, or
                redistributing the tools as your own offering, is not permitted.
              </p>
              <p>
                Third-party names mentioned on the site — platforms, formats and competing products — remain
                the property of their owners, and are used descriptively. {SITE_NAME} is an independent
                project and is not affiliated with colormind.io.
              </p>
            </DocSection>

            <DocSection id="changes" number={10} title="Changes and contact">
              <p>
                These terms may be updated as the tools change. Material changes are reflected in the date at
                the top of this page, and continued use of the site after a change means you accept the
                revised terms.
              </p>
              <p>
                If a term here is unenforceable in your jurisdiction, the rest of the terms still apply.
                Questions, corrections, permissions, or a licensing request:{" "}
                <a className="font-semibold underline decoration-dotted underline-offset-4" href={`mailto:${SITE_EMAIL}`}>
                  {SITE_EMAIL}
                </a>
                .
              </p>
            </DocSection>

            <div className="pt-8">
              <PillLinks
                links={[
                  { label: "Privacy policy", href: "/privacy" },
                  { label: "Contact", href: "/contact" },
                  { label: "All tools", href: "/tools" },
                ]}
              />
            </div>
          </DocLayout>
        </div>
      </section>
    </main>
  );
}
