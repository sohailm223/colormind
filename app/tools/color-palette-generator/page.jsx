import PaletteStudio from "@/components/PaletteStudio";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { STARTER_PALETTE, parsePaletteColors } from "@/lib/paletteParams";

export default async function ColorPaletteGeneratorPage({ searchParams }) {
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
