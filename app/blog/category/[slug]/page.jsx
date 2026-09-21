import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Layers3 } from "lucide-react";
import { getBlogCategory, getBlogCategorySlugs, getBlogPostsByCategory } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { SITE_URL } from "@/lib/site";

export const revalidate = 15;

const resolveImage = (image) =>
  urlForImage(image)?.width(1200).height(800).quality(90).url() || image?.asset?.url || image?.url || "/optimizer-og.png";

const formatDate = (value) => new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export async function generateStaticParams() {
  return getBlogCategorySlugs();
}

export async function generateMetadata({ params }) {
  const category = await getBlogCategory(params.slug);
  if (!category) return { title: "Blog category" };
  const title = `${category.title} Articles`;
  const description = category.description || `Read the latest ${category.title} guides and practical tutorials from ColorMind.`;
  return {
    title,
    description,
    alternates: { canonical: `/blog/category/${category.slug}` },
    openGraph: { title: `${title} | ColorMind.space`, description, url: `/blog/category/${category.slug}`, images: ["/og-main.png"] },
  };
}

export default async function BlogCategoryPage({ params }) {
  const [category, posts] = await Promise.all([getBlogCategory(params.slug), getBlogPostsByCategory(params.slug)]);
  if (!category) notFound();

  const pageUrl = `${SITE_URL}/blog/category/${category.slug}`;
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.title} Articles`,
    description: category.description,
    url: pageUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({ "@type": "ListItem", position: index + 1, name: post.title, url: `${SITE_URL}/blog/${post.slug}` })),
    },
  };

  return (
    <main className="tool-startup-bg min-h-screen pb-24 pt-28 text-slate-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <section className="px-4 pb-14 pt-8 md:px-6 md:pb-20 md:pt-14">
        <div className="mx-auto max-w-7xl">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-primary"><ArrowLeft className="h-4 w-4" />All articles</Link>
          <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><Layers3 className="h-4 w-4" />Blog category</p>
              <h1 className="mt-6 max-w-5xl font-heading text-[clamp(3.5rem,8vw,7rem)] font-normal leading-[0.88] tracking-[-0.035em]">{category.title}</h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">{category.description || `Practical ${category.title} articles, field notes, and implementation guides.`}</p>
            </div>
            <p className="font-highlight text-sm text-slate-500">{posts.length} {posts.length === 1 ? "article" : "articles"}</p>
          </div>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto max-w-7xl">
          {posts.length ? (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post, index) => (
                <article key={post._id || post.slug} className={index === 0 ? "md:col-span-2 xl:col-span-2" : ""}>
                  <Link href={`/blog/${post.slug}`} className="group block">
                    <div className={`relative overflow-hidden rounded-[2rem] bg-slate-200 ${index === 0 ? "aspect-[16/8]" : "aspect-[4/3]"}`}>
                      <Image src={resolveImage(post.featuredImage)} alt={post.featuredImage?.alt || post.title} fill className="object-cover transition duration-700 group-hover:scale-105" sizes={index === 0 ? "(max-width: 1280px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"} priority={index === 0} />
                      <span className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                      <span className="absolute bottom-5 left-5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-primary backdrop-blur">{category.title}</span>
                    </div>
                    <div className="pt-6">
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-primary" />{formatDate(post.publishedAt)}</span>
                        <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-primary" />{post.readingTime} min</span>
                      </div>
                      <h2 className={`mt-4 font-heading font-normal leading-[1.02] transition group-hover:text-primary ${index === 0 ? "text-4xl md:text-5xl" : "text-3xl"}`}>{post.title}</h2>
                      <p className="mt-4 line-clamp-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
                      <span className="mt-5 inline-flex items-center gap-2 border-b border-slate-950 pb-1 text-sm font-bold transition group-hover:border-primary group-hover:text-primary">Read article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center">
              <h2 className="font-heading text-4xl font-normal">No articles in this category yet.</h2>
              <Link href="/blog" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary">Browse all articles <ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
