import { notFound } from "next/navigation";

import ToolsDirectoryView from "@/components/tools/ToolsDirectoryView";
import { LIVE_TOOLS } from "@/data/tools";
import {
  categoryFromSlug,
  categoryHref,
  TOOL_CATEGORY_META,
  TOOL_CATEGORY_ORDER,
} from "@/lib/toolsDirectory";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

export function generateStaticParams() {
  return TOOL_CATEGORY_ORDER.map((category) => ({
    category: TOOL_CATEGORY_META[category].slug,
  }));
}

export async function generateMetadata({ params }) {
  const { category: slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) return {};

  const meta = TOOL_CATEGORY_META[category];
  return {
    title: `${meta.title} Tools`,
    description: meta.description,
    keywords: [
      `${meta.title.toLowerCase()} tools`,
      `free ${meta.title.toLowerCase()} tools online`,
      "PixHolm tools",
      "online creative tools",
      "developer toolkit",
    ],
    alternates: {
      canonical: `${SITE_URL}${categoryHref(category)}`,
    },
    openGraph: {
      title: `${meta.title} Tools | PixHolm.com`,
      description: meta.description,
      url: categoryHref(category),
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${meta.title} tools on PixHolm.com`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${meta.title} Tools | PixHolm.com`,
      description: meta.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function ToolCategoryPage({ params }) {
  const { category: slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) notFound();

  const tools = LIVE_TOOLS.filter((tool) => tool.category === category && tool.href);
  const meta = TOOL_CATEGORY_META[category];
  const pageUrl = `${SITE_URL}${categoryHref(category)}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        name: `${meta.title} Tools`,
        description: meta.description,
        url: pageUrl,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${pageUrl}#tool-list` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#tool-list`,
        name: `${meta.title} Tools`,
        numberOfItems: tools.length,
        itemListElement: tools.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          url: `${SITE_URL}${tool.href}`,
          item: { "@id": `${SITE_URL}${tool.href}#service` },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
          { "@type": "ListItem", position: 3, name: `${meta.title} Tools`, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <ToolsDirectoryView activeCategory={category} />
    </>
  );
}
