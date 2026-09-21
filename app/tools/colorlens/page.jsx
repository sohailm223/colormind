import ColorLensTool from "@/components/ColorLensTool";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

export default function ColorLensPage() {
  return (
    <>
      <ColorLensTool mode="home" />
      <ToolSeoContent {...TOOL_SEO.colorlens} />
    </>
  );
}
