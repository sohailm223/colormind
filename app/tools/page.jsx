import ToolsDirectoryView from "@/components/tools/ToolsDirectoryView";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: {
    absolute: "11 Free Browser Tools for Images, Design & Code | PixHolm",
  },
  description:
    "Explore free browser-based tools with zero signup: bulk image compressor, HEIC converter, CSS gradient builder, code diff checker, and 5GB file sharing.",
  alternates: {
    canonical: `${SITE_URL}/tools`,
  },
  openGraph: {
    title: "11 Free Browser Tools for Images, Design & Code | PixHolm",
    description:
      "Explore free browser-based tools with zero signup: bulk image compressor, HEIC converter, CSS gradient builder, code diff checker, and 5GB file sharing.",
    url: "/tools",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm tools directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "11 Free Browser Tools for Images, Design & Code | PixHolm",
    description:
      "Explore free browser-based tools with zero signup: bulk image compressor, HEIC converter, CSS gradient builder, code diff checker, and 5GB file sharing.",
    images: ["/og-main.png"],
  },
};

export default function ToolsPage() {
  const itemList = {
    "@type": "ItemList",
    "@id": `${SITE_URL}/tools#tool-list`,
    name: "Free online image, color, code and file tools",
    numberOfItems: LIVE_TOOLS.length,
    itemListElement: LIVE_TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${SITE_URL}${tool.href}`,
    })),
  };
  const toolsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/tools#collection`,
        url: `${SITE_URL}/tools`,
        name: "Free online image, color, code and file tools",
        description: metadata.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/tools#tool-list` },
        breadcrumb: { "@id": `${SITE_URL}/tools#breadcrumb` },
      },
      itemList,
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/tools#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PixHolm", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolsSchema) }}
      />
      <ToolsDirectoryView />
    </>
  );
}
