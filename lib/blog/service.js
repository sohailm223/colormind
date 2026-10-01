import { groq } from "next-sanity";
import { sanityFetch } from "@/lib/sanity/client";
import { LIVE_TOOLS } from "@/data/tools";
import { CODED_POST_META, getCodedPostMeta, getCodedSlugRedirect } from "@/content/blog/postMeta";

const baseProjection = groq`
  _id,
  _updatedAt,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  readingTime,
  selectedTool,
  seo{
    canonicalUrl,
    tags,
    focusKeyword,
    metaDescription,
    openGraph{
      title,
      description,
      image{
        ...,
        asset->{
          _id,
          url,
          metadata
        }
      }
    },
    twitter{
      title,
      description,
      image{
        ...,
        asset->{
          _id,
          url,
          metadata
        }
      }
    }
  },
  faqs,
  featuredImage{
    ...,
    asset->{
      _id,
      url,
      metadata
    }
  },
  mainImage{
    ...,
    asset->{
      _id,
      url,
      metadata
    }
  },
  category->{
    title,
    "slug": slug.current,
    description
  },
  author->{
    name,
    image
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

const postsByCategoryQuery = groq`*[_type == "post" && category->slug.current == $categorySlug] | order(publishedAt desc) {
  ${baseProjection}
}`;

const blogCategoryQuery = groq`*[_type == "category" && slug.current == $categorySlug][0]{
  _id,
  title,
  description,
  "slug": slug.current
}`;

const blogCategorySlugsQuery = groq`*[_type == "category" && defined(slug.current)][]{
  "slug": slug.current
}`;

function normalizePost(post) {
  if (!post) return null;
  const selectedToolSlug =
    post.selectedTool ||
    LIVE_TOOLS.find((tool) => tool.href && tool.href === post.toolPromo?.buttonHref)?.slug ||
    "image-optimizer";
  const selectedTool =
    LIVE_TOOLS.find((tool) => tool.slug === selectedToolSlug) ||
    LIVE_TOOLS.find((tool) => tool.slug === "image-optimizer") ||
    LIVE_TOOLS[0] ||
    null;

  return {
    ...post,
    slug: post.slug || "",
    category: post.category || { title: "General", slug: "general" },
    author: post.author || { name: "ColorMind Team" },
    readingTime: Number(post.readingTime || 5),
    body: Array.isArray(post.body) ? post.body : [],
    seo: post.seo || {},
    faqs: Array.isArray(post.faqs) ? post.faqs : [],
    selectedTool,
    featuredImage: post.featuredImage || post.mainImage || null,
  };
}

function normalizeLiveBlogPosts(posts = []) {
  const normalizedPosts = posts.map(normalizePost).filter(Boolean);
  return dedupeThinImageOptimizationPosts(normalizedPosts);
}

/* The articles kept in this repo, in the shape the blog renders. */
function codedPosts() {
  return Object.values(CODED_POST_META)
    .map(normalizePost)
    .filter(Boolean)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
}

/*
 * The CMS wins per slug: an editor's published version replaces the coded one
 * rather than appearing twice. Anything the CMS does not cover stays, so a
 * deployment with a partially filled Sanity dataset still has a complete blog.
 */
function mergeCodedPosts(livePosts = []) {
  const liveSlugs = new Set(livePosts.map((post) => post.slug));
  const extra = codedPosts().filter((post) => !liveSlugs.has(post.slug));
  return [...livePosts, ...extra].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt),
  );
}

function dedupeThinImageOptimizationPosts(posts = []) {
  const duplicateSlug = "why-image-optimization-is-critical-for-modern-websites";
  const canonicalSlug = "why-image-optimization-is-critical-for-fast-seo-growth";
  const hasCanonical = posts.some((post) => post.slug === canonicalSlug);

  if (!hasCanonical) return posts;
  return posts.filter((post) => post.slug !== duplicateSlug);
}

export async function getBlogPosts(limit = null) {
  const posts = await sanityFetch({
    query: allPostsQuery,
    tags: ["blog-posts"],
    revalidate: 15,
  });
  const merged = Array.isArray(posts) && posts.length > 0
    ? dedupeThinImageOptimizationPosts(mergeCodedPosts(posts.map(normalizePost).filter(Boolean)))
    : codedPosts();

  return limit ? merged.slice(0, limit) : merged;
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

  /*
   * No CMS record. Articles kept as components in this repo are still real
   * pages, so hand back their metadata rather than a 404.
   */
  const coded = getCodedPostMeta(slug);
  if (coded) return normalizePost(coded);

  /*
   * A slug this repo used to publish. Only reached when the CMS has nothing for
   * it, so a record that gets published later takes over again by itself. The
   * blog route turns this into a permanent redirect.
   */
  return getCodedSlugRedirect(slug) ? { redirectTo: getCodedSlugRedirect(slug) } : null;
}

export async function getRelatedPosts({ slug, categorySlug, limit = 3 }) {
  if (!categorySlug) return [];

  const related = await sanityFetch({
    query: relatedPostsQuery,
    params: { slug, categorySlug, limit },
    tags: ["blog-posts"],
    revalidate: 15,
  });

  if (Array.isArray(related) && related.length > 0) {
    return related.map(normalizePost).filter(Boolean);
  }

  /* No CMS: related reading is the other coded articles, same shelf first. */
  const coded = Object.values(CODED_POST_META)
    .filter((post) => post.slug !== slug)
    .map(normalizePost)
    .filter(Boolean);
  const sameCategory = coded.filter((post) => post.category?.slug === categorySlug);
  return [...sameCategory, ...coded.filter((post) => post.category?.slug !== categorySlug)].slice(0, limit);
}

export async function getBlogSlugs() {
  const slugs = await sanityFetch({
    query: slugsQuery,
    tags: ["blog-posts"],
    revalidate: 60,
  });

  const liveSlugs = Array.isArray(slugs) ? slugs : [];
  const seen = new Set(liveSlugs.map((entry) => entry.slug));
  const extra = codedPosts()
    .filter((post) => !seen.has(post.slug))
    .map((post) => ({ slug: post.slug }));

  return [...liveSlugs, ...extra];
}

/* ------------------------------------------------------------------ *
 * Coded-article fallbacks.
 *
 * Articles kept in this repo (content/blog) carry their own category, so the
 * category routes and the topic chips on /blog are real pages even when the
 * CMS is not configured. Same idea as the coded-post fallback above.
 * ------------------------------------------------------------------ */
const codedCategories = () => {
  const seen = new Map();
  Object.values(CODED_POST_META).forEach((post) => {
    const slug = post.category?.slug;
    if (slug && !seen.has(slug)) {
      seen.set(slug, {
        _id: `coded-category-${slug}`,
        title: post.category.title,
        slug,
        description: post.category.description || "",
      });
    }
  });
  return [...seen.values()];
};

const codedPostsForCategory = (categorySlug) =>
  codedPosts().filter((post) => post.category?.slug === categorySlug);

export async function getBlogPostsByCategory(categorySlug) {
  if (!categorySlug) return [];

  const posts = await sanityFetch({
    query: postsByCategoryQuery,
    params: { categorySlug },
    tags: ["blog-posts", `blog-category-${categorySlug}`],
    revalidate: 15,
  });

  const live = Array.isArray(posts) && posts.length > 0 ? posts.map(normalizePost).filter(Boolean) : [];
  const liveSlugs = new Set(live.map((post) => post.slug));
  const extra = codedPostsForCategory(categorySlug).filter((post) => !liveSlugs.has(post.slug));

  return [...live, ...extra].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt),
  );
}

export async function getBlogCategory(categorySlug) {
  if (!categorySlug) return null;

  const category = await sanityFetch({
    query: blogCategoryQuery,
    params: { categorySlug },
    tags: ["blog-categories", `blog-category-${categorySlug}`],
    revalidate: 60,
  });

  if (category) return category;
  return codedCategories().find((item) => item.slug === categorySlug) || null;
}

export async function getBlogCategorySlugs() {
  const categories = await sanityFetch({
    query: blogCategorySlugsQuery,
    tags: ["blog-categories"],
    revalidate: 60,
  });

  if (Array.isArray(categories) && categories.length > 0) return categories;
  return codedCategories().map((category) => ({ slug: category.slug }));
}
