import { groq } from "next-sanity";
import { sanityFetch } from "@/lib/sanity/client";
import { FALLBACK_BLOG_POSTS } from "@/lib/blog/fallbackPosts";

const baseProjection = groq`
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  readingTime,
  featuredImage{
    ...,
    asset->{
      _id,
      url,
      metadata
    }
  },
  category->{
    title,
    "slug": slug.current
  },
  author->{
    name,
    image
  },
  toolPromo{
    title,
    description,
    buttonText,
    buttonHref,
    image{
      ...,
      asset->{
        _id,
        url,
        metadata
      }
    }
  },
  body
`;

const allPostsQuery = groq`*[_type == "post"] | order(publishedAt desc) {
  ${baseProjection}
}`;

const postBySlugQuery = groq`*[_type == "post" && slug.current == $slug][0] {
  ${baseProjection}
}`;

const relatedPostsQuery = groq`*[_type == "post" && slug.current != $slug && category->slug.current == $categorySlug] | order(publishedAt desc)[0...$limit] {
  ${baseProjection}
}`;

const slugsQuery = groq`*[_type == "post" && defined(slug.current)][]{
  "slug": slug.current
}`;

function normalizePost(post) {
  if (!post) return null;
  return {
    ...post,
    slug: post.slug || "",
    category: post.category || { title: "General", slug: "general" },
    author: post.author || { name: "ColorMind Team" },
    readingTime: Number(post.readingTime || 5),
    body: Array.isArray(post.body) ? post.body : [],
  };
}

function supplementWithFallbackPosts(posts = [], minimum = 7) {
  const normalizedPosts = posts.map(normalizePost).filter(Boolean);
  if (normalizedPosts.length >= minimum) return normalizedPosts;

  const existingSlugs = new Set(normalizedPosts.map((post) => post.slug));
  const supplementalPosts = FALLBACK_BLOG_POSTS.map(normalizePost).filter(
    (post) => post && !existingSlugs.has(post.slug),
  );

  return [...normalizedPosts, ...supplementalPosts].slice(0, minimum);
}

export async function getBlogPosts(limit = null) {
  const posts = await sanityFetch({
    query: allPostsQuery,
    tags: ["blog-posts"],
    revalidate: 15,
  });
  if (Array.isArray(posts) && posts.length > 0) {
    const normalized = supplementWithFallbackPosts(posts);
    return limit ? normalized.slice(0, limit) : normalized;
  }

  const fallback = FALLBACK_BLOG_POSTS.map(normalizePost);
  return limit ? fallback.slice(0, limit) : fallback;
}

export async function getBlogPostBySlug(slug) {
  if (!slug) return null;
  const post = await sanityFetch({
    query: postBySlugQuery,
    params: { slug },
    tags: ["blog-posts", `blog-post-${slug}`],
    revalidate: 15,
  });

  if (post) return normalizePost(post);
  return normalizePost(FALLBACK_BLOG_POSTS.find((item) => item.slug === slug));
}

export async function getRelatedPosts({ slug, categorySlug, limit = 3 }) {
  if (!categorySlug) {
    const fallbackOnly = FALLBACK_BLOG_POSTS.filter((item) => item.slug !== slug);
    return fallbackOnly.slice(0, limit).map(normalizePost);
  }

  const related = await sanityFetch({
    query: relatedPostsQuery,
    params: { slug, categorySlug, limit },
    tags: ["blog-posts"],
    revalidate: 15,
  });

  if (Array.isArray(related) && related.length > 0) {
    return related.map(normalizePost).filter(Boolean);
  }

  const fallback = FALLBACK_BLOG_POSTS.filter(
    (item) => item.slug !== slug && item.category?.slug === categorySlug
  );
  return fallback.slice(0, limit).map(normalizePost);
}

export async function getBlogSlugs() {
  const slugs = await sanityFetch({
    query: slugsQuery,
    tags: ["blog-posts"],
    revalidate: 60,
  });
  if (Array.isArray(slugs) && slugs.length > 0) {
    const existingSlugs = new Set(slugs.map((item) => item.slug));
    const supplementalSlugs = FALLBACK_BLOG_POSTS.filter(
      (post) => !existingSlugs.has(post.slug),
    ).map((post) => ({ slug: post.slug }));

    return [...slugs, ...supplementalSlugs].slice(0, 7);
  }

  return FALLBACK_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}
