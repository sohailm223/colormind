import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { getBlogPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { isSanityConfigured } from "@/sanity/env";

export const revalidate = 15;

const POSTS_PER_PAGE = 10;

export const metadata = {
  title: "Guides & Articles for Web Developers",
  description:
    "Read actionable articles on image optimization, SEO performance, free developer tools online, CSS gradient generator planning, and creative workflow systems by ColorMind.",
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
    canonical: "/blog",
  },
  openGraph: {
    title: "Guides & Articles for Web Developers | ColorMind.space",
    description:
      "Guides and tutorials on website performance, image optimization, and digital growth workflows.",
    url: "/blog",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind dispatch",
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
  urlForImage(image)?.width(1400).height(900).quality(90).url() ||
  image?.asset?.url ||
  image?.url ||
  image?._upload?.previewImage ||
  "/optimizer-og.png";

const getPageHref = (page) => (page <= 1 ? "/blog" : `/blog?page=${page}`);

const getKeywords = (post) =>
  [post?.seo?.focusKeyword, ...(Array.isArray(post?.seo?.tags) ? post.seo.tags : [])]
    .filter(Boolean)
    .slice(0, 4);

/* the page's one dark surface: ink shaded with the primary, same mix the
   pro-tip notes use */
const DARK_BOX =
  "bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))]";

export default async function BlogPage({ searchParams }) {
  const posts = await getBlogPosts();
  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const requestedPage = Number(searchParams?.page || 1);
  const currentPage = Math.min(Math.max(Number.isFinite(requestedPage) ? requestedPage : 1, 1), totalPages);
  const pageStart = (currentPage - 1) * POSTS_PER_PAGE;
  const paginatedPosts = posts.slice(pageStart, pageStart + POSTS_PER_PAGE);
  const featured = paginatedPosts[0] || posts[0];
  const categoryCounts = posts.reduce((acc, post) => {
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

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ColorMind Dispatch Articles",
    itemListElement: posts.map((post, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: post.title,
      url: `https://colormind.space/blog/${post.slug}`,
    })),
  };

  return (
    <main
      className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32"
      style={{
        "--nk-ink": "#151310",
        "--nk-primary": "#6c7960",
        "--nk-primary-ink": "color-mix(in_srgb,var(--nk-primary)_80%,var(--nk-ink))",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      {/* ---------------------------------------------------- readout strip */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 md:px-6">
        <p className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500">
          <BookOpen className="h-3.5 w-3.5 text-[var(--nk-primary-ink)]" />
          Dispatch
        </p>
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500">
          {pad(posts.length)} articles
          <span aria-hidden="true" className="px-2 text-slate-300">
            /
          </span>
          {pad(categories.length)} topics
          <span aria-hidden="true" className="px-2 text-slate-300">
            /
          </span>
          {showingLabel.replace("Showing ", "")}
        </p>
      </div>

      {/* ------------------------------------------------------- masthead */}
      <section className="px-4 md:px-6">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 right-0 hidden select-none font-heading text-[clamp(7rem,15vw,11rem)] leading-none tracking-[-0.05em] text-[var(--nk-primary-ink)] opacity-10 md:block"
          >
            {pad(posts.length)}
          </span>
          <div className="relative max-w-3xl">
            <p className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.24em] text-[var(--nk-primary-ink)]">
              <Sparkles className="h-3.5 w-3.5" />
              Editorial notes
            </p>
            <h1 className="mt-6 font-heading text-[clamp(2.4rem,5.4vw,4.6rem)] font-normal leading-[0.98] tracking-[-0.03em]">
              Practical notes for faster builds.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Writing on performance, image workflows, SEO, and the small product decisions that
              make a website feel sharper.
            </p>
            {!isSanityConfigured && (
              <p className="mt-6 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-slate-500">
                Studio not connected — coded articles are listed below
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------- featured: the page's dark plate */}
      {featured ? (
        <section className="px-4 pt-10 md:px-6 md:pt-12">
          <div className="mx-auto w-full max-w-6xl">
            <Link
              href={`/blog/${featured.slug}`}
              className={`group relative block overflow-hidden rounded-[1.75rem] ${DARK_BOX} text-[#f6f3ee]`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
              />
              <div className="relative grid gap-6 p-5 md:p-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10">
                <span className="relative block aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-black/30">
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
                  <span className="flex flex-wrap items-center gap-3 font-highlight text-[10px] uppercase tracking-[0.2em]">
                    <span className="text-[#b6c5a4]">Featured</span>
                    <span aria-hidden="true" className="h-px w-6 bg-[#b6c5a4]/50" />
                    <span className="text-[#f6f3ee]/60">{featured.category?.title || "Field Note"}</span>
                  </span>

                  <h2 className="mt-5 max-w-[22ch] font-heading text-[clamp(1.9rem,3.4vw,2.75rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#f6f3ee]">
                    {featured.title}
                  </h2>

                  <span className="mt-4 block max-w-[52ch] text-sm leading-7 text-[#f6f3ee]/70 line-clamp-3">
                    {featured.excerpt}
                  </span>

                  <span className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-highlight text-[10px] uppercase tracking-[0.16em] text-[#f6f3ee]/55">
                    <span>{formatDate(featured.publishedAt)}</span>
                    <span>{featured.readingTime} min read</span>
                    <span>{featured.author?.name || "ColorMind Team"}</span>
                  </span>

                  <span className="mt-7 inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[#b6c5a4]">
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
            <span className="mr-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500">
              Topics
            </span>
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/blog/category/${category.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-3.5 py-1.5 font-highlight text-[10.5px] uppercase tracking-[0.14em] text-[var(--nk-primary-ink)] transition-colors hover:bg-primary/10"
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
          <div className="flex flex-wrap items-end justify-between gap-4 pb-7">
            <div className="min-w-0">
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-[var(--nk-primary-ink)]">
                Latest
              </p>
              <h2 className="mt-3 font-heading text-3xl font-normal leading-tight md:text-4xl">
                Fresh field notes.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600">{showingLabel}</p>
          </div>

          {paginatedPosts.length > 0 ? (
            <div className="space-y-2">
              {paginatedPosts.map((post, index) => (
                <Link
                  key={post._id || post.slug}
                  href={`/blog/${post.slug}`}
                  className="group grid gap-5 rounded-[1.25rem] p-3 transition-colors hover:bg-primary/5 sm:grid-cols-[2rem_168px_minmax(0,1fr)] sm:items-center sm:gap-6 sm:p-4"
                >
                  <span
                    aria-hidden="true"
                    className="font-heading text-xl leading-none text-[var(--nk-primary-ink)] opacity-60"
                  >
                    {pad(index + 1)}
                  </span>

                  <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[1rem] bg-[#f6f3ee] sm:aspect-[16/10] sm:w-[168px]">
                    <Image
                      src={resolveImage(post.featuredImage)}
                      alt={post.featuredImage?.alt || post.title}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 92vw, 168px"
                      priority={currentPage === 1 && index === 0}
                    />
                  </span>

                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-slate-500">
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

                    <h3 className="mt-3 font-heading text-2xl font-normal leading-tight transition-colors group-hover:text-[var(--nk-primary-ink)] md:text-[1.7rem]">
                      {post.title}
                    </h3>

                    <span className="mt-2 block line-clamp-2 text-sm leading-6 text-slate-600">
                      {post.excerpt}
                    </span>

                    {getKeywords(post).length > 0 ? (
                      <span className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-highlight text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        {getKeywords(post).map((keyword) => (
                          <span key={keyword}>{keyword}</span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-[1.5rem] bg-primary/5 px-6 py-14 text-center">
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.24em] text-[var(--nk-primary-ink)]">
                No posts yet
              </p>
              <h3 className="mt-4 font-heading text-3xl font-normal leading-tight">
                Nothing published on this page.
              </h3>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">
                Publish posts in Sanity Studio and they will appear here automatically.
              </p>
            </div>
          )}

          {totalPages > 1 ? (
            <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Blog pagination">
              <Link
                href={getPageHref(currentPage - 1)}
                aria-disabled={currentPage === 1}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-highlight text-[10.5px] uppercase tracking-[0.16em] transition ${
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
                  href={getPageHref(page)}
                  aria-current={page === currentPage ? "page" : undefined}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full font-highlight text-xs transition ${
                    page === currentPage
                      ? `${DARK_BOX} text-[#f6f3ee]`
                      : "text-slate-500 hover:bg-primary/5 hover:text-[var(--nk-primary-ink)]"
                  }`}
                >
                  {page}
                </Link>
              ))}

              <Link
                href={getPageHref(currentPage + 1)}
                aria-disabled={currentPage === totalPages}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-highlight text-[10.5px] uppercase tracking-[0.16em] transition ${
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
      </section>
    </main>
  );
}
