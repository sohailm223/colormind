import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Clock3, Mail, Puzzle, ShieldCheck, Sparkles } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_BRAND_NOTE, SITE_EMAIL, SITE_NAME, SITE_SOCIAL_LINKS } from "@/lib/site";

/* Tools the site leads with, in the order the desk recommends them. */
const PRIMARY_TOOL_META = [
  {
    slug: "image-optimizer",
    label: "Image Optimizer",
    tag: "Image",
    role: "Compress, resize or convert an image without uploading it.",
  },
  {
    slug: "filedrops",
    label: "FileDrops",
    tag: "File sharing",
    role: "Send a file as a link that expires on its own.",
  },
  {
    slug: "password-generator",
    label: "Password Generator",
    tag: "Vault",
    role: "Generate strong passwords and keep them in the Vault.",
  },
];

const primaryTools = PRIMARY_TOOL_META.map((meta) => {
  const tool = LIVE_TOOLS.find((item) => item.slug === meta.slug);
  return { ...meta, href: tool?.href || "/tools", image: tool?.image || "/1.webp" };
}).filter((tool) => tool.href);

const EXTENSIONS = [
  {
    name: "Vault extension",
    body: "Generate, save and fill passwords from the toolbar instead of a tab.",
  },
  {
    name: "Colour picker extension",
    body: "Pick any colour on any page and send it straight into Palette Studio.",
  },
];

const PRO_TIP_LINKS = [
  { label: "All pro tips", href: "/pro-tips" },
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
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

const toolLinks = LIVE_TOOLS.filter((tool) => tool.href).map((tool) => ({
  label: tool.name.trim(),
  href: tool.href,
}));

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

function FooterGroup({ title, links, note }) {
  return (
    <nav aria-label={title}>
      <h3 className="text-[10px] font-bold uppercase tracking-[0.42em] text-white/40">{title}</h3>
      <ul className="mt-6 space-y-3">
        {links.map((link) => (
          <li key={`${title}-${link.label}`}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-2 text-[13px] font-medium text-white/60 transition hover:text-[#a8c48a]"
            >
              {link.label}
              <span className="h-px w-0 bg-[#a8c48a] transition-all group-hover:w-5" />
            </Link>
          </li>
        ))}
      </ul>
      {note ? <p className="mt-5 text-[11px] leading-5 text-white/35">{note}</p> : null}
    </nav>
  );
}

export default function Footer({ recentPosts = [] }) {
  const year = new Date().getFullYear();
  const posts = Array.isArray(recentPosts) ? recentPosts.slice(0, 3) : [];

  return (
    <footer className="relative z-10 overflow-hidden bg-[#0e0d0b] text-[#f4f1ea]">
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[72rem] -translate-x-1/2 rounded-full bg-[#8fa878]/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
        {/* ---------------------------------------------- call to action */}
        <div className="grid gap-8 border-b border-white/10 pb-12 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.42em] text-[#a8c48a]">
              Useful tools, without the drag
            </p>
            <h2 className="mt-5 max-w-2xl font-heading text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[0.94] text-[#f7f4ee]">
              Open the toolkit.
              <span className="block italic text-[#a8c48a]">Close the tabs.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-6 text-white/60">
              Ten free browser tools for image, colour, security and developer work — and the three people reach for
              most, right here.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tools"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#a8c48a] px-6 text-sm font-bold text-[#0e0d0b] transition hover:-translate-y-0.5 hover:bg-[#f4f1ea]"
            >
              Explore all {toolLinks.length} tools
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pro-tips"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-6 text-sm font-bold text-[#f4f1ea] transition hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
            >
              Read Pro Tips
              <Sparkles className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* ---------------------------------------------- the three we lead with */}
        <ul className="mt-10 grid gap-3 sm:grid-cols-3">
          {primaryTools.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={tool.href}
                className="group flex h-full items-center gap-4 rounded-2xl bg-white/[0.05] p-4 transition hover:-translate-y-0.5 hover:bg-white/[0.09]"
              >
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white/10">
                  <Image src={tool.image} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-black uppercase tracking-[0.22em] text-[#a8c48a]">
                    {tool.tag}
                  </span>
                  <span className="mt-1 block text-sm font-bold text-[#f7f4ee]">{tool.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-white/50">{tool.role}</span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/25 transition group-hover:translate-x-0.5 group-hover:text-[#a8c48a]" />
              </Link>
            </li>
          ))}
        </ul>

        {/* ---------------------------------------------- extensions, in progress */}
        <div className="mt-8 grid gap-6 rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6 sm:p-8 lg:grid-cols-[1fr_1.35fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#a8c48a]/15 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-[#a8c48a]">
              <Puzzle className="h-3.5 w-3.5" />
              In progress
            </span>
            <h3 className="mt-4 font-heading text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.05] text-[#f7f4ee]">
              Two browser extensions are in the build.
            </h3>
            <p className="mt-3 text-sm leading-6 text-white/60">
              They are being written right now and are not published yet — nothing to install today, no waitlist, no
              email capture.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {EXTENSIONS.map((extension) => (
              <li key={extension.name} className="rounded-2xl bg-white/[0.05] p-5">
                <p className="text-sm font-bold text-[#f7f4ee]">{extension.name}</p>
                <p className="mt-2 text-xs leading-5 text-white/55">{extension.body}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#a8c48a]">
                  <Clock3 className="h-3.5 w-3.5" />
                  In development
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------------------------------------------- directory */}
        <div className="mt-14 grid gap-12 lg:grid-cols-[1.15fr_2fr]">
          <div className="max-w-xs">
            <Link href="/" className="inline-flex items-center gap-3" aria-label={`${SITE_NAME} home`}>
              <Image src="/logo.png" alt={SITE_NAME} width={176} height={48} className="h-10 w-auto" />
            </Link>
            <p className="mt-5 text-sm leading-6 text-white/60">
              One platform for the modern web workflow - practical tools and pro tips for creators and developers.
            </p>
            <p className="mt-3 text-xs leading-5 text-white/40">{SITE_BRAND_NOTE}</p>
            <a
              href={`mailto:${SITE_EMAIL}`}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#a8c48a] transition hover:opacity-80"
            >
              <Mail className="h-4 w-4" />
              {SITE_EMAIL}
            </a>
            <div className="mt-6 grid gap-2">
              {["Browser-first where possible", "No signup for core tools", "FileDrops up to 5 GB"].map((item) => (
                <span key={item} className="inline-flex items-center gap-2 text-xs font-semibold text-white/60">
                  <Check className="h-4 w-4 text-[#a8c48a]" />
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-3 text-[#a8c48a]">
              {SITE_SOCIAL_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-label={`ColorMind.space on ${item.label}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#f4f1ea] transition hover:-translate-y-0.5 hover:bg-[#a8c48a] hover:text-[#0e0d0b]"
                  rel="me noopener noreferrer"
                  target="_blank"
                >
                  {SOCIAL_ICONS[item.label]}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <FooterGroup title="Tools" links={toolLinks} />

            <FooterGroup title="Pro Tips" links={PRO_TIP_LINKS} note="Practical notes on Next.js, React, CSS, WordPress and speed." />

            <nav aria-label="From the blog">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.42em] text-white/40">From the blog</h3>
              {posts.length ? (
                <ul className="mt-6 space-y-4">
                  {posts.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className="group block">
                        <span className="block text-[13px] font-medium leading-5 text-white/60 transition group-hover:text-[#a8c48a]">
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
                <p className="mt-6 text-[13px] leading-5 text-white/45">
                  Guides on image weight, colour systems and shipping faster pages.
                </p>
              )}
              <Link
                href="/blog"
                className="group mt-5 inline-flex items-center gap-2 text-[13px] font-bold text-[#a8c48a] transition hover:opacity-80"
              >
                All posts
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </Link>
            </nav>

            <FooterGroup title="Company" links={COMPANY_LINKS} />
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
          <p>
            Browser extensions for the password Vault and a colour picker are in development and not yet published.
          </p>
          <p>
            Contact: <a href={`mailto:${SITE_EMAIL}`}>send email</a>.
          </p>
        </address>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#a8c48a]" />
            &copy; {year} {SITE_NAME}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/blog" className="transition hover:text-[#f4f1ea]">
              Blog
            </Link>
            <Link href="/pro-tips" className="transition hover:text-[#f4f1ea]">
              Pro Tips
            </Link>
            <Link href="/privacy" className="transition hover:text-[#f4f1ea]">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-[#f4f1ea]">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
