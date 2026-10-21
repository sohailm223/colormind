import CssGradientGenerator from "@/components/CssGradientGenerator";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

/*
 * A `?g=` link is someone opening a gradient a friend made, not arriving at
 * the studio — so the SEO sections step aside and the tool is the whole page,
 * the same courtesy Palette Studio extends to `?colors=` links.
 */
export default function GradientGeneratorPage({ searchParams }) {
  const isShared = typeof searchParams?.g === "string" && searchParams.g.length > 0;

  return (
    <>
      <CssGradientGenerator />
      {isShared ? null : <ToolSeoContent {...TOOL_SEO["gradient-generator"]} />}
    </>
  );
}
