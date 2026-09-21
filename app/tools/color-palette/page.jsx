import ColorPaletteExplorer from "@/components/ColorPaletteExplorer";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { getColorPaletteData } from "@/lib/colorPalettes/service";

export const revalidate = 60;

export default async function ColorPalettePage() {
  const data = await getColorPaletteData();
  return (
    <>
      <ColorPaletteExplorer categories={data.categories} palettes={data.palettes} />
      <ToolSeoContent {...TOOL_SEO["color-palette"]} />
    </>
  );
}
