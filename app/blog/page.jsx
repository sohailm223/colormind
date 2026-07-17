import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3, Sparkles } from "lucide-react";
import { getBlogPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { isSanityConfigured } from "@/sanity/env";

export const revalidate = 15;

export const metadata = {
  title: "Dispatch",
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
    title: "Dispatch | ColorMind.space",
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

export default async function BlogPage() {
  const posts = await getBlogPosts();
  const [featured, second, third, ...restPosts] = posts;
  const categories = [...new Map(posts.map((post) => [post.category?.slug || "field-note", post.category?.title || "Field Note"])).values()];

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
    <main className="min-h-screen overflow-hidden bg-[#fbfaf7] pb-20 pt-28 text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <section className="relative px-4 pb-16 md:px-6 md:pb-24">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[760px] opacity-70">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(rgba(108,121,96,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(108,121,96,0.08) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />
        </div>
        <div className="pointer-events-none absolute left-1/2 top-6 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Editorial notes
              </p>
              <h1 className="mt-7 max-w-4xl font-heading text-[4.4rem] font-medium leading-[0.82] md:text-[8.5rem]">
                Ideas for
                <span className="block italic text-primary">faster</span>
                launches.
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                Practical writing on performance, image workflows, SEO, and the tiny product decisions
                that make a website feel sharper.
              </p>

              {!isSanityConfigured && (
                <p className="mt-6 max-w-xl rounded-2xl bg-amber-100 px-4 py-3 text-sm leading-6 text-amber-800">
                  Sanity is not connected yet. Add your Sanity project settings in `.env.local`
                  when you are ready to manage live posts from Studio.
                </p>
              )}
            </div>

            {featured && (
              <div className="relative min-h-[470px]">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="group absolute right-0 top-0 block h-[360px] w-[74%] overflow-hidden rounded-[2rem] bg-slate-200 md:h-[430px]"
                >
                  <Image
                    src={resolveImage(featured.featuredImage)}
                    alt={featured.featuredImage?.alt || featured.title}
                    fill
                    priority
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width: 1024px) 80vw, 42vw"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
                </Link>
                <div className="absolute bottom-0 left-0 max-w-md rounded-[1.7rem] bg-white p-6">
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                    Featured / {featured.category?.title || "Field Note"}
                  </p>
                  <Link href={`/blog/${featured.slug}`}>
                    <h2 className="mt-4 font-heading text-4xl leading-[0.95] text-slate-950 transition hover:text-primary">
                      {featured.title}
                    </h2>
                  </Link>
                  <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-600">
                    {featured.excerpt}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-4 w-4 text-primary" />
                      {formatDate(featured.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-4 w-4 text-primary" />
                      {featured.readingTime} min read
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-3">
            {categories.map((category) => (
              <span
                key={category}
                className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-600"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      </section>

      {(second || third) && (
        <section className="bg-white px-4 py-16 md:px-6 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2">
            {[second, third].filter(Boolean).map((post, index) => (
              <Link
                key={post._id}
                href={`/blog/${post.slug}`}
                className="group grid gap-5 md:grid-cols-[0.8fr_1fr] md:items-center"
              >
                <div className={`relative h-72 overflow-hidden rounded-[2rem] bg-[#f6f3ee] ${index === 1 ? "md:order-2" : ""}`}>
                  <Image
                    src={resolveImage(post.featuredImage)}
                    alt={post.featuredImage?.alt || post.title}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 30vw"
                  />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                    {post.category?.title || "Field Note"}
                  </p>
                  <h2 className="mt-4 font-heading text-4xl leading-[0.95] text-slate-950 transition group-hover:text-primary">
                    {post.title}
                  </h2>
                  <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-600">
                    {post.excerpt}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">
                    Read the note
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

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
            <p className="max-w-md text-sm leading-7 text-slate-600">
              A running notebook for creative web teams: what to optimize, what to avoid,
              and what to ship next.
            </p>
          </div>

          <div className="mt-12 divide-y divide-slate-300/70">
            {restPosts.map((post, index) => (
              <Link
                key={post._id}
                href={`/blog/${post.slug}`}
                className="group grid gap-6 py-8 transition md:grid-cols-[120px_1fr_180px] md:items-center"
              >
                <span className="font-heading text-6xl leading-none text-primary/25 transition group-hover:text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                    {post.category?.title || "Field Note"}
                  </p>
                  <h3 className="mt-3 font-heading text-3xl leading-tight text-slate-950 transition group-hover:text-primary md:text-5xl">
                    {post.title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                    {post.excerpt}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 md:block md:space-y-2 md:text-right">
                  <p>{formatDate(post.publishedAt)}</p>
                  <p>{post.readingTime} min read</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
