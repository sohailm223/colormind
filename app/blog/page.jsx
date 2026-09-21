import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Clock3, Sparkles, Tags, UserRound } from "lucide-react";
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
      ? `Showing ${pageStart + 1}-${Math.min(pageStart + paginatedPosts.length, posts.length)} of ${posts.length} posts.`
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
    <main className="tool-startup-bg min-h-screen overflow-hidden pb-20 pt-28 text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <section className="relative px-4 pb-14 md:px-6 md:pb-20">
        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="tool-startup-eyebrow w-fit">
                <Sparkles className="h-3.5 w-3.5" />
                Editorial notes
              </p>
              <h1 className="tool-startup-title mt-6 max-w-4xl text-[clamp(3.25rem,8vw,6.6rem)] leading-[0.88]">
                Practical notes for
                <span className="block bg-gradient-to-r from-primary via-slate-500 to-amber-500 bg-clip-text italic text-transparent">
                  faster builds.
                </span>
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                Practical writing on performance, image workflows, SEO, and the tiny product decisions
                that make a website feel sharper.
              </p>
              <div className="mt-8 grid max-w-sm grid-cols-2 divide-x divide-slate-300 border-y border-slate-300 py-5">
                {[
                  [posts.length || 0, "articles"],
                  [categories.length || 0, "topics"],
                ].map(([value, label]) => (
                  <div key={label} className="px-4 first:pl-0">
                    <p className="font-heading text-3xl leading-none text-slate-950">{value}</p>
                    <p className="mt-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              {!isSanityConfigured && (
                <p className="mt-6 max-w-xl rounded-2xl bg-amber-100 px-4 py-3 text-sm leading-6 text-amber-800">
                  Sanity is not connected yet. Add your Sanity project settings in `.env.local`
                  when you are ready to manage live posts from Studio.
                </p>
              )}
            </div>

            {featured && (
              <div className="relative min-h-[500px] overflow-hidden rounded-[2rem] bg-white/80 p-3 ring-1 ring-slate-200/80">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="group relative block h-[300px] overflow-hidden rounded-[1.5rem] bg-slate-200 md:h-[390px]"
                >
                  <Image
                    src={resolveImage(featured.featuredImage)}
                    alt={featured.featuredImage?.alt || featured.title}
                    fill
                    priority
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width: 1024px) 80vw, 42vw"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
                </Link>
                <div className="p-5 md:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                      <BookOpen className="h-3.5 w-3.5" />
                      Featured / {featured.category?.title || "Field Note"}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#eef2e8] px-3 py-1 text-xs font-bold text-primary">
                      <Clock3 className="h-3.5 w-3.5" />
                      {featured.readingTime} min read
                    </span>
                  </div>
                  <Link href={`/blog/${featured.slug}`}>
                    <h2 className="mt-4 font-heading text-4xl leading-[0.95] text-slate-950 transition hover:text-primary md:text-5xl">
                      {featured.title}
                    </h2>
                  </Link>
                  <p className="mt-4 line-clamp-2 text-sm leading-7 text-slate-600">
                    {featured.excerpt}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-4 w-4 text-primary" />
                      {formatDate(featured.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserRound className="h-4 w-4 text-primary" />
                      {featured.author?.name || "ColorMind Team"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-slate-300 pt-6">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/blog/category/${category.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-600 ring-1 ring-slate-200/80"
              >
                <Tags className="h-3.5 w-3.5 text-primary" />
                {category.title}
                <span className="rounded-full bg-[#eef2e8] px-2 py-0.5 text-[10px] text-primary">
                  {category.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 md:px-6 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.34em] text-slate-500">
                Latest
              </p>
              <h2 className="mt-4 font-heading text-5xl leading-[0.9] text-slate-950 md:text-7xl">
                Fresh field
                <span className="block italic text-slate-500">notes.</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-slate-600 md:text-right">{showingLabel}</p>
          </div>

          {paginatedPosts.length > 0 ? (
            <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {paginatedPosts.map((post, index) => (
              <Link
                key={post._id || post.slug}
                href={`/blog/${post.slug}`}
                className={`group relative overflow-hidden rounded-[1.6rem] bg-white/88 ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:ring-primary/30 ${
                  index === 0
                    ? "md:col-span-2 xl:col-span-2 md:grid md:min-h-[360px] md:grid-cols-[0.95fr_1.05fr]"
                    : "flex min-h-[500px] flex-col"
                }`}
              >
                <div className={`relative overflow-hidden bg-[#f6f3ee] ${index === 0 ? "h-72 md:h-full" : "h-64"}`}>
                  <Image
                    src={resolveImage(post.featuredImage)}
                    alt={post.featuredImage?.alt || post.title}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    priority={currentPage === 1 && index < 2}
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/5 to-transparent opacity-70 transition group-hover:opacity-50" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-primary backdrop-blur">
                      {post.category?.title || "Field Note"}
                    </span>
                    <span className="rounded-full bg-slate-950/70 px-3 py-1 text-[10px] font-bold text-white backdrop-blur">
                      {post.readingTime} min read
                    </span>
                  </div>
                </div>
                <div className={`flex flex-1 flex-col ${index === 0 ? "p-7 md:p-8" : "p-6"}`}>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    <span className="rounded-full bg-[#f6f3ee] px-3 py-1">
                      {formatDate(post.publishedAt)}
                    </span>
                    <span className="rounded-full bg-[#f6f3ee] px-3 py-1">
                      {post.author?.name || "ColorMind Team"}
                    </span>
                  </div>
                  <h3 className={`mt-5 font-heading leading-[0.95] text-slate-950 transition group-hover:text-primary ${
                    index === 0 ? "text-4xl md:text-5xl" : "text-3xl"
                  }`}>
                    {post.title}
                  </h3>
                  <p className={`mt-4 text-sm leading-7 text-slate-600 ${index === 0 ? "line-clamp-3" : "line-clamp-2"}`}>
                    {post.excerpt}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {post.selectedTool?.name && (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                        {post.selectedTool.name}
                      </span>
                    )}
                    {getKeywords(post).map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-4 pt-6">
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#f6f3ee] px-4 py-2 text-sm font-bold text-primary transition group-hover:bg-primary group-hover:text-white">
                      Read article
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-[1.5rem] bg-white/80 px-6 py-12 text-center ring-1 ring-slate-200/80">
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary">
                Sanity content only
              </p>
              <h3 className="mt-4 font-heading text-4xl leading-none text-slate-950">
                No published blog posts yet.
              </h3>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">
                Publish posts in Sanity Studio and they will appear here automatically.
              </p>
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-12 flex flex-wrap items-center justify-center gap-3" aria-label="Blog pagination">
              <Link
                href={getPageHref(currentPage - 1)}
                aria-disabled={currentPage === 1}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${
                  currentPage === 1
                    ? "pointer-events-none bg-white/60 text-slate-400"
                    : "bg-white text-slate-700 ring-1 ring-slate-200/80 hover:-translate-y-0.5 hover:text-primary hover:ring-primary/30"
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Link>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <Link
                  key={page}
                  href={getPageHref(page)}
                  aria-current={page === currentPage ? "page" : undefined}
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold transition ${
                    page === currentPage
                      ? "bg-primary text-white"
                      : "bg-white text-slate-700 ring-1 ring-slate-200/80 hover:-translate-y-0.5 hover:text-primary hover:ring-primary/30"
                  }`}
                >
                  {page}
                </Link>
              ))}

              <Link
                href={getPageHref(currentPage + 1)}
                aria-disabled={currentPage === totalPages}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${
                  currentPage === totalPages
                    ? "pointer-events-none bg-white/60 text-slate-400"
                    : "bg-white text-slate-700 ring-1 ring-slate-200/80 hover:-translate-y-0.5 hover:text-primary hover:ring-primary/30"
                }`}
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Link>
            </nav>
          )}
        </div>
      </section>
    </main>
  );
}
