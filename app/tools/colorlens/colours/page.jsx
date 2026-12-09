import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";

import { NAMED_COLOURS, bestTextColour, hexToRgb, makeColourSlug, rgbToHsl } from "@/lib/colorLens";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";
import { THEME, mono, label } from "@/lib/designTokens";
import { getToolOgImage } from "@/lib/toolOgImages";

/* ------------------------------------------------------------------ *
 * The colour index — every recognised colour name on one page.
 *
 * 111 of the 147 colour detail pages had no inbound link from anywhere on the
 * site and none were in the sitemap, so search engines had no route to them.
 * This page is that route: one crawlable list of links (the atlas dots and the
 * swatch racks), plus search and filters.
 *
 * Pure server component, no client JS: search, source and family filters live in
 * the URL (?q=&source=&family=), so every filtered view is shareable and indexable.
 * ------------------------------------------------------------------ */

const TOTAL = NAMED_COLOURS.length;
const SOURCE_COUNTS = NAMED_COLOURS.reduce((acc, c) => ({ ...acc, [c.source]: (acc[c.source] || 0) + 1 }), {});
const CSS_COUNT = SOURCE_COUNTS["CSS named colours"] || 0;
const XKCD_COUNT = SOURCE_COUNTS["XKCD colour survey"] || 0;
const CURATED_COUNT = SOURCE_COUNTS["Curated colour collection"] || 0;
const ogImage = getToolOgImage("colorlens", "PixHolm colour index");

export const metadata = {
  title: "Colour Names with HEX Codes — Full List",
  description: `Explore ${TOTAL} colour names: ${CSS_COUNT} CSS named colours, ${XKCD_COUNT} XKCD survey colours and ${CURATED_COUNT} curated colours, with HEX, RGB, HSL and CMYK codes.`,
  keywords: [
    "colour names list",
    "css named colours",
    "hex colour list",
    "colour names with hex codes",
    "xkcd colour survey",
    "colour chart",
  ],
  alternates: { canonical: `${SITE_URL}/color/colors` },
  openGraph: {
    title: "Colour Names with HEX Codes — Full List | PixHolm",
    description: `Browse all ${TOTAL} recognised colour names with hex codes, closest matches, contrast guidance and palettes.`,
    url: "/color/colors",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Colour Names with HEX Codes — Full List | PixHolm",
    description: `All ${TOTAL} recognised colour names with hex codes and palettes.`,
    images: [ogImage.url],
  },
};

/* ============================ data ============================ */

const SOURCES = [
  ["css", "CSS keyword", "CSS named colours"],
  ["xkcd", "XKCD survey", "XKCD colour survey"],
  ["curated", "Curated", "Curated colour collection"],
];

const FAMILIES = [
  ["reds", "Reds & pinks", "#c9347f"],
  ["oranges", "Oranges & browns", "#c4562a"],
  ["yellows", "Yellows", "#a67c00"],
  ["greens", "Greens", "#4d6330"],
  ["blues", "Blues", "#2a55b0"],
  ["purples", "Purples & violets", "#5b3fb0"],
  ["neutrals", "Neutrals", "#5d6350"],
];

function familyOf({ h, s, l }) {
  if (s < 10 || l <= 3 || l >= 98) return "neutrals";
  if (h < 15 || h >= 320) return "reds";
  if (h < 45) return "oranges";
  if (h < 70) return "yellows";
  if (h < 165) return "greens";
  if (h < 255) return "blues";
  return "purples";
}

const ALL = NAMED_COLOURS.map((c) => {
  const hsl = rgbToHsl(hexToRgb(c.hex));
  const src = (SOURCES.find(([, , full]) => full === c.source) || ["other"])[0];
  return {
    ...c,
    hex: String(c.hex).toUpperCase(),
    slug: makeColourSlug(c.name),
    hsl,
    family: familyOf(hsl),
    src,
    text: bestTextColour(c.hex),
  };
});

/* atlas geometry (percent of the plot) and the label-collision box (pixels) */
const PLOT_W = 1096;
const PLOT_H = 440;

function placeOnAtlas(list) {
  let neutralIndex = 0;
  return list.map((c) => {
    const neutral = c.family === "neutrals";
    const x = neutral ? 1.5 + (neutralIndex++ % 4) * 1.6 : 9 + (c.hsl.h / 360) * 90;
    const y = 4 + (1 - c.hsl.l / 100) * 92;
    return { ...c, x, y };
  });
}

/* greedy label placement: label as many dots as fit without overlapping each other */
function pickLabels(points) {
  const boxes = [];
  const labelled = new Map();
  const dots = points.map((p) => [(p.x / 100) * PLOT_W, (p.y / 100) * PLOT_H]);
  const overlap = (a, b) => !(a[0] + a[2] < b[0] || b[0] + b[2] < a[0] || a[1] + a[3] < b[1] || b[1] + b[3] < a[1]);

  const order = points.map((_, i) => i).sort((a, b) => (points[a].src !== "xkcd") - (points[b].src !== "xkcd") || a - b);
  order.forEach((i) => {
    const p = points[i];
    const width = p.name.length * 6.6 + 12;
    const [px, py] = dots[i];
    for (const side of ["right", "left"]) {
      const box = side === "right" ? [px + 14, py - 9, width, 18] : [px - 14 - width, py - 9, width, 18];
      if (box[0] < 0 || box[0] + box[2] > PLOT_W) continue;
      if (boxes.some((b) => overlap(box, b))) continue;
      if (dots.some(([dx, dy], j) => j !== i && dx > box[0] - 6 && dx < box[0] + box[2] + 6 && dy > box[1] - 6 && dy < box[1] + box[3] + 6)) continue;
      boxes.push(box);
      labelled.set(i, side);
      break;
    }
  });
  return labelled;
}

const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

const str = (value) => (typeof value === "string" ? value : "");

/* ============================ page ============================ */

export default async function ColourIndexPage({ searchParams }) {
  const params = (await searchParams) || {};
  const q = str(params.q).trim();
  const source = SOURCES.some(([key]) => key === str(params.source)) ? str(params.source) : "all";
  const family = FAMILIES.some(([key]) => key === str(params.family)) ? str(params.family) : "all";

  const href = (next = {}) => {
    const merged = { q, source, family, ...next };
    const qs = new URLSearchParams();
    if (merged.q) qs.set("q", merged.q);
    if (merged.source !== "all") qs.set("source", merged.source);
    if (merged.family !== "all") qs.set("family", merged.family);
    const text = qs.toString();
    return text ? `/color/colors?${text}` : "/color/colors";
  };

  const needle = q.toLowerCase();
  const visible = ALL.filter(
    (c) =>
      (source === "all" || c.src === source) &&
      (family === "all" || c.family === family) &&
      (!needle || `${c.name} ${c.hex} ${c.source}`.toLowerCase().includes(needle)),
  );
  const filtering = Boolean(q) || source !== "all" || family !== "all";

  const points = placeOnAtlas(visible);
  const labels = pickLabels(points);

  const groups = FAMILIES.map(([key, name, color]) => ({ key, name, color, colours: visible.filter((c) => c.family === key) })).filter((g) => g.colours.length);

  const pageUrl = `${SITE_URL}/color/colors`;
  const itemListSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: "Colour names with HEX codes",
        description: metadata.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${pageUrl}#colour-list` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#colour-list`,
        name: "Colour names with HEX codes",
        numberOfItems: TOTAL,
        itemListElement: ALL.slice(0, 50).map((colour, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `${colour.name} (${colour.hex})`,
          url: `${SITE_URL}/color/colors/${colour.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
          { "@type": "ListItem", position: 3, name: "Color Name Finder", item: `${SITE_URL}/color/color-name-finder` },
          { "@type": "ListItem", position: 4, name: "Named Colors", item: pageUrl },
        ],
      },
    ],
  };

  const chip = (active) =>
    `${mono} inline-flex min-h-11 items-center rounded-full border px-4 text-xs transition-colors ${
      active
        ? "border-[var(--d-ink)] bg-[var(--d-ink)] text-[#f6f4ee]"
        : "border-[var(--d-line)] text-[var(--d-muted)] hover:border-[var(--d-accent-line)] hover:text-[var(--d-ink)]"
    }`;

  return (
    <main className="font-sans text-[var(--d-text)]" style={{ ...THEME, background: "var(--d-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }} />

      {/* -------------------------------------------------------- hero */}
      <section className="bg-gradient-to-b from-[#eceee0] to-[var(--d-bg)] px-5 pb-10 pt-10 sm:px-6 md:px-8">
        <div className="mx-auto w-full max-w-[72.5rem]">
          <nav aria-label="Breadcrumb" className={`${mono} mb-8 text-[13px] text-[var(--d-muted)]`}>
            <Link href="/tools" className="hover:text-[var(--d-ink)]">tools</Link> /{" "}
            <Link href="/color/color-name-finder" className="hover:text-[var(--d-ink)]">color-name-finder</Link> /{" "}
            <span className="text-[var(--d-ink)]">colours</span>
          </nav>

          <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <div>
              <p className={label}>$ ls colour-names/</p>
              <h1 className="mt-3.5 font-heading text-[clamp(2.75rem,6vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-[var(--d-ink)]">
                Browse named colours — with the source included.
              </h1>
              <p className="mb-6 mt-5 max-w-[35rem] text-lg leading-8 text-[#4a4e3e]">
                Explore {CSS_COUNT} CSS keywords, {XKCD_COUNT} survey names and {CURATED_COUNT} curated colours on one map. Open any name for HEX, RGB, HSL, CMYK,
                the five closest matches and ready-made palettes, or enter any HEX in the finder for its closest named match.
              </p>

              <form action="/color/colors" method="get" role="search">
                {source !== "all" ? <input type="hidden" name="source" value={source} /> : null}
                {family !== "all" ? <input type="hidden" name="family" value={family} /> : null}
                <label className="flex min-h-16 items-center gap-2.5 rounded-xl border border-[#cfd4bb] bg-white py-1.5 pl-[18px] pr-1.5 font-mono text-[15px] text-[var(--d-muted)] shadow-[0_18px_40px_-28px_rgba(40,45,25,0.4)] focus-within:border-[var(--d-accent-line)]">
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="sr-only">Search colours</span>
                  <input
                    type="search"
                    name="q"
                    defaultValue={q}
                    placeholder="search colour names, HEX or source"
                    className="min-h-11 min-w-0 flex-1 bg-transparent text-[var(--d-text)] outline-none placeholder:text-[var(--d-muted)]"
                  />
                  <button type="submit" className="min-h-12 rounded-lg bg-[var(--d-ink)] px-5 font-mono text-[13px] text-[#f6f4ee] hover:bg-[var(--d-accent)]">
                    search library →
                  </button>
                </label>
              </form>
            </div>

            {/* HEX finder paint chip (links to the finder) */}
            <div className="max-w-[21.25rem] rounded-[14px] bg-white p-3.5 pb-[18px] shadow-[0_40px_70px_-40px_rgba(29,32,22,0.55),0_2px_0_rgba(29,32,22,0.06)] lg:ml-auto lg:rotate-[2.2deg]">
              <div className="h-[150px] rounded-lg border border-black/10" style={{ background: "linear-gradient(90deg,#e0443e,#e8a93a,#f2e04a,#8fc74a,#3ec2b4,#4a6fe0,#a64fd4,#e0443e)" }} aria-hidden="true" />
              <p className={`${mono} mt-3.5 text-[11px] tracking-[0.1em] text-[var(--d-accent)]`}>HAVE A HEX? FIND ITS NAME</p>
              <p className="mt-1 text-sm leading-6 text-[var(--d-muted)]">The colour picker names any hex value, and the image colour picker pulls the palette out of a screenshot or photo.</p>
              <div className="mt-1 flex flex-wrap gap-x-5">
                <Link href="/color/color-picker" className={`${mono} inline-flex min-h-11 items-center text-xs text-[#3d4a28] hover:underline`}>colour picker →</Link>
                <Link href="/color/image-color-picker" className={`${mono} inline-flex min-h-11 items-center text-xs text-[#3d4a28] hover:underline`}>image picker →</Link>
              </div>
            </div>
          </div>

          {/* filters */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <Link href={href({ source: "all" })} aria-current={source === "all" ? "true" : undefined} className={chip(source === "all")}>All</Link>
            {SOURCES.map(([key, name]) => (
              <Link key={key} href={href({ source: key })} aria-current={source === key ? "true" : undefined} className={chip(source === key)}>{name}</Link>
            ))}
            <span aria-hidden="true" className="mx-1.5 h-6 w-px bg-[#cfd4bb]" />
            {FAMILIES.map(([key, name]) => (
              <Link key={key} href={href({ family: family === key ? "all" : key })} aria-current={family === key ? "true" : undefined} className={chip(family === key)}>{name}</Link>
            ))}
          </div>
          <p className={`${mono} mt-3.5 text-xs text-[var(--d-muted)]`} aria-live="polite">
            showing {visible.length} of {TOTAL} named colours · {CSS_COUNT} css keywords + {XKCD_COUNT} xkcd survey + {CURATED_COUNT} curated
            {filtering ? (
              <> · <Link href="/color/colors" className="text-[var(--d-accent)] underline underline-offset-4">clear filters</Link></>
            ) : null}
          </p>
        </div>
      </section>

      {visible.length === 0 ? (
        <section className="px-5 pb-24 pt-6 sm:px-6 md:px-8">
          <div className="mx-auto w-full max-w-[72.5rem] rounded-xl border border-[var(--d-line)] bg-white px-6 py-14 text-center">
            <p className={`${mono} text-sm text-[var(--d-accent)]`}>0 matches</p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--d-ink)]">No colour matched that search.</h2>
            <Link href="/color/colors" className={`${mono} mt-6 inline-flex min-h-11 items-center rounded-lg bg-[var(--d-ink)] px-5 text-xs text-[#f6f4ee] hover:bg-[var(--d-accent)]`}>show every colour</Link>
          </div>
        </section>
      ) : (
        <>
          {/* ------------------------------------------------ the atlas */}
          <section className="px-5 pb-6 pt-2 sm:px-6 md:px-8">
            <div className="mx-auto w-full max-w-[72.5rem]">
              <div className="mb-[18px] flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className={`${label} mb-2`}>// the colour atlas</p>
                  <h2 className="font-heading text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] text-[var(--d-ink)]">Every name has a place.</h2>
                </div>
                <p className={`${mono} flex flex-wrap gap-x-[18px] gap-y-1 text-xs text-[var(--d-muted)]`}>
                  <span><i className="mr-1.5 inline-block h-[11px] w-[11px] rounded-full bg-[#4a6fe0] align-[-1px]" />css keyword</span>
                  <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#4a6fe0]" />xkcd survey</span>
                  <span><i className="mr-1.5 inline-block h-[11px] w-[11px] rounded-[2px] bg-[#4a6fe0] align-[-1px]" />curated</span>
                  <span>x = hue · y = lightness</span>
                </p>
              </div>

              <div className="relative pl-0 md:pl-[52px]">
                <div aria-hidden="true" className={`${mono} absolute left-0 top-0 hidden h-[440px] w-[46px] text-[10px] text-[var(--d-muted)] md:block`}>
                  <span className="absolute right-2 top-[4%] -translate-y-1/2">light</span>
                  <span className="absolute right-2 top-1/2 -translate-y-1/2">mid</span>
                  <span className="absolute right-2 top-[96%] -translate-y-1/2">dark</span>
                </div>

                <div
                  role="group"
                  aria-label="Colour atlas: named colours by hue and lightness"
                  className="relative hidden h-[440px] overflow-hidden rounded-2xl border border-[var(--d-line)] md:block"
                  style={{
                    background:
                      "linear-gradient(180deg,rgba(255,255,255,.96) 0%,rgba(255,255,255,.55) 38%,rgba(255,255,255,0) 55%,rgba(20,22,16,.34) 100%),linear-gradient(90deg,#e0443e 9%,#e8d03a 24%,#8fc74a 33%,#3ec2b4 49%,#4a6fe0 66%,#a64fd4 83%,#e0443e 99%)",
                  }}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg,rgba(29,32,22,.07) 0 1px,transparent 1px 44px),repeating-linear-gradient(90deg,rgba(29,32,22,.07) 0 1px,transparent 1px 12.5%)" }} />
                  <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[8%] border-r border-dashed border-black/35 opacity-55" style={{ background: "linear-gradient(180deg,#fff,#9a9a9a 55%,#111)" }} />
                  <span aria-hidden="true" className={`${mono} absolute bottom-2 left-1.5 rotate-180 text-[10px] tracking-[0.1em] text-white [writing-mode:vertical-rl]`}>NEUTRALS</span>

                  {points.map((c, index) => {
                    const side = labels.get(index);
                    const diamond = c.src === "xkcd";
                    const square = c.src === "curated";
                    return (
                      <Link
                        key={c.slug}
                        href={`/color/colors/${c.slug}`}
                        aria-label={`${c.name} ${c.hex}`}
                        className="group absolute h-0 w-0 hover:z-30 focus-visible:z-30"
                        style={{ left: `${c.x.toFixed(2)}%`, top: `${c.y.toFixed(2)}%` }}
                      >
                        <i
                          className={`absolute border-2 border-white shadow-[0_2px_6px_rgba(29,32,22,0.35)] transition-transform motion-reduce:transition-none group-hover:scale-[1.7] group-focus-visible:scale-[1.7] ${
                            diamond
                              ? "-left-2 -top-2 h-4 w-4 rotate-45 rounded-[3px]"
                              : square
                                ? "-left-[9px] -top-[9px] h-[18px] w-[18px] rounded-[3px]"
                                : "-left-[9px] -top-[9px] h-[18px] w-[18px] rounded-full"
                          }`}
                          style={{ background: c.hex }}
                        />
                        {side ? (
                          <span className={`${mono} absolute -top-[9px] whitespace-nowrap rounded-[5px] bg-white/80 px-1.5 text-[11px] leading-[18px] text-[var(--d-ink)] ${side === "right" ? "left-3.5" : "right-3.5"}`}>
                            {c.name.toLowerCase()}
                          </span>
                        ) : null}
                        <span className={`${mono} pointer-events-none absolute left-1/2 top-5 z-40 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[var(--d-ink)] px-3 py-2 text-[11px] leading-5 text-[#f6f4ee] group-hover:block group-focus-visible:block`}>
                          {c.name} · {c.hex}<br />
                          {c.src} · hue {c.hsl.h}° · light {c.hsl.l}%
                        </span>
                      </Link>
                    );
                  })}
                </div>

                <div aria-hidden="true" className={`${mono} relative mt-1.5 hidden h-[22px] text-[11px] text-[var(--d-muted)] md:block`}>
                  <span className="absolute -translate-x-1/2" style={{ left: "4%" }}>neutral</span>
                  {[0, 60, 120, 180, 240, 300, 360].map((d) => (
                    <span key={d} className="absolute -translate-x-1/2" style={{ left: `${9 + (d / 360) * 90}%` }}>{d}°</span>
                  ))}
                </div>
              </div>
              <p className={`${mono} mt-3 text-xs text-[var(--d-muted)]`}>
                {visible.length} {visible.length === 1 ? "colour" : "colours"} plotted · hover a dot, click to open its page
              </p>
            </div>
          </section>

          {/* ------------------------------------------------ the swatch rack */}
          <section className="px-5 pb-24 pt-2 sm:px-6 md:px-8">
            <div className="mx-auto w-full max-w-[72.5rem]">
              <p className={`${label} mt-9`}>// the swatch rack</p>
              <h2 className="mt-2 font-heading text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] text-[var(--d-ink)]">…or flip through by family.</h2>

              {groups.map((group) => (
                <div key={group.key} className="mt-11">
                  <div className="mb-3.5 flex items-center gap-3">
                    <span aria-hidden="true" className="inline-block h-[11px] w-[11px] rounded-full" style={{ background: group.color }} />
                    <h3 className="font-heading text-[1.75rem] font-extrabold leading-tight text-[var(--d-ink)]">{group.name}</h3>
                    <span className={`${mono} ml-auto text-xs text-[var(--d-muted)]`}>{group.colours.length} {group.colours.length === 1 ? "colour" : "colours"}</span>
                  </div>

                  <div className="space-y-1">
                    {chunk(group.colours, 12).map((row, rowIndex) => (
                      <ul key={rowIndex} className="flex flex-wrap gap-1 md:h-[230px] md:flex-nowrap">
                        {row.map((c) => (
                          <li key={c.slug} className="flex min-h-[110px] flex-[1_1_30%] md:min-h-0 md:flex-1 md:transition-[flex] md:duration-300 md:hover:flex-[3.6] md:focus-within:flex-[3.6] motion-reduce:transition-none">
                            <Link
                              href={`/color/colors/${c.slug}`}
                              style={{ background: c.hex, color: c.text }}
                              className="group relative flex w-full items-end justify-start overflow-hidden rounded-[10px] p-3.5 shadow-[inset_0_0_0_1px_rgba(29,32,22,0.1)] md:justify-center md:px-0"
                            >
                              <span className="hidden font-heading text-base font-bold [writing-mode:vertical-rl] md:block md:rotate-180 md:group-hover:hidden md:group-focus-visible:hidden">{c.name}</span>
                              <span className="flex flex-col gap-0.5 md:absolute md:bottom-3.5 md:left-3.5 md:hidden md:group-hover:flex md:group-focus-visible:flex">
                                <b className="font-heading text-[19px] leading-[1.1] md:text-[21px] md:whitespace-nowrap">{c.name}</b>
                                <span className={`${mono} text-[11.5px] opacity-90`}>{c.hex}</span>
                                <span className={`${mono} text-[11.5px] opacity-90`}>{c.src}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                        {row.length < 12
                          ? Array.from({ length: 12 - row.length }).map((_, i) => <li key={`fill-${i}`} aria-hidden="true" className="hidden md:block md:flex-1" />)
                          : null}
                      </ul>
                    ))}
                  </div>
                </div>
              ))}

              <p className="mt-14 max-w-[40rem] text-[15px] leading-7 text-[var(--d-muted)]">
                Need a shade that is not on the list? The{" "}
                <Link href="/color/color-picker" className="text-[#3d4a28] underline decoration-dotted underline-offset-4 hover:text-[var(--d-ink)]">colour picker</Link>{" "}
                names any hex value, and the{" "}
                <Link href="/color/image-color-picker" className="text-[#3d4a28] underline decoration-dotted underline-offset-4 hover:text-[var(--d-ink)]">image colour picker</Link>{" "}
                pulls the palette out of a screenshot or photo.{" "}
                <Link href="/color/color-contrast-checker" className="inline-flex items-center gap-1 text-[#3d4a28] underline decoration-dotted underline-offset-4 hover:text-[var(--d-ink)]">
                  Check contrast <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </p>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
