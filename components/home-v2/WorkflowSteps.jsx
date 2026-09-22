"use client";

import { useState } from "react";
import Link from "next/link";
import { Numeral } from "./EditorialPrimitives";

export const WORKFLOW_STEPS = [
  {
    numeral: "01",
    title: "Bring the file in",
    summary: "Drag an image, paste a link, or type a hex value.",
    body: "The optimiser, resizer and converter read the file straight into the tab. It never leaves your machine, which is why a 40 MB photograph compresses as fast as a small icon — there is no upload queue in the way.",
    href: "/tools/image-optimizer",
    cta: "Open the optimiser",
  },
  {
    numeral: "02",
    title: "Tune it against the real thing",
    summary: "Compare the before and after, then keep the smaller one.",
    body: "Every image tool puts the original beside the result so you can judge the trade instead of trusting a number. Palette Studio and ColorLens work the same way: the swatch you are looking at is rendered live, with its contrast ratio already measured.",
    href: "/tools/palette-studio",
    cta: "Try Palette Studio",
  },
  {
    numeral: "03",
    title: "Take it with you",
    summary: "Download, export tokens, or hand off a link.",
    body: "Ships as PNG, JPG, WebP or AVIF; colours export as CSS variables, Tailwind config or SCSS; a FileDrop becomes an expiring link with a download limit. Whatever you made, it leaves in the format your project already speaks.",
    href: "/tools/filedrops",
    cta: "Send a FileDrop",
  },
];

export default function WorkflowSteps() {
  const [active, setActive] = useState(0);

  return (
    <ol className="mt-8">
      {WORKFLOW_STEPS.map((step, index) => {
        const isActive = index === active;
        return (
          <li key={step.numeral} className="border-b border-[#151310]/10 first:border-t first:border-[#151310]/10">
            <h3>
              <button
                type="button"
                onClick={() => setActive(isActive ? -1 : index)}
                aria-expanded={isActive}
                className="group flex w-full items-baseline gap-5 py-5 text-left"
              >
                <Numeral className={isActive ? "text-[#5d6a4a]" : ""}>{step.numeral}</Numeral>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block font-heading text-[clamp(1.35rem,2.4vw,1.85rem)] leading-tight transition-colors ${
                      isActive ? "text-[#5d6a4a]" : "text-[#151310] group-hover:text-[#5d6a4a]"
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="mt-1 block text-[14px] leading-6 text-[#4a453d]">{step.summary}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 font-heading text-[20px] text-[#6b6459] transition-transform duration-300 ${
                    isActive ? "rotate-45" : "group-hover:translate-x-0.5"
                  }`}
                >
                  +
                </span>
              </button>
            </h3>
            <div
              className="grid overflow-hidden transition-[grid-template-rows] duration-500 ease-out"
              style={{ gridTemplateRows: isActive ? "1fr" : "0fr" }}
            >
              <div className="min-h-0">
                <div className="pb-6 pl-0 md:pl-[3.2rem]">
                  <p className="max-w-[58ch] text-[15px] leading-[1.85] text-[#4a453d]">{step.body}</p>
                  <Link
                    href={step.href}
                    className="mt-4 inline-flex items-center gap-2 font-highlight text-[11px] uppercase tracking-[0.18em] text-[#151310] underline decoration-[#151310]/25 underline-offset-4 transition hover:text-[#5d6a4a]"
                  >
                    {step.cta}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
