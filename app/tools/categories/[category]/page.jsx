import { notFound } from "next/navigation";

import ToolsDirectoryView from "@/components/tools/ToolsDirectoryView";
import { LIVE_TOOLS } from "@/data/tools";
import {
  categoryFromSlug,
  categoryHref,
  TOOL_CATEGORY_META,
  TOOL_CATEGORY_ORDER,
} from "@/lib/toolsDirectory";
import { SITE_URL } from "@/lib/site";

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
          url: "/og-main.png",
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
      images: ["/og-main.png"],
    },
  };
}

export default async function ToolCategoryPage({ params }) {
  const { category: slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) notFound();

  const tools = LIVE_TOOLS.filter((tool) => tool.category === category);
  const meta = TOOL_CATEGORY_META[category];
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${meta.title} Tools`,
    description: meta.description,
    url: `${SITE_URL}${categoryHref(category)}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.name,
        url: `${SITE_URL}${tool.href}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ToolsDirectoryView activeCategory={category} />
    </>
  );
}
