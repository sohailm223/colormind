import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_BRAND_NOTE, SITE_EMAIL, SITE_NAME, SITE_SOCIAL_LINKS } from "@/lib/site";

/* ------------------------------------------------------------------ *
 * Footer.
 *
 * Dark, and set as a colophon rather than a link dump: an oversized
 * wordmark carries the block, the tools print as a numbered index (the same
 * grammar as the front page's index), and the reading columns sit beside it.
 * Tailwind only; the only rules are painted spans, never borders.
 * ------------------------------------------------------------------ */

const toolLinks = LIVE_TOOLS.filter((tool) => tool.href).map((tool) => ({
  label: tool.name.trim(),
  href: tool.href,
}));

const TIP_LINKS = [
  { label: "Next.js", href: "/pro-tips/next-js" },
  { label: "React", href: "/pro-tips/react" },
  { label: "JavaScript", href: "/pro-tips/javascript" },
  { label: "CSS", href: "/pro-tips/css" },
  { label: "WordPress", href: "/pro-tips/wordpress" },
  { label: "Performance", href: "/pro-tips/performance" },
  { label: "HTML", href: "/pro-tips/html" },
];

const COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Site analysis", href: "/analysis" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

const SOCIAL_ICONS = {
  Instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8Zm8.7 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S.02 4.88.02 3.5 1.13 1 2.5 1s2.48 1.12 2.48 2.5ZM.35 8h4.3v15H.35V8Zm7.15 0h4.12v2.05h.06c.57-1.08 1.98-2.22 4.07-2.22 4.36 0 5.16 2.87 5.16 6.6V23h-4.3v-7.6c0-1.81-.03-4.14-2.52-4.14-2.53 0-2.92 1.97-2.92 4V23H7.5V8Z" />
    </svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M13.8 21v-8h2.7l.4-3.1h-3.1V7.92c0-.9.25-1.52 1.55-1.52H17V3.63c-.3-.04-1.3-.13-2.48-.13-2.45 0-4.13 1.5-4.13 4.25V9.9H7.62V13h2.77v8h3.41Z" />
    </svg>
  ),
};

const pad = (value) => String(value).padStart(2, "0");

/* The footer is dark, so the primary is lifted toward paper for text and
   saved un-lifted for surfaces. */
const SAGE = "#b6c5a4";
const PAPER = "#f6f3ee";

export default function Footer({ recentPosts = [] }) {
  const year = new Date().getFullYear();
  const posts = Array.isArray(recentPosts) ? recentPosts.slice(0, 3) : [];

  return (
    <footer
      className="relative z-10 overflow-hidden bg-[color-mix(in_srgb,#151310_88%,#6c7960)] text-[#f6f3ee]"
      style={{ "--ft-sage": SAGE, "--ft-paper": PAPER }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-[-10%] h-80 w-80 rounded-full bg-[#6c7960] opacity-25 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-20">
        {/* ------------------------------------------------------ masthead */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-end lg:gap-14">
          <div className="min-w-0">
            <p className="font-highlight text-[10px] uppercase tracking-[0.32em] text-[var(--ft-sage)]">
              Colophon
            </p>
            <p className="mt-5 break-words font-heading text-[clamp(2.2rem,7vw,5rem)] font-normal leading-[0.92] tracking-[-0.035em] text-[var(--ft-paper)]">
              ColorMind
              <span className="text-[var(--ft-sage)]">.space</span>
            </p>
            <p className="mt-5 max-w-xl font-heading text-lg leading-snug text-[var(--ft-paper)]/80 md:text-xl">
              Built in the browser, <em className="italic text-[var(--ft-sage)]">for</em> the
              browser.
            </p>
          </div>

          <div className="flex flex-col items-start gap-5 lg:items-end">
            <p className="max-w-sm font-highlight text-[10.5px] uppercase leading-6 tracking-[0.16em] text-[var(--ft-paper)]/50 lg:text-right">
              {SITE_BRAND_NOTE} No signup for core tools · FileDrops up to 256 MB per file
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/tools"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--ft-sage)] px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#151310] transition-colors hover:bg-[var(--ft-paper)]"
              >
                All {toolLinks.length} tools
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/pro-tips"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[var(--ft-paper)] transition-colors hover:bg-white/20"
              >
                Pro tips
              </Link>
            </div>
          </div>
        </div>

        {/* the wordmark, quietly, for the crawlers and the eye */}
        <Link
          href="/"
          aria-label={`${SITE_NAME} home`}
          className="mt-12 inline-flex items-center gap-3"
        >
          <Image
            src="/logo.png"
            alt={SITE_NAME}
            width={176}
            height={48}
            className="h-7 w-auto brightness-0 invert opacity-70"
          />
          <span className="font-highlight text-[10.5px] uppercase tracking-[0.24em] text-[var(--ft-paper)]/50">
            {SITE_NAME}
          </span>
        </Link>

        {/* ------------------------------------------------------- index */}
        <div className="mt-12 grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.62fr)_minmax(0,0.62fr)_minmax(0,0.75fr)]">
          <nav aria-label="Tools">
            <h3 className="font-highlight text-[10px] uppercase tracking-[0.3em] text-[var(--ft-paper)]/35">
              The index
            </h3>
            <ul className="mt-6 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
              {toolLinks.map((link, index) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group grid grid-cols-[1.6rem_minmax(0,1fr)] items-baseline gap-2 py-0.5"
                  >
                    <span
                      aria-hidden="true"
                      className="font-highlight text-[10px] text-[var(--ft-paper)]/30 transition-colors group-hover:text-[var(--ft-sage)]"
                    >
                      {pad(index + 1)}
                    </span>
                    <span className="text-[13px] leading-6 text-[var(--ft-paper)]/65 transition-colors group-hover:text-[var(--ft-sage)]">
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Pro tips">
            <h3 className="font-highlight text-[10px] uppercase tracking-[0.3em] text-[var(--ft-paper)]/35">
              Pro tips
            </h3>
            <ul className="mt-6 flex flex-wrap gap-2">
              {TIP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex rounded-full bg-white/[0.07] px-3 py-1.5 font-highlight text-[10px] uppercase tracking-[0.14em] text-[var(--ft-paper)]/70 transition-colors hover:bg-white/15 hover:text-[var(--ft-paper)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/pro-tips"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ft-sage)]/15 px-3 py-1.5 font-highlight text-[10px] uppercase tracking-[0.14em] text-[var(--ft-sage)] transition-colors hover:bg-[var(--ft-sage)]/25"
                >
                  All tips
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Company">
            <h3 className="font-highlight text-[10px] uppercase tracking-[0.3em] text-[var(--ft-paper)]/35">
              Company
            </h3>
            <ul className="mt-6 space-y-2.5">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-[13px] text-[var(--ft-paper)]/65 transition-colors hover:text-[var(--ft-sage)]"
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-[var(--ft-sage)] transition-all duration-300 group-hover:w-4"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="From the blog">
            <h3 className="font-highlight text-[10px] uppercase tracking-[0.3em] text-[var(--ft-paper)]/35">
              From the notebook
            </h3>
            {posts.length ? (
              <ul className="mt-6 space-y-5">
                {posts.map((post, index) => (
                  <li key={post.slug} className="grid grid-cols-[1.6rem_minmax(0,1fr)] gap-2">
                    <span aria-hidden="true" className="font-highlight text-[10px] text-[var(--ft-paper)]/30">
                      {pad(index + 1)}
                    </span>
                    <Link href={`/blog/${post.slug}`} className="group min-w-0">
                      <span className="block text-[13px] leading-6 text-[var(--ft-paper)]/70 transition-colors group-hover:text-[var(--ft-sage)]">
                        {post.title}
                      </span>
                      <span className="mt-1 block font-highlight text-[10px] uppercase tracking-[0.16em] text-[var(--ft-paper)]/35">
                        {post.category || "Blog"} · {post.readingTime || 5} min
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 text-[13px] leading-6 text-[var(--ft-paper)]/55">
                Guides on image weight, colour systems and shipping faster pages.
              </p>
            )}
            <Link
              href="/blog"
              className="group mt-5 inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[var(--ft-sage)]"
            >
              All posts
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </nav>
        </div>

        {/* ------------------------------------------------------ contact */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-[1.75rem] bg-white/[0.05] px-6 py-6">
          <a
            href={`mailto:${SITE_EMAIL}`}
            className="inline-flex items-center gap-2 text-sm text-[var(--ft-paper)]/80 transition-colors hover:text-[var(--ft-sage)]"
          >
            <Mail className="h-4 w-4 text-[var(--ft-sage)]" aria-hidden="true" />
            {SITE_EMAIL}
          </a>
          <p className="font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[var(--ft-paper)]/45">
            No account needed to use any tool
          </p>
          <div className="flex items-center gap-2">
            {SITE_SOCIAL_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-label={`${SITE_NAME} on ${item.label}`}
                rel="me noopener noreferrer"
                target="_blank"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.07] text-[var(--ft-paper)]/80 transition-colors hover:bg-[var(--ft-sage)] hover:text-[#151310]"
              >
                {SOCIAL_ICONS[item.label]}
              </Link>
            ))}
          </div>
        </div>

        {/* --------------------------------------------------- bottom line */}
        <div className="mt-8 flex flex-col gap-4 pb-10 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[var(--ft-paper)]/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_NAME} · printed in the browser
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/blog" className="transition hover:text-[var(--ft-paper)]">
              Blog
            </Link>
            <Link href="/pro-tips" className="transition hover:text-[var(--ft-paper)]">
              Pro tips
            </Link>
            <Link href="/privacy" className="transition hover:text-[var(--ft-paper)]">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-[var(--ft-paper)]">
              Terms
            </Link>
            <Link href="/login" className="transition hover:text-[var(--ft-paper)]">
              Login
            </Link>
          </div>
        </div>

        <address
          className="pointer-events-none absolute left-0 top-0 z-[-1] h-px w-px overflow-hidden text-[1px] leading-none text-transparent"
          data-company="ColorMind.space"
          data-email={SITE_EMAIL}
          data-services="10"
        >
          <p>Company: ColorMind.space; Email: {SITE_EMAIL}; Services: 10 tools.</p>
          <p>
            Service list: Image Optimizer, Image Resizer, Image Downloader, Image Converter,
            Password Generator, FileDrops Beta, Code Diff Checker, ColorLens, Palette Studio, and
            Color Palette.
          </p>
          <p>Browser extensions for the password Vault and a colour picker are in development on the front page.</p>
          <p>
            Contact: <a href={`mailto:${SITE_EMAIL}`}>send email</a>.
          </p>
        </address>
      </div>
    </footer>
  );
}
