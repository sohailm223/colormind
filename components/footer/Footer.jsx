import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Mail } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_BRAND_NOTE, SITE_EMAIL, SITE_NAME, SITE_SOCIAL_LINKS } from "@/lib/site";

/* ------------------------------------------------------------------ *
 * Footer.
 *
 * Dark, and rebuilt from the ground up: a statement row, a wordmark, four
 * columns of links (tools, pro tips, blog, company) and a bottom bar. The
 * extensions panel that used to live here now sits on the front page, and the
 * primary tools live in the header — so the footer stays a directory.
 * Tailwind only.
 * ------------------------------------------------------------------ */

const toolLinks = LIVE_TOOLS.filter((tool) => tool.href).map((tool) => ({
  label: tool.name.trim(),
  href: tool.href,
}));

const COLUMNS = [
  {
    title: "Pro Tips",
    links: [
      { label: "All pro tips", href: "/pro-tips" },
      { label: "Next.js", href: "/pro-tips/next-js" },
      { label: "React", href: "/pro-tips/react" },
      { label: "JavaScript", href: "/pro-tips/javascript" },
      { label: "CSS", href: "/pro-tips/css" },
      { label: "WordPress", href: "/pro-tips/wordpress" },
      { label: "Performance", href: "/pro-tips/performance" },
      { label: "HTML", href: "/pro-tips/html" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Blog", href: "/blog" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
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

export default function Footer({ recentPosts = [] }) {
  const year = new Date().getFullYear();
  const posts = Array.isArray(recentPosts) ? recentPosts.slice(0, 3) : [];

  return (
    <footer className="relative z-10 overflow-hidden bg-[#0b0b0a] text-[#f2efe8]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/10" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[64rem] -translate-x-1/2 rounded-full bg-[#8fa878]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-16 md:px-8 md:pt-20">
        {/* ------------------------------------------------ statement */}
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.42em] text-[#a8c48a]">
              Useful tools, without the drag
            </p>
            <h2 className="mt-5 max-w-3xl font-heading text-[clamp(2.5rem,6vw,4.6rem)] leading-[0.92] text-[#f7f4ee]">
              Built in the browser, <em className="italic text-[#a8c48a]">for</em> the browser.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link
              href="/tools"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#a8c48a] px-6 text-sm font-bold text-[#0b0b0a] transition hover:-translate-y-0.5 hover:bg-[#f2efe8]"
            >
              All {toolLinks.length} tools
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pro-tips"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-bold transition hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/5"
            >
              Pro tips
            </Link>
          </div>
        </div>

        {/* ------------------------------------------------ wordmark */}
        <div className="mt-14 flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
          <Link href="/home-v2" aria-label={`${SITE_NAME} home`} className="inline-flex items-center gap-4">
            <Image src="/logo.png" alt={SITE_NAME} width={176} height={48} className="h-9 w-auto brightness-0 invert" />
            <span className="hidden font-heading text-[1.15rem] tracking-[-0.02em] text-[#f2efe8] sm:block">
              {SITE_NAME}
            </span>
          </Link>
          <p className="max-w-md text-xs leading-6 text-white/45">
            {SITE_BRAND_NOTE} Browser-first where possible · no signup for core tools · FileDrops up to 5 GB.
          </p>
        </div>

        {/* ------------------------------------------------ directory */}
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <nav aria-label="Tools">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.42em] text-white/35">Tools</h3>
            <ul className="mt-6 space-y-2.5">
              {toolLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-[13px] text-white/60 transition hover:text-[#a8c48a]"
                  >
                    {link.label}
                    <span className="h-px w-0 bg-[#a8c48a] transition-all group-hover:w-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.42em] text-white/35">{column.title}</h3>
              <ul className="mt-6 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-[13px] text-white/60 transition hover:text-[#a8c48a]"
                    >
                      {link.label}
                      <span className="h-px w-0 bg-[#a8c48a] transition-all group-hover:w-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <nav aria-label="From the blog">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.42em] text-white/35">From the blog</h3>
            {posts.length ? (
              <ul className="mt-6 space-y-4">
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link href={`/blog/${post.slug}`} className="group block">
                      <span className="block text-[13px] leading-5 text-white/60 transition group-hover:text-[#a8c48a]">
                        {post.title}
                      </span>
                      <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">
                        {post.category || "Blog"} · {post.readingTime || 5} min
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 text-[13px] leading-6 text-white/45">
                Guides on image weight, colour systems and shipping faster pages.
              </p>
            )}
            <Link
              href="/blog"
              className="group mt-5 inline-flex items-center gap-2 text-[13px] font-bold text-[#a8c48a] transition hover:opacity-80"
            >
              All posts
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </nav>
        </div>

        {/* ------------------------------------------------ contact + socials */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href={`mailto:${SITE_EMAIL}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#a8c48a] transition hover:opacity-80"
            >
              <Mail className="h-4 w-4" />
              {SITE_EMAIL}
            </a>
            <span className="inline-flex items-center gap-2 text-xs text-white/45">
              <Check className="h-4 w-4 text-[#a8c48a]" />
              No account needed to use any tool
            </span>
          </div>
          <div className="flex items-center gap-3 text-[#a8c48a]">
            {SITE_SOCIAL_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-label={`${SITE_NAME} on ${item.label}`}
                rel="me noopener noreferrer"
                target="_blank"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#f2efe8] transition hover:-translate-y-0.5 hover:border-[#a8c48a] hover:bg-[#a8c48a] hover:text-[#0b0b0a]"
              >
                {SOCIAL_ICONS[item.label]}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {SITE_NAME}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/blog" className="transition hover:text-[#f2efe8]">
              Blog
            </Link>
            <Link href="/pro-tips" className="transition hover:text-[#f2efe8]">
              Pro Tips
            </Link>
            <Link href="/privacy" className="transition hover:text-[#f2efe8]">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-[#f2efe8]">
              Terms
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
            Service list: Image Optimizer, Image Resizer, Image Downloader, Image Converter, Password Generator, FileDrops Beta, Code Diff Checker, ColorLens, Palette Studio, and Color Palette.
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
