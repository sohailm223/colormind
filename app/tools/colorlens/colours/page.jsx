import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";

import { NAMED_COLOURS, makeColourSlug } from "@/lib/colorLens";
import { SITE_URL } from "@/lib/site";

/* ------------------------------------------------------------------ *
 * The colour index — every recognised colour name on one page.
 *
 * 111 of the 147 colour detail pages had no inbound link from anywhere on the
 * site and none were in the sitemap, so search engines had no route to them.
 * This page is that route: one crawlable list, grouped by source, plus the
 * colour search box at the top.
 * ------------------------------------------------------------------ */

export const metadata = {
  title: "Colour Names with HEX Codes — Full List",
  description:
    "Every colour name ColorMind recognises: CSS named colours and XKCD survey colours with HEX, RGB, HSL and CMYK codes, closest matches and palettes for each.",
  keywords: [
    "colour names list",
    "css named colours",
    "hex colour list",
    "colour names with hex codes",
    "xkcd colour survey",
    "colour chart",
  ],
  alternates: { canonical: `${SITE_URL}/tools/colorlens/colours` },
  openGraph: {
    title: "Colour Names with HEX Codes — Full List | ColorMind",
    description:
      "Browse all 147 recognised colour names with hex codes, closest matches, contrast guidance and palettes.",
    url: "/tools/colorlens/colours",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorMind colour index" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Colour Names with HEX Codes — Full List | ColorMind",
    description: "All 147 recognised colour names with hex codes and palettes.",
    images: ["/og-main.png"],
  },
};

const SOURCE_ORDER = ["CSS named colours", "XKCD colour survey"];

export default function ColourIndexPage() {
  const bySource = SOURCE_ORDER.map((source) => ({
    source,
    colours: NAMED_COLOURS.filter((colour) => colour.source === source),
  })).filter((group) => group.colours.length);

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Colour names with HEX codes",
    numberOfItems: NAMED_COLOURS.length,
    itemListElement: NAMED_COLOURS.slice(0, 50).map((colour, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${colour.name} (${colour.hex})`,
      url: `${SITE_URL}/tools/colorlens/colours/${makeColourSlug(colour.name)}`,
    })),
  };

  return (
    <main
      className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32"
      style={{
        "--nk-ink": "#151310",
        "--nk-primary": "#6c7960",
        "--nk-primary-ink": "color-mix(in_srgb,var(--nk-primary)_80%,var(--nk-ink))",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      {/* ---------------------------------------------------- readout strip */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 md:px-6">
        <Link
          href="/tools/colorlens"
          className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-[var(--nk-primary-ink)]"
        >
          ← ColorLens
        </Link>
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[var(--nk-primary-ink)]">
          {NAMED_COLOURS.length} recognised names
        </p>
      </div>

      {/* ---------------------------------------------------------- masthead */}
      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <h1 className="max-w-[24ch] font-heading text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.0] tracking-[-0.03em]">
            Every colour name, with its codes.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
            Two sources: the 137 CSS named colours every browser understands, and ten XKCD survey
            colours that describe everyday shades. Open any name for HEX, RGB, HSL, CMYK, the five
            closest matches and ready-made palettes.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/tools/colorlens/discover"
              className="inline-flex items-center gap-2 rounded-full bg-[#151310] px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#f6f3ee] transition-colors hover:bg-[color-mix(in_srgb,var(--nk-primary)_70%,#151310)]"
            >
              <Search className="h-3.5 w-3.5" />
              Search by name or hex
            </Link>
            <Link
              href="/tools/colorlens/contrast-checker"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-slate-700 transition-colors hover:bg-[color-mix(in_srgb,var(--nk-primary)_12%,#fbfaf7)]"
            >
              Check contrast
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ index */}
      <section className="px-4 pb-20 pt-14 md:px-6">
        <div className="mx-auto w-full max-w-6xl space-y-14">
          {bySource.map((group) => (
            <div key={group.source}>
              <h2 className="flex flex-wrap items-baseline gap-x-4 font-highlight text-[10.5px] uppercase tracking-[0.24em] text-slate-500">
                {group.source}
                <span className="text-slate-400">{String(group.colours.length).padStart(3, "0")}</span>
              </h2>

              <ul className="mt-8 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                {group.colours.map((colour) => (
                  <li key={colour.name}>
                    <Link
                      href={`/tools/colorlens/colours/${makeColourSlug(colour.name)}`}
                      className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[color-mix(in_srgb,var(--nk-primary)_10%,#fbfaf7)]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 rounded-full ring-1 ring-inset ring-black/10"
                        style={{ backgroundColor: colour.hex }}
                      />
                      <span className="min-w-0 flex-1 truncate text-[15px] text-slate-800 group-hover:text-[var(--nk-primary-ink)]">
                        {colour.name}
                      </span>
                      <span className="font-highlight text-[10.5px] uppercase tracking-[0.12em] text-slate-400">
                        {colour.hex}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p className="max-w-3xl text-sm leading-7 text-slate-500">
            Need a shade that is not on the list? The{" "}
            <Link
              href="/tools/colorlens/picker"
              className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
            >
              colour picker
            </Link>{" "}
            names any hex value, and the{" "}
            <Link
              href="/tools/colorlens/image-picker"
              className="underline decoration-dotted underline-offset-4 hover:text-slate-950"
            >
              image colour picker
            </Link>{" "}
            pulls the palette out of a screenshot or photo.
          </p>
        </div>
      </section>
    </main>
  );
}
