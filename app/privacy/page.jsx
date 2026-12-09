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
  title: { absolute: `Privacy Policy | ${SITE_NAME}` },
  description:
    "What PixHolm.com collects, what stays in your browser, how FileDrops and the Vault store data, and how to have your data deleted.",
  keywords: [
    "PixHolm privacy policy",
    "image tools privacy",
    "browser tools privacy",
    "FileDrops privacy",
    "PixHolm data handling",
  ],
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_NAME}`,
    description:
      "What PixHolm.com collects, what stays in your browser, and how to have your data deleted.",
    url: "/privacy",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} privacy policy` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Privacy Policy | ${SITE_NAME}`,
    description: "How PixHolm.com handles browser tools, analytics, uploads, and contact messages.",
    images: ["/opengraph-image"],
  },
};

const UPDATED = "26 November 2026";

const SECTIONS = [
  { id: "short-version", title: "The short version" },
  { id: "what-you-upload", title: "What happens to your files" },
  { id: "accounts", title: "Accounts and the Vault" },
  { id: "filedrops", title: "FileDrops uploads" },
  { id: "browser-storage", title: "What stays in your browser" },
  { id: "analytics", title: "Analytics, advertising and cookies" },
  { id: "processors", title: "Third-party processors" },
  { id: "retention", title: "How long we keep things" },
  { id: "rights", title: "Your choices and rights" },
  { id: "changes", title: "Changes and contact" },
];

export default function PrivacyPage() {
  const pageUrl = `${SITE_URL}/privacy`;
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Privacy Policy",
        description: metadata.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        dateModified: "2026-11-26",
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Privacy", item: pageUrl },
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

      <Readout backHref="/" backLabel="Home" label="Privacy" />

      <Masthead
        eyebrow="Privacy"
        title="What we keep, and what we never see."
        lead={`${SITE_NAME} is a browser toolkit supported in part by advertising. Most tool work stays in your browser; server processing, analytics, advertising and storage are described below.`}
        meta={`Last updated ${UPDATED}`}
      />

      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <DocLayout sections={SECTIONS}>
            <DocSection id="short-version" number={1} title="The short version">
              <DarkBox>
                <ul className="space-y-4 text-sm leading-7 text-[#f6f3ee]/85">
                  <li>Colour tools, the resizer, the diff checker and the password generator run entirely in your browser. Nothing is uploaded.</li>
                  <li>The compressor, optimizer and converter send selected images to the server for processing. Their output is returned to you and temporary processing files are not kept as a long-term copy. The downloader fetches public page URLs.</li>
                  <li>FileDrops keeps the files you deliberately upload until the link expires or you delete the drop.</li>
                  <li>An account is only needed to save work. The Vault stores passwords encrypted; we never see them in plain text.</li>
                  <li>Testimonial submissions send the review and contact details to our moderation inbox and store them in Sanity as pending.</li>
                  <li>We use Google Analytics to understand site use and Google AdSense to fund selected pages. Google and its advertising partners may use cookies, web beacons, IP addresses or other identifiers as described below and subject to applicable consent choices.</li>
                </ul>
              </DarkBox>
            </DocSection>

            <DocSection id="what-you-upload" number={2} title="What happens to your files">
              <p>
                Three tools send an uploaded file to the server: the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/tools/image-compressor">
                  image compressor
                </Link>
                {", "}the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/tools/image-optimizer">
                  image optimizer
                </Link>
                {", and the"}{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/tools/image-converter/png-to-webp">
                  image converter
                </Link>
                . The upload travels over HTTPS and is streamed to a private temporary working directory
                for encoding. The result is streamed back to you; temporary files are removed after the
                response finishes or if processing fails. They are not attached to your account or kept as
                a long-term copy.
              </p>
              <p>
                The image downloader is different in one respect: you give it a public page URL, so our
                server fetches that page and the images it references, and returns them to you. The URL you
                enter is therefore visible to us in request logs for as long as those logs are retained.
              </p>
              <p>
                Requests to these endpoints carry your IP address, as any web request does. We use it to
                rate-limit abuse and nothing else.
              </p>
            </DocSection>

            <DocSection id="accounts" number={3} title="Accounts and the Vault">
              <p>
                Every core tool works without an account. If you create one — to save palettes, saved
                colours or vault entries — authentication is handled by Clerk, which stores your email
                address and password hash and sets a session cookie. We receive the account identifier and
                email address, never your password.
              </p>
              <p>
                Passwords you choose to keep in the Vault are encrypted on the server with AES-256-GCM using
                a key derived from a secret held in the deployment environment. The plaintext is never
                logged, never returned in a list response, and revealed only to your own authenticated
                session when you ask for it. Deleting an entry deletes the stored ciphertext.
              </p>
              <p>
                If you sign in, we also store the items you explicitly save — palettes, colours and vault
                entries — against your account. Nothing is saved implicitly, and signing out does not delete
                what you chose to keep.
              </p>
            </DocSection>

            <DocSection id="filedrops" number={4} title="FileDrops uploads">
              <p>
                FileDrops exists to store files, so this is the one place where uploads are written to
                storage. When you create a drop we keep the file itself, its name and size, the expiry you
                chose (one to seven days), a download counter, and a random owner token that ties the drop
                to your browser.
              </p>
              <p>
                A drop link is unlisted: anyone who has the link can download the files until the drop
                expires, is deleted, or reaches its download limit. Treat a link as public for the duration
                you set, and do not use FileDrops for permanent backups or for material you are not entitled
                to share — see the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/terms">
                  terms
                </Link>{" "}
                for the acceptable-use rules.
              </p>
            </DocSection>

            <DocSection id="browser-storage" number={5} title="What stays in your browser">
              <p>
                Several tools remember state locally, in localStorage, so a refresh does not wipe your work.
                That data never reaches our servers and can be cleared at any time from your browser
                settings:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Saved and favourite palettes in the color name finder and palette explorer.</li>
                <li>The last two comparisons in the code diff checker, and its view preferences.</li>
                <li>Optimizer settings and the FileDrops owner token for this browser.</li>
                <li>Your theme choice, where the tool offers one.</li>
              </ul>
            </DocSection>

            <DocSection id="analytics" number={6} title="Analytics, advertising and cookies">
              <p>
                We use Vercel Analytics and Speed Insights for aggregated usage and performance measurements,
                and Google Analytics through the Google tag to understand visits and page use. Google Analytics
                may use cookies or similar identifiers when the applicable consent state permits it.
              </p>
              <p>
                Selected homepage and long-form article placements use Google AdSense. Third-party vendors,
                including Google, may place or read cookies, use web beacons, process IP addresses, or use other
                identifiers to serve, limit, measure and protect advertising. Depending on your region and
                choices, ads may be personalized, non-personalized or limited. Google may use advertising
                cookies to serve ads based on visits to this and other sites.
              </p>
              <p>
                For visitors where consent is required, Google Privacy &amp; Messaging presents choices before
                consent-dependent advertising or analytics storage is enabled. You can reject optional purposes,
                return later through the “Privacy choices” link in the footer, or manage personalized advertising
                in <a className="font-semibold underline decoration-dotted underline-offset-4" href="https://adssettings.google.com/" target="_blank" rel="noreferrer">Google Ads Settings</a>.
                Google explains how it uses information from partner sites in its <a className="font-semibold underline decoration-dotted underline-offset-4" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">partner sites policy</a>.
              </p>
              <p>
                Other storage includes a Clerk authentication session if you sign in, a FileDrops owner token,
                and local tool preferences. You can also block or delete storage in your browser, although saved
                state, sign-in and FileDrops ownership may then stop persisting between visits.
              </p>
            </DocSection>

            <DocSection id="processors" number={7} title="Third-party processors">
              <p>These are the only services that can touch data on our behalf, and what each one sees:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong>Vercel</strong> — hosting and edge delivery; sees request metadata including IP addresses.</li>
                <li><strong>Google Analytics</strong> — site usage measurement through the Google tag, subject to consent settings.</li>
                <li><strong>Google AdSense and Google Privacy &amp; Messaging</strong> — advertising on selected pages, consent collection, ad delivery, measurement, fraud prevention and advertising preferences.</li>
                <li><strong>Clerk</strong> — account creation, sign-in and session management.</li>
                <li><strong>Sanity</strong> — the content API behind the blog and approved testimonials; testimonial forms create a private pending moderation record.</li>
                <li><strong>Email provider</strong> — your review and contact details pass through our configured SMTP mailbox to deliver the moderation notification.</li>
                <li><strong>Hostinger</strong> — hosts the dedicated FileDrops backend at filedrop.pixholm.com, where temporary transfers and their metadata are stored until expiry or deletion.</li>
              </ul>
              <p>
                We do not sell your uploaded files or use them to train models. Advertising providers may
                receive the identifiers and request information described above when advertising code runs;
                they do not receive the files you process in PixHolm tools.
              </p>
            </DocSection>

            <DocSection id="retention" number={8} title="How long we keep things">
              <ul className="list-disc space-y-2 pl-5">
                <li><strong>Uploaded files (FileDrops)</strong> — until the expiry you chose, or until you delete the drop, whichever comes first. One to seven days.</li>
                <li><strong>Compressor, optimizer, converter and downloader processing</strong> — for the duration of the request only; the downloader receives a public URL rather than an uploaded file.</li>
                <li><strong>Account data</strong> — until you delete your account or ask us to.</li>
                <li><strong>Saved palettes, colours and vault entries</strong> — until you delete them.</li>
                <li><strong>Server logs</strong> — a short, rolling window for security and abuse prevention.</li>
                <li><strong>Email</strong> — for as long as it takes to answer, then archived for reference.</li>
                <li><strong>Testimonial submissions</strong> — retained while pending moderation; approved entries remain until permission is withdrawn.</li>
              </ul>
            </DocSection>

            <DocSection id="rights" number={9} title="Your choices and rights">
              <p>
                You can use every core tool without giving us anything identifiable. Beyond that, you can
                clear local tool state from your browser, delete saved items from inside the tools, delete
                FileDrops from the owner view, and ask us to delete your account data.
              </p>
              <p>
                You can revisit advertising and analytics choices through the “Privacy choices” link in the
                footer. Google Privacy &amp; Messaging retains the consent record needed to recognize returning
                visitors and show the appropriate choices again when you withdraw or change consent.
              </p>
              <p>
                If you are in the EU, UK, or another region with data-protection law, you can ask for a copy
                of what we hold about you, ask for it to be corrected or deleted, object to processing, and
                complain to your local supervisory authority. Mail{" "}
                <a className="font-semibold underline decoration-dotted underline-offset-4" href={`mailto:${SITE_EMAIL}`}>
                  {SITE_EMAIL}
                </a>{" "}
                and we will respond within 30 days.
              </p>
              <p>
                The service is not directed at children under 13, and accounts are not knowingly created for
                them.
              </p>
            </DocSection>

            <DocSection id="changes" number={10} title="Changes and contact">
              <p>
                When this policy changes materially, the date at the top changes with it and the diff is
                described in the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/blog">
                  release notes
                </Link>{" "}
                where we keep public notes on the site. Continuing to use the tools after a change means you
                accept the updated version.
              </p>
              <p>
                Questions, deletion requests, or anything else privacy-related:{" "}
                <a className="font-semibold underline decoration-dotted underline-offset-4" href={`mailto:${SITE_EMAIL}`}>
                  {SITE_EMAIL}
                </a>
                .
              </p>
            </DocSection>

            <div className="pt-8">
              <PillLinks
                links={[
                  { label: "Terms of use", href: "/terms" },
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
