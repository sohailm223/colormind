import CodeDiffChecker from "@/components/CodeDiffChecker";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

export default function CodeDiffCheckerPage() {
  const seo = TOOL_SEO["code-diff-checker"];

  return (
    <>
      <CodeDiffChecker />
      <ToolSeoContent {...seo} />
    </>
  );
}
