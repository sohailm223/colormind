"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { MoveUpRight } from "lucide-react";
import { toolWorkflows } from "@/data/toolWorkflows";
import { Kicker, SHELL } from "./EditorialPrimitives";

/*
 * Feature details for the homepage's flagship tools, including the CSS
 * Gradient Generator.
 *
 * Two things decide how this is built:
 *
 * 1. Search engines only ever see what is in the HTML. Each panel below is
 *    rendered into the markup on every request — the inactive
 *    ones are hidden with the `hidden` attribute, never withheld from the
 *    document. Nothing here is composed on click, so the copy for all three
 *    tools is indexable from the first byte. Hiding a panel is a visual
 *    choice; it is not allowed to be a content choice.
 *
 * 2. Every claim is checked against the code before it goes in. Five features
 *    in the source data turned out not to exist, including "Password Protected
 *    Links" on FileDrops and "Passphrase Generation" on the password
 *    generator; the tool pages carry this same data, so those claims are
 *    corrected at the source in data/toolWorkflows.js rather than patched
 *    around here. The figures that remain are the enforced ones — 10 MB per
 *    image, 20 images at a time, 5 GB per file, a 512 MB ZIP ceiling.
 */

const TABS = [
  {
    key: "gradientGenerator",
    slug: "gradient-generator",
    label: "Gradient Generator",
    href: "/tools/gradient-generator",
    blurb: "Create, animate and export CSS gradients in your browser.",
  },
  {
    key: "imageOptimizer",
    slug: "image-optimizer",
    label: "Image Optimizer",
    href: "/tools/image-optimizer",
    blurb: "A free image compressor for PNG, JPG, WebP and AVIF.",
  },
  {
    key: "fileSharing",
    slug: "filedrops",
    label: "FileDrops",
    href: "/tools/filedrops",
    blurb: "File sharing that ends when the link expires.",
  },
  {
    key: "passwordGenerator",
    slug: "password-generator",
    label: "Password Generator",
    href: "/tools/password-generator",
    blurb: "Strong passwords, built and measured in your browser.",
  },
];

export default function ToolFeatures() {
  const [activeKey, setActiveKey] = useState(TABS[0].key);
  const tabRefs = useRef([]);

  const onKeyDown = (event) => {
    const index = TABS.findIndex((tab) => tab.key === activeKey);
    let next = null;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = TABS.length - 1;
    if (next === null) return;
    event.preventDefault();
    setActiveKey(TABS[next].key);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="features"
      className="v2-section relative z-[1] isolate scroll-mt-28 overflow-hidden bg-[radial-gradient(circle_at_15%_20%,rgba(93,106,74,0.48),transparent_34%),radial-gradient(circle_at_82%_70%,rgba(64,75,52,0.42),transparent_38%),linear-gradient(120deg,#050605_0%,#20241c_38%,#030403_68%,#303829_100%)] text-[var(--v2-paper)]"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-40 -top-48 -z-10 h-[34rem] w-[34rem] animate-pulse rounded-full bg-[#778460]/20 blur-[90px] motion-reduce:animate-none" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-56 left-[12%] -z-10 h-[32rem] w-[32rem] animate-pulse rounded-full bg-[#4d583e]/30 blur-[90px] [animation-delay:-1.5s] [animation-duration:5s] motion-reduce:animate-none" />
      <div className={`${SHELL} relative z-10`}>
        <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
          <div>
            <Kicker className="text-[#aab493]">Every tool, feature by feature</Kicker>
            <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[var(--v2-paper)]">
              A closer look at the tools that get the work done.
            </h2>
          </div>
          <p className="max-w-[48ch] text-[15.5px] leading-[1.9] text-white/65 lg:pb-2">
            See how the Gradient Generator, image compressor, file sharing and password tools work —
            with practical details and the limits that matter before you start.
          </p>
        </div>

        <div role="tablist" aria-label="Tool features" className="grid gap-2 pb-5 sm:grid-cols-2 lg:grid-cols-4">
          {TABS.map((tab, index) => {
            const selected = tab.key === activeKey;
            return (
              <button
                key={tab.key}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`features-tab-${tab.slug}`}
                aria-selected={selected}
                aria-controls={`features-panel-${tab.slug}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveKey(tab.key)}
                onKeyDown={onKeyDown}
                className={`group flex min-h-14 items-center gap-3 rounded-[0.9rem] px-4 py-3 text-left transition duration-200 ${
                  selected
                    ? "bg-[#778460] text-white shadow-[0_16px_35px_-24px_rgba(0,0,0,0.8)]"
                    : "bg-white/[0.055] text-white/60 hover:-translate-y-0.5 hover:bg-white/[0.1] hover:text-white"
                }`}
              >
                {/* <span className={`font-highlight text-[10px] tracking-[0.18em] ${selected ? "text-[#20241c]" : "opacity-45"}`}>
                  0{index + 1}
                </span> */}
                <span className="text-[14px] font-semibold">{tab.label}</span>
                <span aria-hidden="true" className={`ml-auto transition-transform ${selected ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`}>
                  ↗
                </span>
              </button>
            );
          })}
        </div>

        {TABS.map((tab) => {
          const workflow = toolWorkflows[tab.key];
          if (!workflow) return null;
          const selected = tab.key === activeKey;
          return (
            <div
              key={tab.key}
              role="tabpanel"
              id={`features-panel-${tab.slug}`}
              aria-labelledby={`features-tab-${tab.slug}`}
              hidden={!selected}
              className="focus-visible:outline-none"
            >
              <div className="relative py-8 text-[var(--v2-paper)] lg:py-12">
                <div className="grid w-full gap-9 lg:grid-cols-[minmax(15rem,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
                  <div className="flex flex-col items-start lg:pr-4">
                    <span className="font-highlight text-[10px] uppercase tracking-[0.24em] text-[color-mix(in_srgb,var(--v2-accent)_45%,var(--v2-paper))]">
                      Selected workflow
                    </span>
                    <h3 className="mt-5 max-w-[9ch] font-heading text-[clamp(2.5rem,5vw,4.8rem)] font-normal italic leading-[0.83] tracking-[-0.055em] text-[var(--v2-paper)]">
                      {tab.label}
                    </h3>
                    <p className="mt-5 max-w-[38ch] text-[14px] leading-[1.75] text-[color-mix(in_srgb,var(--v2-paper)_68%,transparent)]">
                      {workflow.description}
                    </p>
                    <Link
                      href={tab.href}
                      className="mt-7 inline-flex min-h-12 shrink-0 items-center gap-4 rounded-full bg-[var(--v2-paper)] px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--v2-ink)] transition-[gap,background-color,color,transform] hover:-translate-y-0.5 hover:gap-6 hover:bg-[var(--v2-accent)] hover:text-white"
                    >
                      Open tool <MoveUpRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <ul className="grid gap-2 sm:grid-cols-2">
                  {workflow.features.map((feature) => {
                    const Icon = feature.icon;
                    return (
                      <li key={feature.title} className="group relative flex min-h-[8.5rem] gap-4 overflow-hidden rounded-[1.35rem_0.35rem_1.35rem_0.35rem] bg-white/[0.055] p-4 transition-[background-color,transform] duration-300 after:absolute after:right-0 after:top-0 after:h-[18px] after:w-[18px] after:bg-[#778460]/50 after:content-[''] after:[clip-path:polygon(0_0,100%_100%,0_100%)] hover:-translate-y-1 hover:bg-white/[0.1] sm:p-5">
                        <span className="mt-0.5 shrink-0 text-[color-mix(in_srgb,var(--v2-accent)_55%,var(--v2-paper))] transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110">
                          {Icon ? <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" /> : null}
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-heading text-[1.08rem] font-normal leading-5 text-[var(--v2-paper)]">
                            {feature.title}
                          </h4>
                          <p className="mt-2 text-[13.5px] leading-[1.65] text-[color-mix(in_srgb,var(--v2-paper)_62%,transparent)]">{feature.description}</p>
                        </div>
                      </li>
                    );
                  })}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
