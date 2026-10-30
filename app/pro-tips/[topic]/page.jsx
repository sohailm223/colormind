import { SITE_URL } from "@/lib/site";
import { notFound } from "next/navigation";
import ProTipsView from "@/components/pro-tips/ProTipsView";
import { getProTipCategories, getProTipCategory } from "@/lib/proTips/service";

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

  return {
    title: `${category.name} Pro Tips`,
    // Long category summaries plus the old tail ran to 176 characters.
    description: buildTopicDescription(category),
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
    alternates: {
      canonical: `${SITE_URL}/pro-tips/${category.slug}`,
    },
  };
}

export default async function ProTipTopicPage({ params }) {
  const { topic } = await params;
  const category = await getProTipCategory(topic);

  if (category.slug !== topic) {
    notFound();
  }

  return <ProTipsView activeSlug={category.slug} />;
}
