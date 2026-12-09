import { notFound, redirect } from "next/navigation";
import { BlogIndex } from "../../page";
import { getBlogPosts } from "@/lib/blog/service";
import { getBlogTags, tagToSlug } from "@/lib/blog/tags";
import { SITE_URL } from "@/lib/site";

export const revalidate = 15;

export async function generateStaticParams() {
  return getBlogTags(await getBlogPosts()).map(({ slug }) => ({ tag: slug }));
}

export async function generateMetadata({ params }) {
  const { tag: rawTag } = await params;
  const tagSlug = tagToSlug(rawTag);
  const tag = getBlogTags(await getBlogPosts()).find((item) => item.slug === tagSlug);
  if (!tag) return {};

  const title = tag.label.length <= 25 ? `${tag.label} Guides & Articles` : `${tag.label} Articles`;
  const description = `Read ${tag.count} practical PixHolm article${tag.count === 1 ? "" : "s"} about ${tag.label}, with examples, workflow advice and related tools for your next project.`;
  const canonical = `${SITE_URL}/blog/tag/${tag.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title: `${title} | PixHolm`, description, url: canonical, type: "website", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: `${title} | PixHolm`, description, images: ["/opengraph-image"] },
  };
}

export default async function BlogTagPage({ params, searchParams }) {
  const [{ tag: rawTag }, resolvedSearchParams] = await Promise.all([params, searchParams]);
  const tagSlug = tagToSlug(rawTag);
  const posts = await getBlogPosts();
  const tag = getBlogTags(posts).find((item) => item.slug === tagSlug);
  if (!tag) {
    const legacyCategory = posts
      .map((post) => post.category)
      .find((category) => category?.slug && tagToSlug(category.title) === tagSlug);
    if (legacyCategory) redirect(`/blog/category/${legacyCategory.slug}`);
    notFound();
  }

  return (
    <BlogIndex
      searchParams={resolvedSearchParams}
      forcedTagSlug={tag.slug}
      forcedTagLabel={tag.label}
    />
  );
}
