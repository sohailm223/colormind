"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

export default function ToolFaqAccordion({ faqs = [], title = "Everything you need to know.", layout = "split", eyebrow = "Questions, answered" }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!faqs.length) return null;

  const accordion = (
    <div className={layout === "article" ? "mt-8" : "md:p-6"}>
      <div className="space-y-2">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          const number = String(index + 1).padStart(2, "0");

          return (
            <div
              key={faq.question}
              className={`rounded-2xl transition-colors ${isOpen ? "bg-primary/[0.05]" : "hover:bg-primary/[0.03]"}`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
                aria-expanded={isOpen}
                className={`grid w-full grid-cols-[42px_minmax(0,1fr)_28px] items-start gap-3 px-1 py-6 text-left transition duration-300 md:grid-cols-[52px_minmax(0,1fr)_32px] md:gap-5 md:px-3 ${isOpen ? "text-primary" : "text-slate-950 hover:text-primary"}`}
              >
                <span className="pt-1 font-highlight text-[15px] text-primary/70">{number}</span>
                <span>
                  <span className="block font-heading text-[25px] font-normal leading-[1.12] text-current">
                    {faq.question}
                  </span>
                  <span className={`grid transition-all duration-300 ${isOpen ? "mt-4 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`}>
                    <span className="overflow-hidden">
                      <span className="block max-w-2xl text-base leading-8 text-slate-600">{faq.answer}</span>
                    </span>
                  </span>
                </span>
                <span className={`text-3xl font-light leading-none transition-transform duration-300 ${isOpen ? "rotate-45 text-primary" : "text-slate-400"}`}>
                  +
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (layout === "article") {
    return (
      <section className="mt-24">
        <div>
          {eyebrow && <p className="inline-flex rounded-full bg-primary/10 px-4 py-2 font-highlight text-[15px] uppercase tracking-[0.2em] text-primary">{eyebrow}</p>}
          <h2 className={`${eyebrow ? "mt-4" : ""} max-w-2xl font-heading text-[33px] leading-[1.05] text-slate-950`}>{title}</h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            Clear answers for choosing, converting, and publishing the right image format.
          </p>
        </div>
        {accordion}
      </section>
    );
  }

  return (
    <div className="mt-20 overflow-hidden px-0 py-4 md:py-8">
      <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
        <div className="relative min-h-[420px] overflow-hidden px-2 py-4 md:px-4 lg:sticky lg:top-10">
          <p className="inline-flex rounded-full border border-slate-900/70 bg-white px-5 py-2 text-[15px] font-semibold uppercase tracking-[0.34em] text-slate-950">Questions, answered</p>
          <h2 className="mt-8 max-w-lg font-heading text-5xl leading-[0.94] text-slate-950 md:text-6xl">{title}</h2>
          <p className="mt-7 max-w-md text-base leading-8 text-slate-600 md:text-lg">Quick answers to the most common questions about using this tool in real browser workflows.</p>
          <Link href="/contact" className="mt-8 inline-flex items-center gap-2 border-b border-slate-950 pb-1 text-[15px] font-semibold text-slate-950 transition hover:text-primary">
            Still need help? Contact us
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {accordion}
      </div>
    </div>
  );
}
