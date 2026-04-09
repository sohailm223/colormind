import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import slugify from "slugify";
import { CalendarDays, Clock3 } from "lucide-react";
import { getBlogPostBySlug, getBlogPosts, getBlogSlugs, getRelatedPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";

export const revalidate = 15;

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const resolveImage = (image, width = 1400, height = 800) =>
  urlForImage(image)?.width(width).height(height).url() ||
  image?.asset?.url ||
  image?._upload?.previewImage ||
  image?.url ||
  "/optimizer-og.png";

const resolveMetaImage = (image, width = 1200, height = 630) =>
  urlForImage(image)?.width(width).height(height).url() ||
  image?.asset?.url ||
  image?.url ||
  "/og-main.png";

const plainTextFromBlock = (block) =>
  Array.isArray(block?.children)
    ? block.children.map((item) => item?.text || "").join("")
    : "";

const headingIdFromText = (text) =>
  slugify(text || "section", {
    lower: true,
    strict: true,
    trim: true,
  });

function buildTableOfContents(post) {
  if (!Array.isArray(post?.body)) return [];
  return post.body
    .filter((block) => block?._type === "block" && ["h2", "h3"].includes(block.style))
    .map((block) => {
      const text = plainTextFromBlock(block);
      return {
        id: headingIdFromText(text),
        text,
        level: block.style,
      };
    })
    .filter((item) => item.text);
}

function renderSpanWithMarks(span, markDefs = []) {
  const text = span?.text || "";
  const marks = Array.isArray(span?.marks) ? span.marks : [];
  if (!marks.length) return text;

  return marks.reduce((child, markKey, idx) => {
    if (markKey === "strong") return <strong key={`${markKey}-${idx}`}>{child}</strong>;
    if (markKey === "em") return <em key={`${markKey}-${idx}`}>{child}</em>;

    const def = markDefs.find((item) => item?._key === markKey);
    if (def?._type === "link") {
      const href = def?.href || "#";
      const external = href.startsWith("http");
      return (
        <a
          key={`${markKey}-${idx}`}
          href={href}
          className="text-blue-200 underline underline-offset-4 hover:text-blue-100"
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer noopener" : undefined}
        >
          {child}
        </a>
      );
    }

    return <span key={`${markKey}-${idx}`}>{child}</span>;
  }, text);
}

function renderBodyBlocks(blocks = []) {
  const elements = [];
  let bulletItems = [];

  const flushBullets = () => {
    if (!bulletItems.length) return;
    elements.push(
      <ul
        key={`list-${elements.length}`}
        className="mb-6 list-disc space-y-2 pl-5 text-slate-200/90"
      >
        {bulletItems}
      </ul>
    );
    bulletItems = [];
  };

  blocks.forEach((block, index) => {
    if (block?._type === "image") {
      flushBullets();
      const src = resolveImage(block, 1200, 700);
      const alt = block?.alt || "Blog image";
      elements.push(
        <figure
          key={block._key || `img-${index}`}
          className="my-8 overflow-hidden rounded-2xl border border-white/10"
        >
          <Image
            src={src}
            alt={alt}
            width={1200}
            height={700}
            className="h-auto w-full object-cover"
          />
          {block?.caption && (
            <figcaption className="bg-black/35 px-4 py-2 text-sm text-slate-300">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
      return;
    }

    if (block?._type !== "block") return;

    const children = Array.isArray(block.children) ? block.children : [];
    const markDefs = Array.isArray(block.markDefs) ? block.markDefs : [];
    const content = children.map((span, spanIndex) => (
      <span key={span._key || `${block._key || index}-span-${spanIndex}`}>
        {renderSpanWithMarks(span, markDefs)}
      </span>
    ));

    if (block.listItem === "bullet") {
      bulletItems.push(
        <li key={block._key || `li-${index}`} className="leading-7">
          {content}
        </li>
      );
      return;
    }

    flushBullets();

    if (block.style === "h2") {
      const id = headingIdFromText(plainTextFromBlock(block));
      elements.push(
        <h2
          key={block._key || `h2-${index}`}
          id={id}
          className="mb-4 mt-8 text-3xl font-semibold text-white"
        >
          {content}
        </h2>
      );
      return;
    }

    if (block.style === "h3") {
      const id = headingIdFromText(plainTextFromBlock(block));
      elements.push(
        <h3
          key={block._key || `h3-${index}`}
          id={id}
          className="mb-3 mt-7 text-2xl font-semibold text-white"
        >
          {content}
        </h3>
      );
      return;
    }

    if (block.style === "blockquote") {
      elements.push(
        <blockquote
          key={block._key || `quote-${index}`}
          className="my-6 rounded-xl border border-blue-300/25 bg-blue-300/10 px-4 py-3 text-slate-100"
        >
          {content}
        </blockquote>
      );
      return;
    }

    elements.push(
      <p
        key={block._key || `p-${index}`}
        className="mb-5 text-base leading-8 text-slate-200/90"
      >
        {content}
      </p>
    );
  });

  flushBullets();
  return elements;
}

export async function generateStaticParams() {
  const slugs = await getBlogSlugs();
  return slugs.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }) {
  const post = await getBlogPostBySlug(params.slug);
  if (!post) {
    return {
      title: "Blog Post",
    };
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: `${post.title} | ColorMind.space`,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      type: "article",
      publishedTime: post.publishedAt,
      images: [
        {
          url: resolveMetaImage(post.featuredImage, 1200, 630),
          width: 1200,
          height: 630,
          alt: post.featuredImage?.alt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | ColorMind.space`,
      description: post.excerpt,
      images: [resolveMetaImage(post.featuredImage, 1200, 630)],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const post = await getBlogPostBySlug(params.slug);
  if (!post) notFound();

  const tableOfContents = buildTableOfContents(post);
  const related = await getRelatedPosts({
    slug: post.slug,
    categorySlug: post.category?.slug,
    limit: 3,
  });

  const fallbackToolPromo = {
    title: "Optimize Images",
    description: "Compress JPG, PNG, and WebP images without visible quality loss.",
    buttonText: "Try Image Optimizer",
    buttonHref: "/tools/image-optimizer",
    image: {
      url: "/optimizer-og.png",
      alt: "Image optimizer preview",
    },
  };

  const toolPromo = { ...fallbackToolPromo, ...(post.toolPromo || {}) };
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: {
      "@type": "Person",
      name: post.author?.name || "ColorMind Team",
    },
    image: [resolveMetaImage(post.featuredImage, 1200, 630)],
    description: post.excerpt,
    mainEntityOfPage: `https://colormind.space/blog/${post.slug}`,
    publisher: {
      "@type": "Organization",
      name: "ColorMind.space",
      logo: {
        "@type": "ImageObject",
        url: "https://colormind.space/logo.png",
      },
    },
  };

  return (
    <main className="min-h-screen pb-16 pt-28 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid gap-8 rounded-3xl border border-white/15 bg-[#070b13]/85 p-8 md:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4">
            <p className="inline-flex rounded-full border border-blue-300/35 bg-blue-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-100">
              {post.category?.title || "Blog"}
            </p>
            <h1 className="text-4xl  leading-relaxed md:text-5xl font-heading">
              {post.title}
            </h1>
            <p className="max-w-xl text-base text-slate-200/90">
              {post.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <span>{post.author?.name || "ColorMind Team"}</span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-4 w-4" />
                {formatDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-4 w-4" />
                {post.readingTime} min read
              </span>
            </div>
            <Link
              href={toolPromo.buttonHref || "/tools/image-optimizer"}
              className="inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 font-semibold text-white transition hover:from-blue-500 hover:to-blue-400"
            >
              {toolPromo.buttonText || "Try Tool"}
            </Link>
          </div>

          <div className="relative h-72 overflow-hidden rounded-2xl border border-white/15 md:h-full">
            <Image
              src={resolveImage(post.featuredImage, 1400, 900)}
              alt={post.featuredImage?.alt || post.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 45vw"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mx-auto mt-10 grid max-w-7xl gap-8 px-4 md:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="rounded-3xl border border-white/12 bg-[#050b17]/90 p-6 md:p-8">
          {renderBodyBlocks(post.body)}
        </article>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-white/12 bg-[#0d1729] p-4">
            <h3 className="mb-3 text-lg font-semibold text-white">Contents</h3>
            {tableOfContents.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {tableOfContents.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={`block text-slate-300 transition hover:text-blue-100 ${
                        item.level === "h3" ? "pl-4 text-xs" : ""
                      }`}
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No headings yet.</p>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-blue-300/30 bg-gradient-to-br from-blue-600/30 to-blue-500/30">
            <div className="relative h-40 w-full">
              <Image
                src={
                  resolveImage(toolPromo.image, 900, 500) ||
                  "/optimizer-og.png"
                }
                alt={toolPromo.image?.alt || toolPromo.title || "Tool promo image"}
                fill
                className="contain object-contain max-w-[220px]"
                sizes="180px"
              />
            </div>
            <div className="space-y-2 p-4">
              <h4 className="text-lg font-semibold text-white">
                {toolPromo.title || "Optimize Images"}
              </h4>
              <p className="text-sm text-slate-200/90">
                {toolPromo.description}
              </p>
              <Link
                href={toolPromo.buttonHref || "/tools/image-optimizer"}
                className="inline-flex rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                {toolPromo.buttonText || "Open Tool"}
              </Link>
            </div>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="mx-auto mt-12 max-w-7xl px-4 md:px-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-white">Related Blogs</h2>
            <Link
              href="/blog"
              className="text-sm font-semibold text-blue-100 hover:text-blue-200"
            >
              View all posts
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {related.map((item) => (
              <article
                key={item._id}
                className="overflow-hidden rounded-2xl border border-white/15 bg-[#070b12]/85"
              >
                <Link href={`/blog/${item.slug}`} className="relative block h-44">
                  <Image
                    src={resolveImage(item.featuredImage, 900, 540)}
                    alt={item.featuredImage?.alt || item.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                  />
                </Link>
                <div className="space-y-2 p-4">
                  <p className="text-xs uppercase tracking-wider text-blue-200">
                    {item.category?.title || "Blog"}
                  </p>
                  <Link href={`/blog/${item.slug}`}>
                    <h3 className="text-lg font-semibold text-white transition hover:text-blue-100">
                      {item.title}
                    </h3>
                  </Link>
                  <p className="line-clamp-2 text-sm text-slate-200/85">
                    {item.excerpt}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
