import CssGradientGenerator from "@/components/CssGradientGenerator";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

export default function GradientGeneratorPage() {
  return (
    <>
      <CssGradientGenerator />
      <ToolSeoContent {...TOOL_SEO["gradient-generator"]} />
    </>
  );
}
