import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import {
  FORMAT_LABELS,
  FORMAT_NOTES,
  PRIORITY_CONVERSION_CONTENT,
  pairFaqs,
  pairNotes,
  siblingConversions,
} from "@/lib/imageConversions";

/* ------------------------------------------------------------------ *
 * The guidance under each converter page.
 *
 * Before this, every conversion page rendered the same body with one generic
 * headline, which made them near-duplicate pages competing with each other.
 * Everything here is derived from the pair being viewed: what changes, what
 * survives, what it costs in size, plus links to the sibling conversions.
 *
 * The dark box is the page's single reserved surface, matching the note pages.
 * ------------------------------------------------------------------ */

const pad = (value) => String(value).padStart(2, "0");

export default function ConversionGuide({ inputFormat, outputFormat }) {
  const inputLabel = FORMAT_LABELS[inputFormat];
  const outputLabel = FORMAT_LABELS[outputFormat];
  const notes = pairNotes(inputFormat, outputFormat);
  const faqs = pairFaqs(inputFormat, outputFormat);
  const siblings = siblingConversions(inputFormat, outputFormat);
  const priorityContent = PRIORITY_CONVERSION_CONTENT[`${inputFormat}-to-${outputFormat}`];

  const rows = [
    {
      label: `${inputLabel} today`,
      value: FORMAT_NOTES[inputFormat].kind,
      text: FORMAT_NOTES[inputFormat].summary,
    },
    {
      label: `${outputLabel} after`,
      value: FORMAT_NOTES[outputFormat].kind,
      text: FORMAT_NOTES[outputFormat].summary,
    },
    {
      label: "Transparency",
      value: FORMAT_NOTES[outputFormat].transparency.startsWith("None")
        ? "Flattened"
        : "Kept",
      text: FORMAT_NOTES[outputFormat].transparency,
    },
  ];

  return (
    <section className="bg-[#fbfaf7] px-5 pb-20 pt-4 text-slate-950 md:px-8">
      <div className="mx-auto w-full max-w-6xl">
        {/* ------------------------------------------------------- the facts */}
        <div className="grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
          <div>
            <p className="font-highlight text-[15px] uppercase tracking-[0.24em] text-[var(--nk-primary-ink,#5f6b55)]">
              Format guide
            </p>
            <h2 className="mt-5 max-w-[20ch] font-heading text-[clamp(1.9rem,3.4vw,2.8rem)] font-normal leading-[1.05] tracking-[-0.02em]">
              {inputLabel} to {outputLabel}, in practice.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              Same picture, different container. Here is what actually changes when you move{" "}
              {inputLabel} to {outputLabel} — quality, transparency, animation and file size.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] p-6 text-[#f6f3ee] md:p-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--nk-primary,#6c7960)] opacity-40 blur-3xl"
            />
            <ol className="relative space-y-6">
              {notes.map((note, index) => (
                <li key={note} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3">
                  <span
                    aria-hidden="true"
                    className="font-highlight text-[15px] leading-7 text-[#b6c5a4]"
                  >
                    {pad(index + 1)}
                  </span>
                  <p className="text-[15px] leading-7 text-[#f6f3ee]/85">{note}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* ------------------------------------------------------ spec sheet */}
        <dl className="grid gap-8 py-12 sm:grid-cols-3">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
                {row.label}
              </dt>
              <dd className="mt-3">
                <span className="block font-heading text-xl leading-tight">{row.value}</span>
                <span className="mt-2 block text-[15px] leading-7 text-slate-600">{row.text}</span>
              </dd>
            </div>
          ))}
        </dl>

        {priorityContent && (
          <div className="grid gap-8 border-t border-slate-200 py-12 md:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-normal">Why convert {inputLabel} to {outputLabel}?</h2>
              <p className="mt-4 text-[15px] leading-7 text-slate-600">{priorityContent.why}</p>
            </div>
            <div>
              <h2 className="font-heading text-2xl font-normal">Common uses for {outputLabel} files</h2>
              <p className="mt-4 text-[15px] leading-7 text-slate-600">{priorityContent.useCases}</p>
              <p className="mt-4 text-[15px] leading-7 text-slate-600">
                Add your {inputLabel} images above, keep {outputLabel} selected, then download each completed result or the finished batch.
              </p>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ faq */}
        <div className="py-8">
          <ToolFaqAccordion
            faqs={faqs}
            layout="article"
            eyebrow={null}
            title={`${inputLabel} to ${outputLabel} FAQs`}
          />
        </div>

        {/* --------------------------------------------------------- siblings */}
        <div className="pt-10">
          <h2 className="font-highlight text-[15px] uppercase tracking-[0.24em] text-slate-500">
            Other conversions
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {siblings.map((pair) => {
              const [from, to] = pair.split("-to-");
              return (
                <li key={pair}>
                  <Link
                    href={`/tools/image-converter/${pair}`}
                    className="group inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--nk-primary,#6c7960)_10%,#fbfaf7)] px-4 py-2 font-highlight text-[15px] uppercase tracking-[0.14em] text-[var(--nk-primary-ink,#5f6b55)] transition-colors hover:bg-[color-mix(in_srgb,var(--nk-primary,#6c7960)_20%,#fbfaf7)]"
                  >
                    {FORMAT_LABELS[from]} to {FORMAT_LABELS[to]}
                    <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-[15px] leading-7 text-slate-500">
            Choose another format in the{" "}
            <Link
              href="/tools/image-converter"
              className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
            >
              main image converter
            </Link>{" "}
            or prepare this result for a CMS. The{" "}
            <Link
              href="/tools/image-optimizer"
              className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
            >
              image optimizer
            </Link>{" "}
            compresses {outputLabel} further, and the{" "}
            <Link
              href="/tools/image-resizer"
              className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
            >
              resizer
            </Link>{" "}
            fixes the dimensions first.
          </p>
        </div>
      </div>
    </section>
  );
}
