import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#040915]/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-zinc-400 md:flex-row md:items-center md:justify-between md:px-6">
        <p>
          Copyright {year} {SITE_NAME}. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="hover:text-zinc-200">
            Home
          </Link>
          <Link href="/tools" className="hover:text-zinc-200">
            Tools
          </Link>
          <Link href="/blog" className="hover:text-zinc-200">
            Blog
          </Link>
        </div>
      </div>
    </footer>
  );
}
