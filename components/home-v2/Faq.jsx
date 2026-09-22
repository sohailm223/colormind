"use client";

import { useState } from "react";
import { Numeral } from "./EditorialPrimitives";

/**
 * Questions & answers, laid out like a Q&A column rather than an accordion:
 * the left margin lists the questions, the right column holds the answer text,
 * so nothing is hidden from the reader or from a crawler.
 */
export default function Faq({ items = [] }) {
  const [active, setActive] = useState(0);

  if (!items.length) return null;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <ol className="space-y-0">
        {items.map((item, index) => {
          const isActive = index === active;
          return (
            <li key={item.question} className="border-b border-[#151310]/10 first:border-t first:border-[#151310]/10">
              <h3>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-pressed={isActive}
                  className="group flex w-full items-baseline gap-4 py-4 text-left"
                >
                  <Numeral className={isActive ? "text-[#5d6a4a]" : ""}>{String(index + 1).padStart(2, "0")}</Numeral>
                  <span
                    className={`font-heading text-[17.5px] leading-snug transition-colors lg:text-[18.5px] ${
                      isActive ? "text-[#5d6a4a]" : "text-[#151310] group-hover:text-[#5d6a4a]"
                    }`}
                  >
                    {item.question}
                  </span>
                </button>
              </h3>
            </li>
          );
        })}
      </ol>

      <div className="lg:pt-4">
        <div className="border-l-2 border-[#5d6a4a] pl-6">
          <span className="font-highlight text-[11px] uppercase tracking-[0.22em] text-[#6b6459]">
            Answer {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          <p className="mt-4 font-heading text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.2] text-[#151310]">
            {items[active].question}
          </p>
          <p className="mt-5 min-h-[13rem] max-w-[56ch] text-[15px] leading-[1.9] text-[#4a453d] lg:min-h-[11rem]">
            {items[active].answer}
          </p>
        </div>
      </div>
    </div>
  );
}
