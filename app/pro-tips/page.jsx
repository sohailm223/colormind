import { SITE_URL, serializeJsonLd } from "@/lib/site";
import ProTipsView from "@/components/pro-tips/ProTipsView";
import { getProTipCategories } from "@/lib/proTips/service";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("pro-tips", "PixHolm ProTips");

export const metadata = {
  title: { absolute: "Developer Pro Tips | Next.js, React, CSS, Performance" },
  description:
    "Browse example-led tips for Next.js, React, JavaScript, CSS, WordPress, HTML and web performance, with code snippets and practical implementation guidance.",
  keywords: [
    "developer pro tips",
    "Next.js tips",
    "React tips",
    "CSS tips",
    "WordPress developer tips",
    "web performance tips",
    "HTML accessibility tips",
  ],
  alternates: {
    canonical: `${SITE_URL}/pro-tips`,
  },
  openGraph: {
    title: "Developer Pro Tips | PixHolm.com",
    description:
      "Example-led Next.js, React, JavaScript, CSS, WordPress, HTML and web performance tips, with code snippets for production websites.",
    url: "/pro-tips",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Developer Pro Tips | PixHolm.com",
    description: "Browse code-backed developer tips for Next.js, React, CSS, WordPress, accessibility and web performance.",
    images: [ogImage.url],
  },
};

export default async function ProTipsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const categories = await getProTipCategories();
  const legacyTopic =
    typeof resolvedSearchParams?.topic === "string"
      ? resolvedSearchParams.topic.toLowerCase().replace(".", "-").replace(/\s+/g, "-")
      : "next-js";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/pro-tips#collection`,
        url: `${SITE_URL}/pro-tips`,
        name: "Developer Pro Tips",
        description: metadata.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/pro-tips#categories` },
        breadcrumb: { "@id": `${SITE_URL}/pro-tips#breadcrumb` },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/pro-tips#categories`,
        numberOfItems: categories.length,
        itemListElement: categories.map((category, index) => ({ "@type": "ListItem", position: index + 1, name: category.name, url: `${SITE_URL}/pro-tips/${category.slug}` })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/pro-tips#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PixHolm", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Pro Tips", item: `${SITE_URL}/pro-tips` },
        ],
      },
    ],
  };

  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} /><ProTipsView activeSlug={legacyTopic} /></>;
}
