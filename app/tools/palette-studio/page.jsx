import PaletteStudio from "@/components/PaletteStudio";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

export default function PaletteStudioPage() {
  return (
    <>
      <PaletteStudio />
      <ToolSeoContent {...TOOL_SEO["palette-studio"]} />
    </>
  );
}
