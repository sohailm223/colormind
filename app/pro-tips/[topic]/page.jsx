import { SITE_URL, serializeJsonLd } from "@/lib/site";
import { notFound } from "next/navigation";
import ProTipsView from "@/components/pro-tips/ProTipsView";
import { getProTipCategories, getProTipCategory, getProTipsForCategory } from "@/lib/proTips/service";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("pro-tips", "PixHolm ProTips");

export async function generateStaticParams() {
  const proTipCategories = await getProTipCategories();
  return proTipCategories.map((category) => ({ topic: category.slug }));
}

const buildTopicDescription = (category) => {
  const summary = category.summary || "";
  const tail = ` Practical ${category.name} tips for production sites.`;
  return summary.length + tail.length <= 158 ? `${summary}${tail}` : summary;
};

export async function generateMetadata({ params }) {
  const { topic } = await params;
  const category = await getProTipCategory(topic);

  if (category.slug !== topic) {
    return {};
  }

  const title = `${category.name} Pro Tips`;
  const description = buildTopicDescription(category);
  const canonical = `${SITE_URL}/pro-tips/${category.slug}`;

  return {
    title,
    // Long category summaries plus the old tail ran to 176 characters.
    description,
    keywords: [
      `${category.name} pro tips`,
      category.summary,
      category.slug === "next-js" ? "next.js image optimization" : null,
      category.slug === "next-js" ? "next.js generateStaticParams example" : null,
      category.slug === "next-js" ? "ISR vs revalidate in Next.js" : null,
      category.slug === "performance" ? "reduce LCP with image optimization" : null,
      category.slug === "performance" ? "image optimization checklist for web performance" : null,
      category.slug === "wordpress" ? "fix WordPress SEO issues" : null,
      category.slug === "wordpress" ? "fix WordPress H1 SEO issues" : null,
      category.slug === "css" ? "CSS gradient generator" : null,
      category.slug === "css" ? "CSS gradient generator with code export" : null,
    ].filter(Boolean),
    alternates: { canonical },
    openGraph: {
      title: `${title} | PixHolm`,
      description,
      url: canonical,
      type: "website",
      images: [{ ...ogImage, alt: `${category.name} developer pro tips` }],
    },
    twitter: { card: "summary_large_image", title: `${title} | PixHolm`, description, images: [ogImage.url] },
  };
}

export default async function ProTipTopicPage({ params }) {
  const { topic } = await params;
  const category = await getProTipCategory(topic);

  if (category.slug !== topic) {
    notFound();
  }

  const tips = await getProTipsForCategory(category.slug);
  const canonical = `${SITE_URL}/pro-tips/${category.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#collection`,
        url: canonical,
        name: `${category.name} Pro Tips`,
        description: buildTopicDescription(category),
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${canonical}#tip-list` },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
      },
      {
        "@type": "ItemList",
        "@id": `${canonical}#tip-list`,
        numberOfItems: tips.length,
        itemListElement: tips.map((tip, index) => ({ "@type": "ListItem", position: index + 1, name: tip.title, url: `${canonical}/${tip.slug}` })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PixHolm", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Pro Tips", item: `${SITE_URL}/pro-tips` },
          { "@type": "ListItem", position: 3, name: category.name, item: canonical },
        ],
      },
    ],
  };

  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} /><ProTipsView activeSlug={category.slug} /></>;
}
