import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SITE_EMAIL, SITE_NAME } from "@/lib/site";

const footerGroups = [
  {
    title: "Tools",
    links: [
      { label: "Image Optimizer", href: "/tools/image-optimizer" },
      { label: "Password Generator", href: "/tools/password-generator" },
      { label: "Color Palette", href: "/tools?category=generators" },
      { label: "Image Resizer", href: "/tools/image-resizer" },
      { label: "FileDrops Beta", href: "/tools/filedrops" },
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
      { label: "Changelog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
        <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S.02 4.88.02 3.5 1.13 1 2.5 1s2.48 1.12 2.48 2.5ZM.35 8h4.3v15H.35V8Zm7.15 0h4.12v2.05h.06c.57-1.08 1.98-2.22 4.07-2.22 4.36 0 5.16 2.87 5.16 6.6V23h-4.3v-7.6c0-1.81-.03-4.14-2.52-4.14-2.53 0-2.92 1.97-2.92 4V23H7.5V8Z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
        <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8Zm8.7 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
      </svg>
    ),
  },
  {
    label: "Pinterest",
    href: "https://www.pinterest.com",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
        <path d="M12.14 1.5C6.33 1.5 3.3 5.52 3.3 9.9c0 2.04 1.14 4.58 2.96 5.39.28.13.43.07.5-.2.05-.2.3-1.2.42-1.66.04-.15.02-.28-.1-.43-.6-.73-1.08-2.06-1.08-3.3 0-3.07 2.33-6.04 6.3-6.04 3.43 0 5.83 2.34 5.83 5.68 0 3.77-1.9 6.38-4.38 6.38-1.36 0-2.38-1.13-2.05-2.51.39-1.65 1.14-3.43 1.14-4.62 0-1.07-.57-1.95-1.76-1.95-1.4 0-2.52 1.45-2.52 3.38 0 1.23.42 2.07.42 2.07s-1.38 5.84-1.64 6.93c-.28 1.2-.17 2.88-.05 3.98.03.3.4.4.56.14.57-.86 1.5-2.3 1.8-3.45.16-.63.84-3.19.84-3.19.44.84 1.72 1.54 3.08 1.54 4.05 0 6.97-3.73 6.97-8.37 0-4.44-3.63-7.78-8.4-7.78Z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-200 bg-[#f6f3ee] text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-16">
        <div>
          <div className="grid gap-10 md:grid-cols-[0.9fr_1fr] md:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
                Newsletter
              </p>
              <h2 className="mt-5 text-5xl font-medium leading-[0.95] text-slate-950 md:text-6xl">
                One pro tip,
                <span className="block italic text-slate-500">every week.</span>
              </h2>
            </div>

            <form className="flex items-center gap-4 border-b border-slate-300 pb-3 md:ml-auto md:w-full md:max-w-md">
              <label className="sr-only" htmlFor="footer-email">
                Email address
              </label>
              <input
                id="footer-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-primary"
              >
                Subscribe
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          <div className="mt-20 grid gap-12 md:grid-cols-[1.3fr_2fr]">
            <div className="max-w-xs">
              <Link href="/" className="inline-flex items-center gap-3" aria-label={`${SITE_NAME} home`}>
                <Image src="/logo.png" alt={SITE_NAME} width={176} height={48} className="h-10 w-auto" />
              </Link>
              <p className="mt-5 text-sm leading-6 text-slate-600">
                One platform for the modern web workflow - practical tools and pro tips for creators and developers.
              </p>
              <div className="mt-6 flex items-center gap-3 text-slate-500">
                {socialLinks.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-label={`ColorMind on ${item.label}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white"
                  >
                    {item.icon}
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
                  <ul className="mt-6 space-y-4">
                    {group.links.map((link) => (
                      <li key={`${group.title}-${link.label}`}>
                        <Link
                          href={link.href}
                          className="text-sm font-medium text-slate-600 transition hover:text-slate-950"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>

          <address
            className="mt-12 rounded-2xl bg-white/70 px-5 py-4 not-italic text-sm leading-7 text-slate-600"
            data-company="ColorMind.space"
            data-email={SITE_EMAIL}
            data-services="6"
          >
            <p className="font-semibold text-slate-950">
              Company: ColorMind.space; Email: {SITE_EMAIL}; Services: 6 tools.
            </p>
            <p className="mt-2">
              Service list: Image Optimizer, Image Resizer, Image Downloader, Image Converter, Password Generator, and FileDrops Beta.
            </p>
            <p className="mt-2">
              Contact:{" "}
              <a
                href={`mailto:${SITE_EMAIL}`}
                className="font-semibold text-primary transition hover:opacity-80"
              >
                send email
              </a>
              .
            </p>
          </address>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-slate-300/80 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {SITE_NAME}. All rights reserved.</p>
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
