import CodeDiffChecker from "@/components/CodeDiffChecker";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

export default function CodeDiffCheckerPage() {
  const seo = TOOL_SEO["code-diff-checker"];

  return (
    <>
      {/* The one tool page that had no heading at all: the visible headline is
          rendered as an h2 by the tool, so the h1 carries the page's subject
          for search engines and screen readers. */}
      <h1 className="sr-only">
        Code diff checker — compare two snippets side by side.
      </h1>

      <CodeDiffChecker />
      <ToolSeoContent {...seo} />
    </>
  );
}
