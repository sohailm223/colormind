import PaletteStudio from "@/components/PaletteStudio";
import ColorPaletteExplorer from "@/components/ColorPaletteExplorer";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { STARTER_PALETTE, parsePaletteColors } from "@/lib/paletteParams";
import { getColorPaletteData } from "@/lib/colorPalettes/service";

export const revalidate = 60;

export default async function ColorPalettePage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const requested = typeof resolvedSearchParams?.colors === "string" ? resolvedSearchParams.colors : "";
  const colors = parsePaletteColors(requested, STARTER_PALETTE);
  const isShared = colors !== STARTER_PALETTE;

  const data = await getColorPaletteData();

  return (
    <>
      <PaletteStudio initialColors={colors} shared={isShared} />
      {!isShared && (
        <>
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 border-t border-slate-200/80">
            <div className="mb-8">
              <h2 className="font-heading text-3xl font-normal text-slate-900">
                Explore Curated Color Collections
              </h2>
              <p className="mt-2 text-base text-slate-600">
                Browse pre-made palettes organized by theme, mood, and brand styles. Click any palette to view HEX codes or copy colors.
              </p>
            </div>
            <ColorPaletteExplorer categories={data.categories} palettes={data.palettes} />
          </section>
          <ToolSeoContent {...TOOL_SEO["color-palette"]} />
        </>
      )}
    </>
  );
}
