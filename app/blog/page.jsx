import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { getBlogPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { isSanityConfigured } from "@/sanity/env";
import { getBlogTags, getPostTags, tagToSlug } from "@/lib/blog/tags";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

export const revalidate = 15;

const POSTS_PER_PAGE = 10;

export const metadata = {
  title: "Guides & Articles for Web Developers",
  description:
    "Practical guides on image optimization, web performance, and shipping faster pages — written by the people who build the PixHolm tools.",
  keywords: [
    "free developer tools online",
    "best free image compression tools 2026",
    "website speed optimization tools",
    "CSS gradient generator",
    "next.js image optimization",
    "reduce LCP with image optimization",
    "fix WordPress SEO issues",
  ],
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: "Guides & Articles for Web Developers | PixHolm.com",
    description:
      "Guides and tutorials on website performance, image optimization, and digital growth workflows.",
    url: "/blog",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PixHolm dispatch",
      },
    ],
  },
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const pad = (value) => String(value).padStart(2, "0");

const isLocalImageUrl = (url) => typeof url === "string" && url.startsWith("/");

const resolveImage = (image) =>
  (isLocalImageUrl(image?.url) && image.url) ||
  urlForImage(image)?.width(1400).height(900).quality(82).url() ||
  image?.asset?.url ||
  image?.url ||
  image?._upload?.previewImage ||
  "/optimizer-og.png";

const getPageHref = (page, tagSlug = "") => {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  const path = tagSlug ? `/blog/tag/${tagSlug}` : "/blog";
  return query ? `${path}?${query}` : path;
};

const getKeywords = (post) =>
  [post?.seo?.focusKeyword, ...(Array.isArray(post?.seo?.tags) ? post.seo.tags : [])]
    .filter(Boolean)
    .slice(0, 4);

export async function BlogIndex({ searchParams, forcedTagSlug = "", forcedTagLabel = "" }) {
  const allPosts = await getBlogPosts();
  const activeTagSlug = tagToSlug(forcedTagSlug);
  const knownTag = getBlogTags(allPosts).find((tag) => tag.slug === activeTagSlug);
  const activeTag = forcedTagLabel || knownTag?.label || "";
  const posts = activeTagSlug
    ? allPosts.filter((post) => getPostTags(post).some((value) => tagToSlug(value) === activeTagSlug))
    : allPosts;
  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const resolvedSearchParams = await searchParams;
  const requestedPage = Number(resolvedSearchParams?.page || 1);
  const currentPage = Math.min(Math.max(Number.isFinite(requestedPage) ? requestedPage : 1, 1), totalPages);
  const pageStart = (currentPage - 1) * POSTS_PER_PAGE;
  const paginatedPosts = posts.slice(pageStart, pageStart + POSTS_PER_PAGE);
  const featured = currentPage === 1 ? paginatedPosts[0] || null : null;
  const listPosts = featured ? paginatedPosts.slice(1) : paginatedPosts;
  const categoryCounts = allPosts.reduce((acc, post) => {
    const title = post.category?.title || "Field Note";
    const slug = post.category?.slug || "field-note";
    acc[slug] = { title, slug, count: (acc[slug]?.count || 0) + 1 };
    return acc;
  }, {});
  const categories = Object.values(categoryCounts);
  const showingLabel =
    posts.length > 0
      ? `Showing ${pageStart + 1}–${Math.min(pageStart + paginatedPosts.length, posts.length)} of ${posts.length} articles.`
      : "No live posts yet.";

  const pageUrl = activeTagSlug ? `${SITE_URL}/blog/tag/${activeTagSlug}` : `${SITE_URL}/blog`;
  const collectionTitle = activeTag ? `${activeTag} Articles` : "Guides & Articles for Web Developers";
  const collectionDescription = activeTag
    ? `Articles tagged ${activeTag} on ${SITE_NAME}.`
    : metadata.description;

  const itemListSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: collectionTitle,
        description: collectionDescription,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${pageUrl}#article-list` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#article-list`,
        name: activeTag ? `${activeTag} Articles` : "PixHolm Dispatch Articles",
        numberOfItems: posts.length,
        itemListElement: posts.map((post, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: post.title,
          url: `${SITE_URL}/blog/${post.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          ...(activeTag
            ? [{ "@type": "ListItem", position: 3, name: activeTag, item: pageUrl }]
            : []),
        ],
      },
    ],
  };

  return (
    <main
      className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32"
      style={{
        "--nk-ink": "#151310",
        "--nk-primary": "var(--brand-primary)",
        "--nk-primary-ink": "color-mix(in_srgb,var(--nk-primary)_80%,var(--nk-ink))",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
      />

      {/* ------------------------------------------------------- masthead */}
      <section className="px-4 pb-10 md:px-6 md:pb-12">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.24em] text-[var(--nk-primary-ink)]">
              <Sparkles className="h-3.5 w-3.5" />
              Editorial notes
            </p>
            <h1 className="mt-5 max-w-[20ch] font-heading text-[clamp(2.15rem,4.2vw,3.7rem)] leading-[1.02] tracking-[-0.03em]">
              {activeTag ? `Articles filed under ${activeTag}.` : "Practical notes for faster builds."}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              {activeTag
                ? `A focused reading list selected from the tags attached to each article.`
                : "Writing on performance, image workflows, SEO, and the small product decisions that make a website feel sharper."}
            </p>
            {!isSanityConfigured && (
              <p className="mt-6 font-highlight text-[15px] uppercase tracking-[0.16em] text-slate-500">
                Studio not connected — coded articles are listed below
              </p>
            )}
          </div>
          <div className="rounded-[1.25rem] bg-white p-3 shadow-[0_12px_40px_rgba(21,19,16,0.06)] ring-1 ring-black/[0.04]">
            <form action="/search" className="flex items-center gap-2 rounded-xl bg-[#f3f1eb] p-2">
              <Search className="ml-1 h-4 w-4 shrink-0 text-primary" />
              <input name="q" type="search" aria-label="Search articles" placeholder="Search articles" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-slate-400" />
              <button type="submit" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-white transition hover:bg-slate-950" aria-label="Search"><ArrowRight className="h-3.5 w-3.5" /></button>
            </form>
          </div>
        </div>
      </section>

      {/* ------------------------------------- featured: the page's dark plate */}
      {featured ? (
        <section className="px-4 pt-10 md:px-6 md:pt-12">
          <div className="mx-auto w-full max-w-6xl">
            <Link
              href={`/blog/${featured.slug}`}
              className="group relative block overflow-hidden rounded-[1.5rem] bg-white shadow-[0_18px_55px_rgba(21,19,16,0.08)] ring-1 ring-black/[0.04]"
            >
              <div className="relative grid gap-6 p-5 md:p-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10">
                <span className="relative block aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-[#f1f2ec]">
                  <Image
                    src={resolveImage(featured.featuredImage)}
                    alt={featured.featuredImage?.alt || featured.title}
                    fill
                    priority
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width: 1024px) 92vw, 46vw"
                  />
                </span>

                <span className="block px-1 pb-2 lg:px-2 lg:pb-0 lg:pr-8">
                  <span className="flex flex-wrap items-center gap-3 font-highlight text-[15px] uppercase tracking-[0.2em]">
                    <span className="text-primary">Featured</span>
                    <span aria-hidden="true" className="h-px w-6 bg-primary/35" />
                    <span className="text-slate-500">{featured.category?.title || "Field Note"}</span>
                  </span>

                  <h2 className="mt-5 max-w-[22ch] font-heading text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.02em] text-slate-950">
                    {featured.title}
                  </h2>

                  <span className="mt-4 block max-w-[52ch] text-sm leading-7 text-slate-600 line-clamp-3">
                    {featured.excerpt}
                  </span>

                  <span className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-highlight text-[15px] uppercase tracking-[0.16em] text-slate-500">
                    <span>{formatDate(featured.publishedAt)}</span>
                    <span>{featured.readingTime} min read</span>
                    <span>{featured.author?.name || "PixHolm Team"}</span>
                  </span>

                  <span className="mt-7 inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.18em] text-primary">
                    Read the article
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </span>
              </div>
            </Link>
          </div>
        </section>
      ) : null}

      {/* --------------------------------------------------------- topics */}
      {categories.length > 0 ? (
        <section className="px-4 pt-10 md:px-6">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2">
            <span className="mr-2 font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">
              Topics
            </span>
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/blog/category/${category.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-3.5 py-1.5 font-highlight text-[15px] uppercase tracking-[0.14em] text-[var(--nk-primary-ink)] transition-colors hover:bg-primary/10"
              >
                {category.title}
                <span className="text-slate-400">{pad(category.count)}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* --------------------------------------------------------- the list */}
      <section className="px-4 py-10 md:px-6 md:py-12">
        <div className="mx-auto w-full max-w-6xl">
          <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-7">
            <div className="min-w-0">
              <p className="font-highlight text-[15px] uppercase tracking-[0.22em] text-[var(--nk-primary-ink)]">
                Latest
              </p>
              <h2 className="mt-3 font-heading text-3xl leading-tight md:text-4xl">
                Fresh field notes.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600">{showingLabel}</p>
          </div>

          {listPosts.length > 0 ? (
            <div className="grid gap-3">
              {listPosts.map((post, index) => (
                <Link
                  key={post._id || post.slug}
                  href={`/blog/${post.slug}`}
                  className="group grid gap-4 rounded-[1.25rem] bg-white p-3 shadow-[0_8px_28px_rgba(21,19,16,0.045)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(21,19,16,0.08)] sm:grid-cols-[168px_minmax(0,1fr)] sm:items-center sm:gap-6 sm:p-4"
                >
                  <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[1rem] bg-[#f6f3ee] sm:aspect-[16/10] sm:w-[168px]">
                    <Image
                      src={resolveImage(post.featuredImage)}
                      alt={post.featuredImage?.alt || post.title}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 92vw, 168px"
                      priority={!featured && index === 0}
                    />
                  </span>

                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-highlight text-[15px] uppercase tracking-[0.16em] text-slate-500">
                      <span className="text-[var(--nk-primary-ink)]">
                        {post.category?.title || "Field Note"}
                      </span>
                      <span>{formatDate(post.publishedAt)}</span>
                      <span>{post.readingTime} min read</span>
                      {post.selectedTool?.name ? (
                        <span className="rounded-full bg-primary/5 px-2.5 py-1 text-[var(--nk-primary-ink)]">
                          {post.selectedTool.name}
                        </span>
                      ) : null}
                    </span>

                    <h3 className="mt-3 font-heading text-2xl leading-tight transition-colors group-hover:text-[var(--nk-primary-ink)] md:text-[1.6rem]">
                      {post.title}
                    </h3>

                    <span className="mt-2 block line-clamp-2 text-sm leading-6 text-slate-600">
                      {post.excerpt}
                    </span>

                    {getKeywords(post).length > 0 ? (
                      <span className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-highlight text-[15px] uppercase tracking-[0.14em] text-slate-400">
                        {getKeywords(post).map((keyword) => (
                          <span key={keyword}>{keyword}</span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                </Link>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-[1.5rem] bg-primary/5 px-6 py-14 text-center">
              <p className="font-highlight text-[15px] uppercase tracking-[0.24em] text-[var(--nk-primary-ink)]">
                No posts yet
              </p>
              <h3 className="mt-4 font-heading text-3xl leading-tight">
                Nothing published on this page.
              </h3>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">
                Publish posts in Sanity Studio and they will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="rounded-[1.5rem] bg-primary/5 px-6 py-10 text-center">
              <p className="font-heading text-2xl">More field notes are on the way.</p>
            </div>
          )}

          {totalPages > 1 ? (
            <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Blog pagination">
              <Link
                href={getPageHref(currentPage - 1, activeTagSlug)}
                aria-disabled={currentPage === 1}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-highlight text-[15px] uppercase tracking-[0.16em] transition ${
                  currentPage === 1
                    ? "pointer-events-none text-slate-300"
                    : "text-slate-500 hover:bg-primary/5 hover:text-[var(--nk-primary-ink)]"
                }`}
              >
                Previous
              </Link>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <Link
                  key={page}
                  href={getPageHref(page, activeTagSlug)}
                  aria-current={page === currentPage ? "page" : undefined}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full font-highlight text-xs transition ${
                    page === currentPage
                      ? "bg-primary text-white"
                      : "text-slate-500 hover:bg-primary/5 hover:text-[var(--nk-primary-ink)]"
                  }`}
                >
                  {page}
                </Link>
              ))}

              <Link
                href={getPageHref(currentPage + 1, activeTagSlug)}
                aria-disabled={currentPage === totalPages}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-highlight text-[15px] uppercase tracking-[0.16em] transition ${
                  currentPage === totalPages
                    ? "pointer-events-none text-slate-300"
                    : "text-slate-500 hover:bg-primary/5 hover:text-[var(--nk-primary-ink)]"
                }`}
              >
                Next
              </Link>
            </nav>
          ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}

export default async function BlogPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const legacyTag = typeof resolvedSearchParams?.tag === "string" ? resolvedSearchParams.tag.trim() : "";
  if (legacyTag) {
    const slug = tagToSlug(legacyTag);
    const page = Number(resolvedSearchParams?.page || 1);
    redirect(getPageHref(page, slug));
  }

  return <BlogIndex searchParams={resolvedSearchParams} />;
}
