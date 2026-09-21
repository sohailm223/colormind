import ColorPaletteExplorer from "@/components/ColorPaletteExplorer";
import { getColorPaletteData } from "@/lib/colorPalettes/service";

export const revalidate = 60;

export default async function ColorPalettePage() {
  const data = await getColorPaletteData();
  return <ColorPaletteExplorer categories={data.categories} palettes={data.palettes} />;
}
