"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Menu as MenuIcon } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { MENU } from "@/data/menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const STICKY_OFFSET = 90;

export default function Header() {
  const isMobile = useIsMobile();
  const headerRef = useRef(null);
  const [isSticky, setIsSticky] = useState(false);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!headerRef.current) return;
    setHeight(Math.ceil(headerRef.current.getBoundingClientRect().height));
    const ro = new ResizeObserver(() => {
      if (!headerRef.current) return;
      setHeight(Math.ceil(headerRef.current.getBoundingClientRect().height));
    });
    ro.observe(headerRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY || window.pageYOffset;
        setIsSticky(y > STICKY_OFFSET);
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div style={{ height: isSticky ? height : 0 }} aria-hidden="true" />
      <header
        ref={headerRef}
        className={`left-0 z-[70] w-full transition-all duration-300 ${
          isSticky ? "fixed top-0 pt-2" : "absolute top-0 pt-5"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div
            className={`flex h-16 items-center justify-between rounded-full border border-blue-300/20 px-4 md:px-5 ${
              isSticky
                ? "bg-[#030a17]/88 shadow-[0_12px_30px_rgba(2,10,26,0.55)] backdrop-blur-xl"
                : " backdrop-blur-md"
            }`}
          >
            <Link href="/" className="inline-flex items-center" aria-label="ColorMind home">
              <Image
                src="/logo.png"
                alt="ColorMind"
                width={176}
                height={48}
                className="h-13 w-auto md:h-13"
                priority
              />
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {MENU.map((m) => {
                if (m.type === "dropdown") {
                  return (
                    <DropdownMenu key={m.label} modal={false}>
                      <DropdownMenuTrigger asChild>
                        <button className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-blue-500/12 hover:text-blue-100">
                          {m.label}
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        side="bottom"
                        align="center"
                        sideOffset={10}
                        className="w-80 rounded-2xl border border-blue-300/20 bg-[#071124] p-2"
                      >
                        {m.items?.map((it) => (
                          <DropdownMenuItem asChild key={it.href} className="rounded-xl p-0 focus:bg-transparent">
                            <Link
                              href={it.href}
                              className="block rounded-xl px-4 py-3 transition hover:bg-blue-500/10"
                            >
                              <div className="text-sm font-semibold text-zinc-100">{it.title}</div>
                              <div className="mt-0.5 text-xs text-zinc-400">{it.desc}</div>
                            </Link>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  );
                }

                return (
                  <Link
                    key={m.label}
                    href={m.href || "/"}
                    className="rounded-full px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-blue-500/12 hover:text-blue-100"
                  >
                    {m.label}
                  </Link>
                );
              })}
            </nav>

            {!isMobile && (
              <Link
                href="/tools/image-optimizer"
                className="rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:from-blue-500 hover:to-blue-400"
              >
                Get Started
              </Link>
            )}

            {isMobile && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-10 w-10 rounded-full p-0 text-zinc-100 hover:bg-blue-500/12"
                    aria-label="Open menu"
                  >
                    <MenuIcon size={18} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[320px] border-blue-300/20 bg-[#040d1f] p-6">
                  <div className="mb-4 text-lg font-semibold text-white">Menu</div>
                  <div className="flex flex-col gap-2">
                    {MENU.map((m) => {
                      if (m.type === "dropdown") {
                        return (
                          <div key={m.label} className="rounded-xl border border-white/12 p-3">
                            <div className="mb-2 text-sm font-semibold text-zinc-100">{m.label}</div>
                            <div className="space-y-2">
                              {m.items?.map((it) => (
                                <Link
                                  key={it.href}
                                  href={it.href}
                                  className="block rounded-lg px-2 py-2 transition hover:bg-blue-500/10"
                                >
                                  <div className="text-sm text-zinc-200">{it.title}</div>
                                  <div className="text-xs text-zinc-400">{it.desc}</div>
                                </Link>
                              ))}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <Link
                          key={m.label}
                          href={m.href || "/"}
                          className="rounded-lg border border-white/12 px-3 py-2 text-sm text-zinc-200 transition hover:bg-blue-500/10"
                        >
                          {m.label}
                        </Link>
                      );
                    })}
                    <Link
                      href="/tools/image-optimizer"
                      className="mt-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-3 py-2 text-center text-sm font-semibold text-white"
                    >
                      Get Started
                    </Link>
                  </div>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
