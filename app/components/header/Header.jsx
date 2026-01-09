"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, User, Menu as MenuIcon, ChevronDown, Sparkles, ArrowRight } from "lucide-react";

import { useIsMobile } from "@/hooks/use-mobile";
import { MENU } from "@/data/menu";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";

const STICKY_OFFSET = 120;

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
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY || window.pageYOffset;
          setIsSticky(y > STICKY_OFFSET);
          ticking = false;
        });
        ticking = true;
      }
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
        className={`left-0 w-full pt-2 transition-all duration-300 ${
          isSticky
            ? "fixed top-0  "
            : "absolute top-0 bg-transparent"
        } z-[60]`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo left */}
            <div className="flex items-end  gap-3">
              <Link href="/" aria-label="Home">
                <span className="inline-flex items-center group">
                  <Image src="/icon.png" alt="Logo" width={60} height={34} className="object-contain transition-opacity group-hover:opacity-80" />
                </span>
              </Link>

              <span>|</span> <span className="font-heading font-light leading-relaxed">Image Optimize</span>
            </div>

            {/* Desktop nav */}
            <nav className={`hidden  md:flex items-center gap-1 border-2 rounded-[45px] border-[#ffffff1d]  py-0 px-4 ${
               isSticky
            ? " backdrop-blur-xl "
            : ""
            }`}>
              {MENU.map((m) => {
                if (m.type === "dropdown") {
                  // Tools dropdown with creative dark styling
                  return (
                    <DropdownMenu key={m.label} modal={false}>
                      <DropdownMenuTrigger asChild>
                        <button className="group relative px-4 py-2 rounded-lg text-sm font-semibold text-zinc-300 hover:text-white transition-all duration-200  flex items-center gap-1.5  data-[state=open]:text-white">
                          {m.label}
                          <ChevronDown strokeWidth={3} size={16} className="  group-hover:opacity-100 transition-all duration-200 group-hover:translate-y-0.5 group-data-[state=open]:rotate-180" />
                          
                        </button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent
                        side="bottom"
                        align="start"
                        sideOffset={12}
                        className="w-[440px] p-1.5 bg-zinc-900/98 backdrop-blur-2xl border-none border-white rounded-2xl shadow-2xl shadow-black/40 z-[9999] animate-in fade-in-0 zoom-in-95 duration-200"
                      >
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 pointer-events-none" />
                        
                        <div className="grid grid-cols-1 gap-1 relative z-10">
                          {m.items?.map((it, idx) => {
                            // Get icon component from lucide-react if specified
                            const IconComponent = it.icon;
                            
                            return (
                              <DropdownMenuItem asChild key={it.href} className="p-0 rounded-xl focus:bg-transparent">
                                <Link href={it.href} className="group/item relative block p-4 rounded-xl hover:bg-gradient-to-br hover:from-zinc-800/60 hover:to-zinc-800/40 transition-all duration-200 overflow-hidden">
                                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-blue-500/0 group-hover/item:from-blue-500/10 group-hover/item:via-purple-500/5 group-hover/item:to-blue-500/10 transition-all duration-300 opacity-0 group-hover/item:opacity-100" />
                                  
                                  <div className="flex items-start gap-3 relative z-10">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-900 group-hover/item:from-blue-500/20 group-hover/item:to-purple-500/20 flex items-center justify-center transition-all duration-200 group-hover/item:scale-110 border border-zinc-700/50 group-hover/item:border-blue-500/30">
                                      {IconComponent ? (
                                        <IconComponent size={18} className="text-blue-400 group-hover/item:text-blue-300 transition-colors" />
                                      ) : (
                                        <div className="w-5 h-5 rounded bg-gradient-to-br from-blue-400/80 to-purple-400/80 group-hover/item:from-blue-400 group-hover/item:to-purple-400 transition-all duration-200" />
                                      )}
                                    </div>
                                    
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-2 mb-1">
                                        <div className="text-sm font-bold text-zinc-100 group-hover/item:text-white transition-colors">
                                          {it.title}
                                        </div>
                                        <ArrowRight size={14} className="text-zinc-600 group-hover/item:text-blue-400 transition-all duration-200 opacity-0 group-hover/item:opacity-100 group-hover/item:translate-x-1" />
                                      </div>
                                      <div className="text-xs text-zinc-400 group-hover/item:text-zinc-300 transition-colors leading-relaxed">
                                        {it.desc}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-200" />
                                </Link>
                              </DropdownMenuItem>
                            );
                          })}
                        </div>

                        <div className="mt-2 pt-2 px-2 border-t border-zinc-800/50">
                          <Link href="/tools" className="group/all flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-purple-500/10 transition-all duration-200">
                            <span className="text-sm font-semibold text-zinc-400 group-hover/all:text-zinc-100 transition-colors">
                              Browse all tools
                            </span>
                            <ArrowRight size={16} className="text-zinc-600 group-hover/all:text-blue-400 transition-all duration-200 group-hover/all:translate-x-1" />
                          </Link>
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  );
                }

                // regular nav items with creative hover
                return (
                  <Link key={m.label} href={m.href || "#"}>
                    <span className="group relative px-4 py-3 rounded-lg  font-semibold text-zinc-300 hover:text-white transition-all duration-200 inline-block">
                      {m.label}
                      <div className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-0 group-hover:w-8 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 transition-all duration-300 rounded-full" />
                    </span>
                  </Link>
                );
              })}

              {/* Search with glow effect */}
              <button type="button" aria-label="Search" className="group relative ml-2 p-2.5 rounded-lg  text-zinc-300 hover:text-white transition-all duration-200">
                <Search size={16} className="relative z-10" />
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/20 group-hover:to-purple-500/20 transition-all duration-300" />
              </button>

              {/* Profile with gradient ring */}
              <Link href="#">
                <span className="group relative ml-2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 hover:from-zinc-800 hover:to-zinc-800 transition-all duration-200 border border-zinc-700/50 hover:border-blue-500/30 hover:scale-105">
                  <User size={18} className="text-zinc-300 group-hover:text-white transition-colors relative z-10" />
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/20 group-hover:to-purple-500/20 transition-all duration-300" />
                </span>
              </Link>
            </nav>

            {/* Mobile: search + sheet */}
            <div className="flex md:hidden items-center gap-2">
              <button type="button" aria-label="Search" className="p-2 rounded-md text-zinc-200 hover:text-white">
                <Search size={18} />
              </button>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" className="p-2 rounded-md h-10 w-10 flex items-center justify-center" aria-label="Open menu">
                    <MenuIcon size={20} className="text-zinc-200" />
                  </Button>
                </SheetTrigger>

                <SheetContent side="right" className="bg-zinc-900/98 p-6 w-[320px]">
                  <div className="flex items-center justify-between mb-6">
                    <Link href="/">
                      <span className="inline-flex items-center">
                        <Image src="/logo.svg" alt="Logo" width={100} height={28} />
                      </span>
                    </Link>
                    <Link href="#">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/3">
                        <User size={18} className="text-white" />
                      </span>
                    </Link>
                  </div>

                  <div className="flex flex-col gap-2">
                    {/* Tools inside sheet */}
                    {MENU.map((m) => {
                      if (m.type === "dropdown") {
                        return (
                          <div key={m.label} className="mb-3">
                            <div className="text-sm font-semibold text-zinc-200 mb-2">{m.label}</div>
                            <div className="grid grid-cols-1 gap-2">
                              {m.items?.map((it) => (
                                <Link key={it.href} href={it.href}>
                                  <span className="flex items-center gap-3 p-2 rounded-md ">
                                    <div>
                                      <div className="text-sm font-semibold text-zinc-100">{it.title}</div>
                                      <div className="text-xs text-zinc-400">{it.desc}</div>
                                    </div>
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <Link key={m.label} href={m.href || "#"}>
                          <span className="block px-3 py-3 rounded-md text-sm font-medium text-zinc-200 hover:bg-white/3">
                            {m.label}
                          </span>
                        </Link>
                      );
                    })}

                    <div className="mt-4">
                      <Link href="#">
                        <span className="block w-full text-center px-4 py-2 rounded-md bg-white/6 text-white font-semibold hover:bg-white/8">
                          Browse all tools
                        </span>
                      </Link>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}