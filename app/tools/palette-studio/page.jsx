import PaletteStudio from "@/components/PaletteStudio";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { STARTER_PALETTE, parsePaletteColors } from "@/lib/paletteParams";

/*
 * A `?colors=` link is someone sharing a palette, not opening the studio, so it
 * paints only the palette. The parse happens here so the first render is right,
 * and the studio's own reference comparison tells the two cases apart.
 */
export default async function PaletteStudioPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const requested = typeof resolvedSearchParams?.colors === "string" ? resolvedSearchParams.colors : "";
  const colors = parsePaletteColors(requested, STARTER_PALETTE);
  const isShared = colors !== STARTER_PALETTE;

  return (
    <>
      <PaletteStudio initialColors={colors} shared={isShared} />
      {isShared ? null : <ToolSeoContent {...TOOL_SEO["palette-studio"]} />}
    </>
  );
}
