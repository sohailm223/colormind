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
