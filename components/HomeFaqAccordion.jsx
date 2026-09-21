"use client";

import Link from "next/link";
import {
  ArrowRight,
  Headphones,
  HelpCircle,
  Mail,
  MessageCircle,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { SITE_EMAIL } from "@/lib/site";
import SectionHeading from "@/components/ui/section-heading";

const supportItems = [
  {
    title: "Fast & Easy",
    text: "Start in seconds. No learning curve.",
    icon: Zap,
  },
  {
    title: "Privacy First",
    text: "Local-first tools wherever possible.",
    icon: ShieldCheck,
  },
  {
    title: "Always Here",
    text: "Need help? We are one message away.",
    icon: Headphones,
  },
];

export default function HomeFaqAccordion({ faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!faqs.length) return null;

  return (
    <div className="mx-auto max-w-7xl rounded-xl bg-white/62 px-5 py-8 md:px-8 md:py-10 lg:px-10">
      <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
        <div className="relative overflow-hidden lg:sticky lg:top-24">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            icon={HelpCircle}
            title="Questions? {{We've got answers.}}"
            description="Everything you need to know about ColorMind tools, privacy, saved features, and getting help when a workflow needs a little extra care."
            descriptionClassName="mt-6 max-w-md leading-8"
          />

          <div className="mt-8 space-y-5">
            {supportItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="grid grid-cols-[52px_minmax(0,1fr)] gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-slate-950">{item.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-slate-600">{item.text}</span>
                  </span>
                </div>
              );
            })}
          </div>

          <Link
            href="/contact"
            className="mt-8 grid max-w-sm grid-cols-[54px_minmax(0,1fr)_20px] items-center gap-4 rounded-xl bg-[#f8f7f1] p-4 text-slate-950 transition hover:-translate-y-0.5 hover:bg-white"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-white">
              <MessageCircle className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold">Can&apos;t find what you need?</span>
              <span className="mt-1 block text-sm text-primary">Contact support</span>
            </span>
            <ArrowRight className="h-5 w-5 text-primary" />
          </Link>
        </div>

        <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          const number = String(index + 1).padStart(2, "0");

          return (
            <div key={faq.question}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
                aria-expanded={isOpen}
                className={`grid w-full grid-cols-[48px_minmax(0,1fr)_42px] items-start gap-4 rounded-xl px-4 py-5 text-left transition duration-300 md:grid-cols-[62px_minmax(0,1fr)_46px] md:px-5 ${
                  isOpen
                    ? "bg-[#f4f7ef]"
                    : "bg-white/70 hover:bg-[#fbfaf7]"
                }`}
              >
                <span className={`grid h-11 w-11 place-items-center rounded-xl text-sm font-black ${isOpen ? "bg-primary/10 text-primary" : "bg-[#f4f3ec] text-primary"}`}>
                  {number}
                </span>
                <span>
                  <span className="block pt-2 text-base font-bold leading-tight text-slate-950 md:text-lg">
                    {faq.question}
                  </span>
                  <span
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? "mt-5 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <span className="overflow-hidden">
                      <span className="block max-w-2xl text-sm leading-7 text-slate-600 md:text-base md:leading-8">
                        {faq.answer}
                      </span>
                    </span>
                  </span>
                </span>
                <span className={`grid h-11 w-11 place-items-center rounded-xl text-2xl font-light leading-none transition ${isOpen ? "bg-primary/10 text-primary" : "bg-[#f4f3ec] text-primary"}`}>
                  {isOpen ? "-" : "+"}
                </span>
              </button>
            </div>
          );
        })}
        </div>
      </div>

      <div className="mt-8 grid gap-4 rounded-xl bg-white/72 p-5 md:grid-cols-[1fr_1fr_1fr] md:items-center">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-primary">
            <Headphones className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-bold text-slate-950">Still have questions?</span>
            <span className="mt-1 block text-sm text-slate-600">Our support team can help.</span>
          </span>
        </div>
        <a href={`mailto:${SITE_EMAIL}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary">
          <Mail className="h-4 w-4" />
          {SITE_EMAIL}
        </a>
        <p className="text-sm text-slate-600 md:text-right">
          Response time <span className="font-bold text-primary">within 24 hours</span>
        </p>
      </div>
    </div>
  );
}
