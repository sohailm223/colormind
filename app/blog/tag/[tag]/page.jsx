import { notFound } from "next/navigation";
import { BlogIndex } from "../../page";
import { getBlogPosts } from "@/lib/blog/service";
import { getBlogTags, tagToSlug } from "@/lib/blog/tags";
import { SITE_URL } from "@/lib/site";

export const revalidate = 15;

export async function generateStaticParams() {
  return getBlogTags(await getBlogPosts()).map(({ slug }) => ({ tag: slug }));
}

export async function generateMetadata({ params }) {
  const tagSlug = tagToSlug(params?.tag);
  const tag = getBlogTags(await getBlogPosts()).find((item) => item.slug === tagSlug);
  if (!tag) return {};

  const title = `${tag.label} Articles`;
  const description = `Browse ${tag.count} ColorMind article${tag.count === 1 ? "" : "s"} about ${tag.label}.`;
  const canonical = `${SITE_URL}/blog/tag/${tag.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website" },
  };
}

export default async function BlogTagPage({ params, searchParams }) {
  const tagSlug = tagToSlug(params?.tag);
  const tag = getBlogTags(await getBlogPosts()).find((item) => item.slug === tagSlug);
  if (!tag) notFound();

  return (
    <BlogIndex
      searchParams={searchParams}
      forcedTagSlug={tag.slug}
      forcedTagLabel={tag.label}
    />
  );
}
