import Link from "next/link";
import { redirect } from "next/navigation";
import ColorPaletteExplorer from "@/components/ColorPaletteExplorer";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { getColorPaletteData } from "@/lib/colorPalettes/service";

export const revalidate = 60;

export default async function ColorPalettePage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const requested = typeof resolvedSearchParams?.colors === "string" ? resolvedSearchParams.colors : "";
  if (requested) redirect(`/color/color-palette-generator?colors=${encodeURIComponent(requested)}`);

  const data = await getColorPaletteData();

  return (
    <>
      <section className="bg-[#f6f3ee] px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
                <div><p className="font-highlight text-xs uppercase tracking-[0.22em] text-primary">Inspiration first</p><h1 className="mt-3 max-w-3xl font-heading text-[clamp(2.3rem,4.5vw,4.25rem)] font-normal leading-[0.96] tracking-[-0.035em] text-slate-950">Find a palette with the right mood.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">Search curated collections by mood, industry, colour or accessibility need. Copy a palette immediately, or take it into Studio for detailed editing.</p></div>
                <Link href="/color/color-palette-generator" className="inline-flex h-12 items-center justify-center rounded-full bg-slate-950 px-6 text-sm font-semibold text-white transition hover:bg-primary">Open Palette Studio →</Link>
              </div>
              <div className="mb-6 flex flex-wrap gap-2" aria-label="Available palette themes">{["Accessible", "Website", "Brand", "Editorial", "Wedding", "Vintage", "Neon"].map((filter) => <span key={filter} className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">{filter}</span>)}</div>
              <ColorPaletteExplorer categories={data.categories} palettes={data.palettes} />
            </div>
      </section>
      <ToolSeoContent {...TOOL_SEO["color-palette"]} />
    </>
  );
}
