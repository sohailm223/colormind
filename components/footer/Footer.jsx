import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { SITE_BRAND_NOTE, SITE_EMAIL, SITE_NAME, SITE_SOCIAL_LINKS } from "@/lib/site";

const footerGroups = [
  {
    title: "Tools",
    links: [
      { label: "Image Optimizer", href: "/tools/image-optimizer" },
      { label: "Image Resizer", href: "/tools/image-resizer" },
      { label: "Image Downloader", href: "/tools/image-downloader" },
      { label: "Image Converter", href: "/tools/image-converter/png-to-jpg" },
      { label: "Password Generator", href: "/tools/password-generator" },
      { label: "FileDrops Beta", href: "/tools/filedrops" },
      { label: "Code Diff Checker", href: "/tools/code-diff-checker" },
      { label: "ColorLens", href: "/tools/colorlens" },
      { label: "Palette Studio", href: "/tools/palette-studio" },
      { label: "Color Palette", href: "/tools/color-palette" },
    ],
  },
  {
    title: "Pro Tips",
    links: [
      { label: "Next.js", href: "/pro-tips" },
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
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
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

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 overflow-hidden bg-[#f6f3ee] text-slate-950">
      <div className="absolute inset-x-0 top-0 h-px bg-slate-200" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[72rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <div className="relative">
          {/* <div className="grid gap-8 border-b border-slate-300/80 pb-12 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.42em] text-primary">
                Useful tools, without the drag
              </p>
              <h2 className="mt-5 max-w-2xl font-heading text-[clamp(2.75rem,5vw,4.8rem)] leading-[0.92] text-slate-950">
                Open the toolkit.
                <span className="block italic text-primary">Close the tabs.</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/tools"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-slate-950"
              >
                Explore all tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pro-tips"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/35 bg-white/70 px-6 text-sm font-bold text-primary transition hover:-translate-y-0.5 hover:bg-white"
              >
                Read Pro Tips
                <Sparkles className="h-4 w-4" />
              </Link>
            </div>
          </div> */}

          <div className="mt-14 grid gap-12 md:grid-cols-[1.15fr_2fr]">
            <div className="max-w-xs">
              <Link href="/" className="inline-flex items-center gap-3" aria-label={`${SITE_NAME} home`}>
                <Image src="/logo.png" alt={SITE_NAME} width={176} height={48} className="h-10 w-auto" />
              </Link>
              <p className="mt-5 text-sm leading-6 text-slate-600">
                One platform for the modern web workflow - practical tools and pro tips for creators and developers.
              </p>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                {SITE_BRAND_NOTE}
              </p>
              <a
                href={`mailto:${SITE_EMAIL}`}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:opacity-80"
              >
                <Mail className="h-4 w-4" />
                {SITE_EMAIL}
              </a>
              <div className="mt-6 grid gap-2">
                {["Browser-first where possible", "No signup for core tools", "FileDrops up to 5 GB"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <Check className="h-4 w-4 text-primary" />
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-3 text-primary">
                {SITE_SOCIAL_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-label={`ColorMind.space on ${item.label}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white transition hover:-translate-y-0.5 hover:bg-primary hover:text-white"
                    rel="me noopener noreferrer"
                    target="_blank"
                  >
                    {SOCIAL_ICONS[item.label]}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid gap-10 sm:grid-cols-3">
              {footerGroups.map((group) => (
                <nav key={group.title} aria-label={group.title}>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
                    {group.title}
                  </h3>
                  <ul className="mt-6 space-y-3">
                    {group.links.map((link) => (
                      <li key={`${group.title}-${link.label}`}>
                        <Link
                          href={link.href}
                          className="group inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-primary"
                        >
                          {link.label}
                          <span className="h-px w-0 bg-primary transition-all group-hover:w-5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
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
              Contact: <a href={`mailto:${SITE_EMAIL}`}>send email</a>.
            </p>
          </address>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-slate-300/80 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            &copy; {year} {SITE_NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition hover:text-slate-950">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-slate-950">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
