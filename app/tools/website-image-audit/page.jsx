import PixVitals from "@/components/PixVitals";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

export default function WebsiteImageAuditPage({ searchParams }) {
  const initialUrl = typeof searchParams?.url === "string" ? searchParams.url : "";

  return (
    <>
      <PixVitals initialUrl={initialUrl} />
      <ToolSeoContent {...TOOL_SEO["website-image-audit"]} />
    </>
  );
}
