import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock3, Tag } from "lucide-react";
import { getBlogPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { isSanityConfigured } from "@/sanity/env";

export const revalidate = 15;

export const metadata = {
  title: "Blog",
  description:
    "Read actionable articles on image optimization, SEO performance, and creative workflow systems by ColorMind.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog | ColorMind.space",
    description:
      "Guides and tutorials on website performance, image optimization, and digital growth workflows.",
    url: "/blog",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind blog",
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

const resolveImage = (image) =>
  urlForImage(image)?.width(1200).height(720).url() ||
  image?.asset?.url ||
  image?._upload?.previewImage ||
  image?.url ||
  "/optimizer-og.png";

export default async function BlogPage() {
  const posts = await getBlogPosts();

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ColorMind Blog Posts",
    itemListElement: posts.map((post, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: post.title,
      url: `https://colormind.space/blog/${post.slug}`,
    })),
  };

  const [featured, ...restPosts] = posts;

  return (
    <main className="min-h-screen pb-16 pt-28 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="rounded-3xl border border-white/15 bg-[#070b13]/85 p-8 backdrop-blur-xl md:p-10">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">
            Editorial
          </p>
          <h1 className="font-heading text-4xl text-white md:text-6xl">
            ColorMind Blog
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-200/90 md:text-base">
            Performance, SEO, and image workflow insights you can apply quickly
            to real projects.
          </p>

          {!isSanityConfigured && (
            <div className="mt-5 rounded-xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
              Sanity is not connected yet. Add your
              `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`
              in `.env.local` to manage real posts from Studio.
            </div>
          )}
        </div>
      </section>

      {featured && (
        <section className="mx-auto mt-8 max-w-7xl px-4 md:px-6">
          <article className="grid gap-6 overflow-hidden rounded-3xl border border-white/15 bg-[#070b13]/90 p-6 md:grid-cols-[1.1fr_1fr]">
            <div className="space-y-4">
              <p className="inline-flex rounded-full border border-blue-300/35 bg-blue-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-100">
                {featured.category?.title || "Blog"}
              </p>
              <h2 className="text-2xl font-semibold leading-tight text-white md:text-3xl">
                {featured.title}
              </h2>
              <p className="text-slate-200/90">{featured.excerpt}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" />
                  {formatDate(featured.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-4 w-4" />
                  {featured.readingTime} min read
                </span>
              </div>
              <Link
                href={`/blog/${featured.slug}`}
                className="inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 font-semibold text-white transition hover:from-blue-500 hover:to-blue-400"
              >
                Read Article
              </Link>
            </div>

            <Link
              href={`/blog/${featured.slug}`}
              className="group relative h-72 overflow-hidden rounded-2xl border border-white/15 md:h-auto"
            >
              <Image
                src={resolveImage(featured.featuredImage)}
                alt={featured.featuredImage?.alt || featured.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 45vw"
              />
            </Link>
          </article>
        </section>
      )}

      <section className="mx-auto mt-10 max-w-7xl px-4 md:px-6">
        <div className="mb-5 flex items-center gap-2 text-blue-100">
          <Tag className="h-4 w-4" />
          <h3 className="text-xl font-semibold text-white md:text-2xl">
            Latest Posts
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {restPosts.map((post) => (
            <article
              key={post._id}
              className="overflow-hidden rounded-2xl border border-white/15 bg-[#070b12]/85 transition hover:-translate-y-1 hover:border-blue-300/35"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="relative block h-48 w-full"
              >
                <Image
                  src={resolveImage(post.featuredImage)}
                  alt={post.featuredImage?.alt || post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 33vw"
                />
              </Link>

              <div className="space-y-3 p-4">
                <p className="text-xs uppercase tracking-wider text-blue-200">
                  {post.category?.title || "Blog"}
                </p>
                <Link href={`/blog/${post.slug}`}>
                  <h4 className="text-xl font-semibold text-white transition hover:text-blue-100">
                    {post.title}
                  </h4>
                </Link>
                <p className="line-clamp-3 text-sm text-slate-200/85">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{formatDate(post.publishedAt)}</span>
                  <span>{post.readingTime} min read</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
