"use client";

/*
 * The bottom tab bar — the site's app chrome on phones.
 *
 * Every route gets the same four destinations in the same order as the desktop
 * nav (Tools · FileDrops · Blog · Pro Tips), so switching between a tool, the
 * blog and the tips section works the way it does in an installed app: the bar
 * never moves, the current tab is always lit, and the targets are thumb-sized.
 *
 * The bar sits above the browser's own chrome on a notched phone: the padding
 * adds env(safe-area-inset-bottom) so nothing lands under the home indicator.
 * It is hidden from md up, and on the full-screen surfaces (studio, auth) that
 * belong to another product.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Grid2X2, Lightbulb, Send } from "lucide-react";

export const APP_TABS = [
  { label: "Tools", href: "/tools", Icon: Grid2X2 },
  { label: "FileDrops", href: "/tools/filedrops", Icon: Send },
  { label: "Blog", href: "/blog", Icon: BookOpen },
  { label: "Pro Tips", href: "/pro-tips", Icon: Lightbulb },
];

/* Full-screen surfaces that own the whole viewport. */
const SUPPRESSED = [/^\/studio/, /^\/login/, /^\/signup/, /^\/reset-password/, /^\/profile/];

export function useAppTabBar(pathname) {
  if (!pathname) return false;
  return !SUPPRESSED.some((pattern) => pattern.test(pathname));
}

function isCurrent(pathname, href) {
  if (href === "/tools") {
    /* Tools stays lit for every tool, but hands over to FileDrops — which is
       its own tab — while that tool is open. */
    return pathname === "/tools" || (pathname.startsWith("/tools/") && !pathname.startsWith("/tools/filedrops"));
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppTabBar({ pathname: pathnameProp }) {
  const routerPathname = usePathname();
  const pathname = pathnameProp || routerPathname || "";

  return (
    <nav
      aria-label="Primary"
      className="app-tabbar fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-1.5 backdrop-blur-xl md:hidden"
    >
      <ul className="m-0 flex list-none items-stretch justify-around p-0">
        {APP_TABS.map(({ label, href, Icon }) => {
          const active = isCurrent(pathname, href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  active ? "text-primary" : "text-slate-500 active:bg-slate-900/[0.04]"
                }`}
              >
                <span
                  className={`grid h-7 w-14 place-items-center rounded-full transition-colors ${
                    active ? "bg-primary/12 text-primary" : "text-slate-500"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 2} />
                </span>
                <span className="leading-none">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
