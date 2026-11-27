import PaletteStudio from "@/components/PaletteStudio";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { STARTER_PALETTE, parsePaletteColors } from "@/lib/paletteParams";
import { cleanHex } from "@/lib/colorLens";

export default async function ColorPaletteGeneratorPage({ searchParams }) {
  const params = await searchParams;
  const requested = typeof params?.colors === "string" ? params.colors : "";
  const base = typeof params?.base === "string" ? cleanHex(params.base) : null;
  const basePalette = base ? [base, ...STARTER_PALETTE.slice(1)] : STARTER_PALETTE;
  const colors = parsePaletteColors(requested, basePalette);
  const isShared = Boolean(base) || colors !== basePalette;
  return <><PaletteStudio initialColors={colors} shared={isShared} />{isShared ? null : <ToolSeoContent {...TOOL_SEO["palette-studio"]} />}</>;
}
