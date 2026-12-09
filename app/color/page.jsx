import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";
import { COLOR_STUDIO_TOOLS } from "@/data/colorStudioTools";
import DevWindow from "@/components/ui/DevWindow";
import { THEME, mono, label } from "@/lib/designTokens";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/color`;
const title = "PixHolm Color Studio — Color Tools and Palettes";
const description = "Explore PixHolm Color Studio tools for colour names, picking, image palettes, contrast checks, palette generation and curated inspiration.";
const ogImage = getToolOgImage("colorlens", "PixHolm Color Studio");

export const metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl },
  openGraph: { title, description, url: canonicalUrl, images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

/* ============================ design data ============================ */

/*
  The tools are grouped into the three stages from the headline: find, check, build.
  A tool can set `stage` in COLOR_STUDIO_TOOLS; otherwise it is inferred from its name,
  so a newly added tool lands in "build" without any change here.
*/
const STAGES = [
  { key: "find", num: "01", tagline: "know the colour", color: "#1d6a82", tint: "#e1f1f5" },
  { key: "check", num: "02", tagline: "prove it works", color: "#9a5b12", tint: "#faeedb" },
  { key: "build", num: "03", tagline: "make something with it", color: "#5b3fb0", tint: "#ece8fa" },
];

function stageOf(tool) {
  if (STAGES.some((s) => s.key === tool.stage)) return tool.stage;
  if (/contrast|accessib|wcag/i.test(tool.name)) return "check";
  if (/name finder|picker|named|names|lookup/i.test(tool.name)) return "find";
  return "build";
}

/* short mono badge per tool (falls back to initials of the name) */
const BADGES = {
  "Color Name Finder": "nam",
  "Color Picker": "pick",
  "Image Color Picker": "img",
  "Named Colors": "names",
  "Color Contrast Checker": "ctr",
  "Color Palette Generator": "pal",
  "Image Palette Extractor": "ext",
  "Color Palette Library": "lib",
  "Color Mixer": "mix",
  "Multi Color Mixer": "mix",
};
const badgeFor = (name) =>
  BADGES[name] ||
  String(name)
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .toLowerCase()
    .slice(0, 3);

/* the palette shown in the hero preview (decorative, mirrors what Palette Studio produces) */
const HERO_PALETTE = ["#4F46E5", "#7C3AED", "#F97316", "#FEF3C7", "#111827"];

/* sample pairs for the contrast preview; the ratios are calculated, not typed */
const SAMPLES = [
  ["#111827", "#FEF3C7"],
  ["#FFFFFF", "#4F46E5"],
  ["#000000", "#F97316"],
  ["#FFFFFF", "#F97316"],
];

const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const grade = (r) => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA large" : "fail");
const readable = (hex) => (ratio(hex, "#111111") >= ratio(hex, "#FFFFFF") ? "#111111" : "#FFFFFF");

/* ============================ page ============================ */

export default function ColorStudioPage() {
  const studioSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#collection`,
        url: canonicalUrl,
        name: title,
        description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${canonicalUrl}#tool-list` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "ItemList",
        "@id": `${canonicalUrl}#tool-list`,
        name: "PixHolm Color Studio tools",
        numberOfItems: COLOR_STUDIO_TOOLS.length,
        itemListElement: COLOR_STUDIO_TOOLS.map(({ name, href }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          url: `${SITE_URL}${href}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Color Studio", item: canonicalUrl },
        ],
      },
    ],
  };

  const stages = STAGES.map((stage) => ({
    ...stage,
    tools: COLOR_STUDIO_TOOLS.filter((tool) => stageOf(tool) === stage.key),
  })).filter((stage) => stage.tools.length > 0);

  return (
    <main className="font-sans text-[var(--d-text)]" style={{ ...THEME, background: "var(--d-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(studioSchema) }} />

      {/* gentle float for the hero badges (off for reduced motion) */}
      <style>{`@keyframes pxFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@media (prefers-reduced-motion:no-preference){.px-float{animation:pxFloat 5s ease-in-out infinite}}`}</style>

      {/* -------------------------------------------------------- hero */}
      <section className="bg-gradient-to-b from-[#eceee0] to-[var(--d-bg)] px-4 pb-16 pt-28 sm:px-6 md:pt-32 lg:px-8">
        <div className="mx-auto grid w-full max-w-[72.5rem] items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-10">
          <div>
            <p className={label}>$ ls ~/colour-studio</p>
            <h1 className="mt-4 max-w-[17ch] font-heading text-[clamp(2.25rem,4.4vw,3.75rem)] font-extrabold leading-[1.06] tracking-[-0.035em] text-[var(--d-ink)]">
              Colour tools for finding, checking and building.
            </h1>
            <p className="mt-5 max-w-[32rem] text-base leading-7 text-[#4a4e3e] md:text-lg md:leading-8">
              Pick colours from images, identify recognised names, test accessible contrast, or turn an idea into a practical palette.
            </p>
            <p className={`${mono} mt-6 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#3d4a28]`}>
              <span>01 find</span><span>02 check</span><span>03 build</span>
            </p>
          </div>

          {/* decorative studio preview: a palette stage with floating find / check / build badges */}
          <div aria-hidden="true" className="relative mx-auto w-full max-w-[32rem] pb-8 lg:mx-0 lg:ml-auto lg:pl-6">
            <DevWindow title="palette-studio" aside="space = reroll" className="shadow-[0_40px_70px_-36px_rgba(29,32,22,0.5)] lg:rotate-[1.5deg]">
              <ul className="flex h-[250px] gap-1.5 p-2.5 sm:h-[310px]">
                {HERO_PALETTE.map((hex, index) => (
                  <li key={hex} className="flex flex-1 transition-[flex] duration-300 hover:flex-[1.9] motion-reduce:transition-none">
                    <span className="flex w-full flex-col justify-between rounded-2xl p-2" style={{ background: hex, color: readable(hex) }}>
                      <span className="flex items-center justify-between">
                        <span className={`${mono} text-[10px] font-bold opacity-80`}>0{index + 1}</span>
                        <Lock className="h-3.5 w-3.5 opacity-70" />
                      </span>
                      <span className={`${mono} text-[10px] font-bold sm:text-xs`}>{hex}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-2 border-t border-[var(--d-line)] bg-white px-3 py-2.5">
                <span className="h-2.5 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${HERO_PALETTE.join(",")})` }} />
                <span className={`${mono} text-[10px] text-[var(--d-muted)]`}>mix · 5 colours</span>
              </div>
            </DevWindow>

            {/* 02 check */}
            <div className="px-float absolute -bottom-1 left-0 hidden items-center gap-3 rounded-2xl border border-[var(--d-line)] bg-white px-3.5 py-2.5 shadow-[0_22px_40px_-24px_rgba(29,32,22,0.55)] sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg font-heading text-xl font-extrabold" style={{ background: HERO_PALETTE[3], color: HERO_PALETTE[4] }}>Aa</span>
              <span>
                <span className={`${mono} block text-[10px] tracking-[0.08em] text-[#9a5b12]`}>02 CHECK</span>
                <span className={`${mono} block text-sm font-bold text-[var(--d-ink)]`}>{ratio(HERO_PALETTE[4], HERO_PALETTE[3]).toFixed(1)}:1 · {grade(ratio(HERO_PALETTE[4], HERO_PALETTE[3]))}</span>
              </span>
            </div>

            {/* 01 find */}
            <div className="px-float absolute -top-4 right-0 hidden items-center gap-3 rounded-2xl border border-[var(--d-line)] bg-white px-3.5 py-2.5 shadow-[0_22px_40px_-24px_rgba(29,32,22,0.55)] sm:flex" style={{ animationDelay: "-2s" }}>
              <span className="h-9 w-9 rounded-full border border-black/10" style={{ background: HERO_PALETTE[1] }} />
              <span>
                <span className={`${mono} block text-[10px] tracking-[0.08em] text-[#1d6a82]`}>01 FIND</span>
                <span className={`${mono} block text-sm font-bold text-[var(--d-ink)]`}>{HERO_PALETTE[1]} → a name</span>
              </span>
            </div>

            {/* 03 build */}
            <div className="px-float absolute -bottom-1 right-2 hidden items-center gap-2.5 rounded-full border border-[var(--d-line)] bg-white py-2 pl-2 pr-4 shadow-[0_22px_40px_-24px_rgba(29,32,22,0.55)] md:flex" style={{ animationDelay: "-3.5s" }}>
              <span className="flex -space-x-2">
                {HERO_PALETTE.slice(0, 3).map((hex) => <i key={hex} className="block h-6 w-6 rounded-full border-2 border-white" style={{ background: hex }} />)}
              </span>
              <span className={`${mono} text-[11px] font-bold text-[#5b3fb0]`}>03 BUILD · export</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ the three stages */}
      <section className="px-4 pb-10 pt-2 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-[72.5rem] items-start gap-9 lg:grid-cols-[1.1fr_0.9fr_1.1fr]">
          {stages.map((stage) => (
            <div key={stage.key}>
              <div className="mb-3.5 flex items-center gap-3.5">
                <span className={`${mono} text-[34px] font-bold tracking-[-0.04em]`} style={{ color: stage.color }}>{stage.num}</span>
                <div>
                  <h2 className="font-heading text-[2.1rem] font-extrabold capitalize leading-none tracking-[-0.02em] text-[var(--d-ink)]">{stage.key}</h2>
                  <p className={`${mono} text-xs text-[var(--d-muted)]`}>// {stage.tagline}</p>
                </div>
              </div>

              <ul className="overflow-hidden rounded-xl border border-[var(--d-line)] bg-white" style={{ borderTop: `3px solid ${stage.color}` }}>
                {stage.tools.map(({ name, href, summary }) => (
                  <li key={href} className="border-t border-[#eef0e2] first:border-t-0">
                    <Link
                      href={href}
                      style={{ "--c": stage.color }}
                      className="group relative grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3.5 border-l-[3px] border-l-transparent px-[18px] py-4 hover:border-l-[var(--c)] hover:bg-[#f7f9ee] focus-visible:border-l-[var(--c)] focus-visible:bg-[#f7f9ee]"
                    >
                      <span aria-hidden="true" className={`${mono} flex h-11 w-11 items-center justify-center rounded-[10px] text-xs font-bold`} style={{ background: stage.tint, color: stage.color }}>
                        {badgeFor(name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-heading text-[1.2rem] font-bold leading-[1.2] text-[var(--d-ink)]">{name}</span>
                        <span className="block text-[13.5px] leading-6 text-[var(--d-muted)]">{summary}</span>
                      </span>
                      <span className={`${mono} absolute right-4 top-3.5 hidden items-center gap-1 text-[11px] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:flex`} style={{ color: stage.color }} aria-hidden="true">
                        open <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              {stage.key === "check" ? (
                <div className="mt-3.5 rounded-xl border border-[var(--d-line)] bg-white p-[18px]">
                  <p className={`${label} mb-2.5`}>// at a glance</p>
                  {SAMPLES.map(([fg, bg]) => {
                    const r = ratio(fg, bg);
                    const pass = r >= 4.5;
                    return (
                      <div key={`${fg}-${bg}`} className="grid grid-cols-[48px_1fr_auto] items-center gap-3 border-t border-[#eef0e2] py-1.5 first-of-type:border-t-0">
                        <span className="flex h-10 items-center justify-center rounded-lg border border-black/10 font-heading text-xl font-extrabold" style={{ background: bg, color: fg }} aria-hidden="true">Aa</span>
                        <span className={`${mono} text-sm font-bold text-[var(--d-ink)]`}>{r.toFixed(1)}:1</span>
                        <span className={`${mono} rounded-full px-2.5 py-px text-[11px] font-bold ${pass ? "bg-[#e3f0d2] text-[#2f5a1d]" : "bg-[#fbe6e2] text-[#8a2f1d]"}`}>{grade(r)}</span>
                      </div>
                    );
                  })}
                  <p className="mt-3 text-[13px] leading-6 text-[var(--d-muted)]">Every pair gets a real WCAG ratio and a plain grade before you ship it.</p>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ saved palettes */}
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-[72.5rem] flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--d-line)] bg-white px-[22px] py-[18px]">
          <div>
            <p className={`${label} mb-1`}>// your collection</p>
            <p className="font-heading text-[1.4rem] font-extrabold leading-tight text-[var(--d-ink)]">Returning to a private collection?</p>
          </div>
          <Link href="/color/saved-palettes" className={`${mono} inline-flex min-h-11 items-center gap-2 rounded-full border border-[#cfd4bb] bg-[var(--d-editor)] px-[18px] text-[13px] text-[var(--d-ink)] transition-colors hover:border-[var(--d-accent-line)] hover:bg-[var(--d-accent-soft)]`}>
            open saved palettes →
          </Link>
        </div>
      </section>
    </main>
  );
}