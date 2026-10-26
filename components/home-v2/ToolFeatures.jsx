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
    <section id="features" className="v2-section relative z-[1] scroll-mt-28">
      <div className={SHELL}>
        <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
          <div>
            <Kicker>Every tool, feature by feature</Kicker>
            <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
              A closer look at the tools that get the work done.
            </h2>
          </div>
          <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">
            See how the Gradient Generator, image compressor, file sharing and password tools work —
            with practical details and the limits that matter before you start.
          </p>
        </div>

        <div role="tablist" aria-label="Tool features" className="flex flex-wrap gap-2 pb-6">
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
                className={`rounded-full px-5 py-2.5 text-[13px] font-semibold transition ${
                  selected
                    ? "bg-[var(--v2-ink)] text-[var(--v2-paper)]"
                    : "bg-[color-mix(in_srgb,var(--v2-ink)_7%,transparent)] text-[color-mix(in_srgb,var(--v2-ink)_70%,transparent)] hover:bg-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)]"
                }`}
              >
                {tab.label}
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
              <div className="rounded-[1.5rem] bg-[color-mix(in_srgb,var(--v2-ink)_4%,transparent)] p-6 sm:p-9">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-[52ch]">
                    <h3 className="font-heading text-[clamp(1.4rem,2.6vw,2rem)] font-normal leading-[1.1] tracking-[-0.02em] text-[color:var(--v2-ink)]">
                      {tab.label}
                    </h3>
                    <p className="v2-muted mt-2 text-[15px] leading-[1.75]">{workflow.description}</p>
                  </div>
                  <Link
                    href={tab.href}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--v2-ink)] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--v2-paper)] transition hover:bg-[var(--v2-accent)]"
                  >
                    Open tool <MoveUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <ul className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                  {workflow.features.map((feature) => {
                    const Icon = feature.icon;
                    return (
                      <li key={feature.title} className="flex gap-3">
                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--v2-accent)_16%,transparent)] text-[var(--v2-accent)]">
                          {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-[14px] font-semibold leading-5 text-[color:var(--v2-ink)]">
                            {feature.title}
                          </h4>
                          <p className="v2-muted mt-1 text-[13px] leading-[1.6]">{feature.description}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
