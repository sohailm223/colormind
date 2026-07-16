import { notFound } from "next/navigation";
import ProTipsView from "@/components/pro-tips/ProTipsView";
import { getProTipCategory, proTipCategories } from "@/data/proTips";

export function generateStaticParams() {
  return proTipCategories.map((category) => ({ topic: category.slug }));
}

export function generateMetadata({ params }) {
  const category = getProTipCategory(params.topic);

  if (category.slug !== params.topic) {
    return {};
  }

  return {
    title: `${category.name} Pro Tips`,
    description: `${category.summary} Practical ${category.name} tips for developers who ship production websites.`,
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
      canonical: `/pro-tips/${category.slug}`,
    },
  };
}

export default function ProTipTopicPage({ params }) {
  const category = getProTipCategory(params.topic);

  if (category.slug !== params.topic) {
    notFound();
  }

  return <ProTipsView activeSlug={category.slug} />;
}
