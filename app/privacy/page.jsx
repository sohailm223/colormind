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
import { SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = {
  title: { absolute: `Privacy Policy | ${SITE_NAME}` },
  description:
    "What ColorMind.space collects, what stays in your browser, how FileDrops and the Vault store data, and how to have your data deleted.",
  keywords: [
    "ColorMind privacy policy",
    "image tools privacy",
    "browser tools privacy",
    "FileDrops privacy",
    "ColorMind data handling",
  ],
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_NAME}`,
    description:
      "What ColorMind.space collects, what stays in your browser, and how to have your data deleted.",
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

const UPDATED = "2 October 2026";

const SECTIONS = [
  { id: "short-version", title: "The short version" },
  { id: "what-you-upload", title: "What happens to your files" },
  { id: "accounts", title: "Accounts and the Vault" },
  { id: "filedrops", title: "FileDrops uploads" },
  { id: "browser-storage", title: "What stays in your browser" },
  { id: "analytics", title: "Analytics and cookies" },
  { id: "processors", title: "Third-party processors" },
  { id: "retention", title: "How long we keep things" },
  { id: "rights", title: "Your choices and rights" },
  { id: "changes", title: "Changes and contact" },
];

export default function PrivacyPage() {
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/privacy#webpage`,
    url: `${SITE_URL}/privacy`,
    name: "Privacy Policy",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    dateModified: "2026-10-02",
  };

  return (
    <main className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32" style={PAGE_VARS}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />

      <Readout backHref="/" backLabel="Home" label="Privacy" />

      <Masthead
        eyebrow="Privacy"
        title="What we keep, and what we never see."
        lead={`${SITE_NAME} is a toolkit, not an advertising business. Most of what you do here never leaves your browser, and the parts that do are listed on this page in the order you would encounter them.`}
        meta={`Last updated ${UPDATED}`}
      />

      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <DocLayout sections={SECTIONS}>
            <DocSection id="short-version" number={1} title="The short version">
              <DarkBox>
                <ul className="space-y-4 text-sm leading-7 text-[#f6f3ee]/85">
                  <li>Colour tools, the resizer, the diff checker and the password generator run entirely in your browser. Nothing is uploaded.</li>
                  <li>The optimizer, converter and downloader do their encoding on our server, in memory. Files are returned to you and not written to storage.</li>
                  <li>FileDrops keeps the files you deliberately upload until the link expires or you delete the drop.</li>
                  <li>An account is only needed to save work. The Vault stores passwords encrypted; we never see them in plain text.</li>
                  <li>Testimonial submissions send the review and contact details to our moderation inbox and store them in Sanity as pending.</li>
                  <li>No selling, renting or profiling of personal data, and no advertising cookies.</li>
                </ul>
              </DarkBox>
            </DocSection>

            <DocSection id="what-you-upload" number={2} title="What happens to your files">
              <p>
                Three tools send a file to the server: the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/tools/image-optimizer">
                  image optimizer
                </Link>
                , the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/tools/image-converter/png-to-webp">
                  image converter
                </Link>{" "}
                and the{" "}
                <Link className="underline decoration-dotted underline-offset-4" href="/tools/image-downloader">
                  image downloader
                </Link>
                . The file travels over HTTPS, is decoded by the image library in the worker handling your
                request, and the result is streamed straight back to you. Files are held in memory for the
                life of that request only — they are not written to disk, not attached to your account, and
                not queued for later use.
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
                <li>Saved and favourite palettes in ColorLens and the palette explorer.</li>
                <li>The last two comparisons in the code diff checker, and its view preferences.</li>
                <li>Optimizer settings and the FileDrops owner token for this browser.</li>
                <li>Your theme choice, where the tool offers one.</li>
              </ul>
            </DocSection>

            <DocSection id="analytics" number={6} title="Analytics and cookies">
              <p>
                We measure traffic to know which tools are used and which pages are slow. Two systems do
                that: Vercel Analytics and Speed Insights, which report aggregated, cookieless usage and
                performance measurements, and Google Tag Manager, which loads our tag configuration and may
                set cookies.
              </p>
              <p>
                Cookies you may receive: an authentication session cookie if you sign in (Clerk), an owner
                cookie that identifies your own FileDrops in this browser, and analytics cookies set through
                Tag Manager. We do not run advertising or cross-site tracking pixels.
              </p>
              <p>
                You can block or delete all of these in your browser; the tools keep working. Blocking
                cookies does mean saved items and FileDrops ownership will not persist between visits.
              </p>
            </DocSection>

            <DocSection id="processors" number={7} title="Third-party processors">
              <p>These are the only services that can touch data on our behalf, and what each one sees:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong>Vercel</strong> — hosting and edge delivery; sees request metadata including IP addresses.</li>
                <li><strong>Google Tag Manager</strong> — tag delivery and analytics cookies.</li>
                <li><strong>Clerk</strong> — account creation, sign-in and session management.</li>
                <li><strong>Sanity</strong> — the content API behind the blog and approved testimonials; testimonial forms create a private pending moderation record.</li>
                <li><strong>Email provider</strong> — your review and contact details pass through our configured SMTP mailbox to deliver the moderation notification.</li>
                <li><strong>Cloudflare R2</strong> — object storage for FileDrops once enabled on this deployment.</li>
              </ul>
              <p>
                We do not sell data, do not share it with advertisers, and do not use your files to train
                anything.
              </p>
            </DocSection>

            <DocSection id="retention" number={8} title="How long we keep things">
              <ul className="list-disc space-y-2 pl-5">
                <li><strong>Uploaded files (FileDrops)</strong> — until the expiry you chose, or until you delete the drop, whichever comes first. One to seven days.</li>
                <li><strong>Optimizer, converter and downloader files</strong> — for the duration of the request only.</li>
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
