import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Layers3 } from "lucide-react";
import { getBlogCategory, getBlogCategorySlugs, getBlogPostsByCategory } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

export const revalidate = 15;

const resolveImage = (image) =>
  urlForImage(image)?.width(1200).height(800).quality(82).url() || image?.asset?.url || image?.url || "/optimizer-og.png";

const formatDate = (value) => new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export async function generateStaticParams() {
  return getBlogCategorySlugs();
}

const buildCategoryDescription = (category, articleCount) => {
  const existing = category.description?.trim();
  if (existing && existing.length >= 120 && existing.length <= 160) return existing;
  const countLabel = `${articleCount} ${articleCount === 1 ? "article" : "articles"}`;
  return `Explore ${category.title} guides from PixHolm, including ${countLabel} with practical advice, examples and tools for your website workflow.`;
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [category, posts] = await Promise.all([getBlogCategory(slug), getBlogPostsByCategory(slug)]);
  if (!category) return { title: "Blog category" };
  const title = `${category.title} Articles`;
  const description = buildCategoryDescription(category, posts.length);
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/blog/category/${category.slug}` },
    openGraph: { title: `${title} | PixHolm`, description, url: `/blog/category/${category.slug}`, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: `${title} | PixHolm`, description, images: ["/opengraph-image"] },
  };
}

export default async function BlogCategoryPage({ params }) {
  const { slug } = await params;
  const [category, posts] = await Promise.all([getBlogCategory(slug), getBlogPostsByCategory(slug)]);
  if (!category) notFound();

  const pageUrl = `${SITE_URL}/blog/category/${category.slug}`;
  const itemListSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        name: `${category.title} Articles`,
        description: buildCategoryDescription(category, posts.length),
        url: pageUrl,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${pageUrl}#article-list` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#article-list`,
        name: `${category.title} Articles`,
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
          { "@type": "ListItem", position: 3, name: category.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main
      className="bg-[#fbfaf7] pb-24 pt-28 text-slate-950 md:pt-32"
      style={{
        "--nk-ink": "#151310",
        "--nk-primary": "#6c7960",
        "--nk-primary-ink": "color-mix(in_srgb,var(--nk-primary)_80%,var(--nk-ink))",
      }}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }} />
      <section className="px-4 pb-14 pt-8 md:px-6 md:pb-20 md:pt-14">
        <div className="mx-auto max-w-7xl">
          <Link href="/blog" className="inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-[var(--nk-primary-ink)]"><ArrowLeft className="h-3.5 w-3.5" />All articles</Link>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.24em] text-[var(--nk-primary-ink)]"><Layers3 className="h-3.5 w-3.5" />Blog category</p>
              <h1 className="mt-6 max-w-4xl font-heading text-[clamp(2.4rem,5.6vw,4.6rem)] font-normal leading-[0.98] tracking-[-0.03em]">{category.title}</h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">{buildCategoryDescription(category, posts.length)}</p>
            </div>
            <p className="font-highlight text-[15px] uppercase tracking-[0.2em] text-slate-500">{posts.length} {posts.length === 1 ? "article" : "articles"}</p>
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
                    <div className={`relative overflow-hidden rounded-[1.5rem] bg-[#f6f3ee] ${index === 0 ? "aspect-[16/8]" : "aspect-[4/3]"}`}>
                      <Image src={resolveImage(post.featuredImage)} alt={post.featuredImage?.alt || post.title} fill className="object-cover transition duration-700 group-hover:scale-105" sizes={index === 0 ? "(max-width: 1280px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"} priority={index === 0} />
                      <span className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
                    </div>
                    <div className="pt-6">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-highlight text-[15px] uppercase tracking-[0.16em] text-slate-500">
                        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-[var(--nk-primary-ink)]" />{formatDate(post.publishedAt)}</span>
                        <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-[var(--nk-primary-ink)]" />{post.readingTime} min</span>
                      </div>
                      <h2 className={`mt-4 font-heading font-normal leading-[1.02] transition group-hover:text-primary ${index === 0 ? "text-4xl md:text-5xl" : "text-3xl"}`}>{post.title}</h2>
                      <p className="mt-4 line-clamp-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
                      <span className="mt-5 inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.18em] text-slate-500 transition-colors group-hover:text-[var(--nk-primary-ink)]">Read article <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center">
              <h2 className="font-heading text-4xl font-normal">No articles in this category yet.</h2>
              <Link href="/blog" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">Browse all articles <ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
