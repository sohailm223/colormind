import ImageDoctor from "@/components/ImageDoctor";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";

export default function WebsiteImageDoctorPage({ searchParams }) {
  const initialUrl = typeof searchParams?.url === "string" ? searchParams.url : "";

  return (
    <>
      <ImageDoctor initialUrl={initialUrl} />
      <ToolSeoContent {...TOOL_SEO["image-doctor"]} />
    </>
  );
}
