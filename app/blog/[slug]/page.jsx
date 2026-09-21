import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import slugify from "slugify";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Facebook, Linkedin, Mail, Sparkles, Twitter, Wrench } from "lucide-react";
import { getBlogPostBySlug, getBlogSlugs, getRelatedPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { getProTipsForCategory, proTipCategories } from "@/data/proTips";
import { SITE_URL } from "@/lib/site";
import { getCodedBlogPost } from "@/content/blog";

export const revalidate = 15;

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const isLocalImageUrl = (url) => typeof url === "string" && url.startsWith("/");

const resolveImage = (image, width = 1400, height = 900) =>
  (isLocalImageUrl(image?.url) && image.url) ||
  urlForImage(image)?.width(width).height(height).quality(90).url() ||
  image?.asset?.url ||
  image?.url ||
  image?._upload?.previewImage ||
  "/optimizer-og.png";

const resolveMetaImage = (image, width = 1200, height = 630) =>
  (isLocalImageUrl(image?.url) && image.url) ||
  urlForImage(image)?.width(width).height(height).quality(90).url() ||
  image?.asset?.url ||
  image?.url ||
  "/og-main.png";

const toAbsoluteUrl = (url) => {
  if (!url) return SITE_URL;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}`;
};

const cleanFaqs = (faqs = []) =>
  faqs.filter((faq) => faq?.question?.trim() && faq?.answer?.trim());

const getShareLinks = ({ title, url, description }) => [
  {
    label: "Share on X",
    href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    Icon: Twitter,
  },
  {
    label: "Share on LinkedIn",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    Icon: Linkedin,
  },
  {
    label: "Share on Facebook",
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    Icon: Facebook,
  },
  {
    label: "Share by email",
    href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${description}\n\n${url}`)}`,
    Icon: Mail,
  },
];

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
  const codedPost = getCodedBlogPost(post?.slug);
  if (codedPost?.tableOfContents?.length) return codedPost.tableOfContents;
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
          className="font-semibold text-primary underline underline-offset-4"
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
      <ul key={`list-${elements.length}`} className="my-8 space-y-3 text-slate-700">
        {bulletItems}
      </ul>
    );
    bulletItems = [];
  };

  blocks.forEach((block, index) => {
    if (block?._type === "image") {
      flushBullets();
      const src = resolveImage(block, 1200, 760);
      const alt = block?.alt || "Article image";
      elements.push(
        <figure key={block._key || `img-${index}`} className="my-12 overflow-hidden rounded-[2rem] bg-[#f6f3ee]">
          <Image src={src} alt={alt} width={1200} height={760} className="h-auto w-full object-cover" />
          {block?.caption && (
            <figcaption className="px-5 py-3 text-xs leading-6 text-slate-500">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
      return;
    }

    if (block?._type === "htmlContent") {
      flushBullets();
      if (!block.html) return;
      elements.push(
        <div
          key={block._key || `html-${index}`}
          className="article-html mb-8 text-lg leading-9 text-slate-700"
          dangerouslySetInnerHTML={{ __html: block.html }}
        />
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
        <li key={block._key || `li-${index}`} className="flex gap-4 leading-8">
          <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-primary" />
          <span>{content}</span>
        </li>
      );
      return;
    }

    flushBullets();

    if (block.style === "h2") {
      const id = headingIdFromText(plainTextFromBlock(block));
      elements.push(
        <h2 key={block._key || `h2-${index}`} id={id} className="mb-5 mt-14 font-heading text-5xl leading-[0.95] text-slate-950">
          {content}
        </h2>
      );
      return;
    }

    if (block.style === "h3") {
      const id = headingIdFromText(plainTextFromBlock(block));
      elements.push(
        <h3 key={block._key || `h3-${index}`} id={id} className="mb-4 mt-10 font-heading text-3xl leading-tight text-slate-950">
          {content}
        </h3>
      );
      return;
    }

    if (block.style === "blockquote") {
      elements.push(
        <blockquote key={block._key || `quote-${index}`} className="my-10 border-l-4 border-primary bg-[#f6f3ee] px-6 py-5 font-heading text-3xl leading-tight text-slate-950">
          {content}
        </blockquote>
      );
      return;
    }

    elements.push(
      <p key={block._key || `p-${index}`} className="mb-6 text-lg leading-9 text-slate-700">
        {content}
      </p>
    );
  });

  flushBullets();
  return elements;
}

function getQuickProTip(seedText = "") {
  const allTips = proTipCategories.flatMap((category) =>
    getProTipsForCategory(category.slug).map((tip) => ({
      category,
      tip,
    }))
  );
  const seed = [...seedText].reduce((total, char) => total + char.charCodeAt(0), 0);
  return allTips[seed % allTips.length];
}

export async function generateStaticParams() {
  const slugs = await getBlogSlugs();
  return slugs.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }) {
  if (params.slug === "why-image-optimization-is-critical-for-modern-websites") {
    return {
      alternates: {
        canonical: "/blog/why-image-optimization-is-critical-for-fast-seo-growth",
      },
      robots: {
        index: false,
        follow: true,
      },
    };
  }
  const post = await getBlogPostBySlug(params.slug);
  if (!post) {
    return {
      title: "Article",
    };
  }

  const seo = post.seo || {};
  const canonicalPath = seo.canonicalUrl || `/blog/${post.slug}`;
  const metaDescription = seo.metaDescription || post.excerpt;
  const ogTitle = seo.openGraph?.title || `${post.title} | ColorMind.space`;
  const ogDescription = seo.openGraph?.description || metaDescription;
  const ogImage = resolveMetaImage(seo.openGraph?.image || post.featuredImage, 1200, 630);
  const twitterTitle = seo.twitter?.title || ogTitle;
  const twitterDescription = seo.twitter?.description || ogDescription;
  const twitterImage = resolveMetaImage(seo.twitter?.image || seo.openGraph?.image || post.featuredImage, 1200, 630);
  const keywords = [seo.focusKeyword, ...(Array.isArray(seo.tags) ? seo.tags : [])].filter(Boolean);

  return {
    title: post.title,
    description: metaDescription,
    keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: toAbsoluteUrl(canonicalPath),
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      tags: keywords,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: seo.openGraph?.image?.alt || post.featuredImage?.alt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: twitterTitle,
      description: twitterDescription,
      images: [twitterImage],
    },
  };
}

export default async function BlogPostPage({ params }) {
  if (params.slug === "why-image-optimization-is-critical-for-modern-websites") {
    redirect("/blog/why-image-optimization-is-critical-for-fast-seo-growth");
  }
  const post = await getBlogPostBySlug(params.slug);
  if (!post) notFound();

  const codedPost = getCodedBlogPost(post.slug);
  const CodedArticle = codedPost?.Component;
  const tableOfContents = buildTableOfContents(post);
  const related = await getRelatedPosts({
    slug: post.slug,
    categorySlug: post.category?.slug,
    limit: 3,
  });
  const quickProTip = getQuickProTip(post.slug);
  const selectedTool = post.selectedTool || {
    name: "Image Optimizer",
    href: "/tools/image-optimizer",
    summary: "Compress PNG, JPG, JPEG, and WebP files while preserving visual quality.",
  };
  const faqs = cleanFaqs(post.faqs);
  const seo = post.seo || {};
  const canonicalPath = seo.canonicalUrl || `/blog/${post.slug}`;
  const canonicalUrl = toAbsoluteUrl(canonicalPath);
  const metaDescription = seo.metaDescription || post.excerpt;
  const keywords = [seo.focusKeyword, ...(Array.isArray(seo.tags) ? seo.tags : [])].filter(Boolean);
  const shareLinks = getShareLinks({
    title: post.title,
    url: canonicalUrl,
    description: metaDescription,
  });
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#blog-posting`,
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post._updatedAt || post.publishedAt,
    author: {
      "@type": "Person",
      name: post.author?.name || "ColorMind Team",
    },
    image: [resolveMetaImage(post.featuredImage, 1200, 630)],
    description: metaDescription,
    keywords,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "ColorMind.space",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
    },
  };
  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${canonicalUrl}#faq`,
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <main className="min-h-screen overflow-x-clip bg-[#fbfaf7] text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <section className="relative px-4 pb-16 pt-32 md:px-6 md:pb-24 md:pt-40">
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
        <div className="pointer-events-none absolute right-0 top-0 h-[560px] w-[560px] rounded-full bg-primary/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <Link href="/blog" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-primary transition hover:-translate-y-0.5">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dispatch
          </Link>

          <div className="mt-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-primary">
                {post.category?.title || "Field Note"} / {post.readingTime} min read
              </p>
              <h1 className="mt-5 max-w-5xl font-heading text-5xl font-medium leading-[0.9] md:text-7xl">
                {post.title}
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                {post.excerpt}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-5 text-sm text-slate-500">
                <span>{post.author?.name || "ColorMind Team"}</span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  {formatDate(post.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4 text-primary" />
                  {post.readingTime} min read
                </span>
              </div>
              {keywords.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-slate-200 bg-white/85 px-3 py-1 text-[11px] font-bold text-slate-600"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="relative min-h-[420px]">
              <div className="absolute left-0 top-10 h-56 w-44 rounded-[2rem] bg-primary/15" />
              <div className="absolute right-0 top-0 h-[420px] w-[84%] overflow-hidden rounded-[2.25rem] bg-[#f6f3ee]">
                <Image
                  src={resolveImage(post.featuredImage, 1400, 900)}
                  alt={post.featuredImage?.alt || post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 90vw, 46vw"
                  priority
                />
              </div>
              <div className="absolute bottom-0 left-10 max-w-xs rounded-[1.5rem] bg-white p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-primary">
                  Use this with
                </p>
                <h2 className="mt-3 font-heading text-3xl leading-none text-slate-950">
                  {selectedTool.name}
                </h2>
                <Link
                  href={selectedTool.href || "/tools"}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white transition hover:-translate-y-0.5"
                >
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 md:px-6 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[260px_minmax(0,760px)_260px]">
          <aside className="hidden self-start lg:sticky lg:top-[104px] lg:block">
            <div className="max-h-[calc(100vh-124px)] space-y-5 overflow-y-auto pr-2">
              <div className="rounded-[1.25rem] border border-slate-200 bg-[#fbfaf7] p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-500">
                  Article map
                </p>
                {tableOfContents.length > 0 ? (
                  <nav className="mt-5 space-y-3">
                    {tableOfContents.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block text-sm leading-6 text-slate-500 transition hover:text-primary ${
                          item.level === "h3" ? "pl-4 text-xs" : ""
                        }`}
                      >
                        {item.text}
                      </a>
                    ))}
                  </nav>
                ) : (
                  <p className="mt-5 text-sm leading-6 text-slate-500">A short read without section jumps.</p>
                )}
              </div>

              <div className="rounded-[1.25rem] border border-slate-200 bg-white p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-500">
                  Article details
                </p>
                <dl className="mt-5 space-y-4 text-sm">
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">Category</dt>
                    <dd className="mt-1 text-slate-700">{post.category?.title || "Field Note"}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">Focus keyword</dt>
                    <dd className="mt-1 text-slate-700">{seo.focusKeyword || "Not set"}</dd>
                  </div>
                  {keywords.length > 0 && (
                    <div>
                      <dt className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">Keywords</dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {keywords.map((keyword) => (
                          <span key={keyword} className="rounded-full bg-[#f6f3ee] px-2.5 py-1 text-xs text-slate-600">
                            {keyword}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="rounded-[1.25rem] border border-slate-200 bg-white p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-500">
                  Share
                </p>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {shareLinks.map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={href.startsWith("mailto:") ? undefined : "noreferrer noopener"}
                      aria-label={label}
                      title={label}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-[#fbfaf7] text-slate-600 transition hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary hover:text-white"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <article className="min-w-0">
            {CodedArticle ? <CodedArticle /> : renderBodyBlocks(post.body)}
          </article>

          <aside className="hidden self-start lg:sticky lg:top-[104px] lg:block">
            <div className="max-h-[calc(100vh-124px)] space-y-5 overflow-y-auto pr-2">
              <Link
                href={selectedTool.href || "/tools"}
                className="block rounded-[1.5rem] bg-primary p-5 text-white transition hover:-translate-y-0.5"
              >
                <Wrench className="h-6 w-6 text-white/75" />
                <h3 className="mt-5 font-heading text-3xl leading-none">
                  {selectedTool.name}
                </h3>
                <p className="mt-3 text-sm leading-6 text-white/75">
                  {selectedTool.summary}
                </p>
              </Link>
              {related.length > 0 && (
                <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-500">
                    Related
                  </p>
                  <div className="mt-4 space-y-4">
                    {related.map((item) => (
                      <Link key={item._id || item.slug} href={`/blog/${item.slug}`} className="group block">
                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">
                          {item.category?.title || "Field Note"}
                        </p>
                        <h3 className="mt-2 text-sm font-bold leading-5 text-slate-950 transition group-hover:text-primary">
                          {item.title}
                        </h3>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <Link
                href={`/pro-tips/${quickProTip.category.slug}/${quickProTip.tip.slug}`}
                className="group block rounded-[1.5rem] bg-[#f6f3ee] p-5 transition hover:-translate-y-0.5 hover:bg-primary hover:text-white"
              >
                <Sparkles className="h-6 w-6 text-primary group-hover:text-white/75" />
                <h2 className="mt-5 font-heading text-3xl leading-none text-slate-950 group-hover:text-white">
                  Quick Pro Tip
                </h2>
                <p className="mt-3 text-[10px] font-black uppercase tracking-[0.18em] text-primary group-hover:text-white/70">
                  {quickProTip.category.name}
                </p>
                <h3 className="mt-3 text-sm font-bold leading-5 text-slate-950 group-hover:text-white">
                  {quickProTip.tip.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500 group-hover:text-white/75">
                  {quickProTip.tip.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-primary group-hover:text-white">
                  Read tip
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
