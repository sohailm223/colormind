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
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* ---------------------------------------------------- readout strip */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 md:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-[var(--nk-primary-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Dispatch
        </Link>
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500">
          {post.category?.title || "Field Note"}
          <span aria-hidden="true" className="px-2 text-slate-300">
            /
          </span>
          {post.readingTime} min read
          <span aria-hidden="true" className="px-2 text-slate-300">
            /
          </span>
          {formatDate(post.publishedAt)}
        </p>
      </div>

      {/* ------------------------------------------------------- masthead */}
      <section className="px-4 md:px-6">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden">
          <div className="relative max-w-3xl">
            <h1 className="font-heading text-[clamp(2.2rem,4.8vw,4rem)] font-normal leading-[0.99] tracking-[-0.03em]">
              {post.title}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
              {post.excerpt}
            </p>

            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
              <span className="text-[var(--nk-primary-ink)]">
                {post.author?.name || "ColorMind Team"}
              </span>
              <span aria-hidden="true" className="h-px w-6 bg-slate-300" />
              <span>{formatDate(post.publishedAt)}</span>
              <span aria-hidden="true" className="h-px w-6 bg-slate-300" />
              <span>{post.readingTime} min read</span>
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------- the feature, full width */}
      <section className="px-4 pt-8 md:px-6 md:pt-10">
        <div className="mx-auto w-full max-w-6xl">
          <figure className="relative aspect-[16/9] overflow-hidden rounded-[1.75rem] bg-[#f6f3ee]">
            <Image
              src={resolveImage(post.featuredImage, 1600, 900)}
              alt={post.featuredImage?.alt || post.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 92vw, 1100px"
            />
          </figure>
        </div>
      </section>

      {/* ------------------------------------------------- body + the rail */}
      <section className="px-4 py-10 md:px-6 md:py-12">
        <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-14">
          <article className="min-w-0 max-w-[48rem]">
            {CodedArticle ? <CodedArticle /> : renderBodyBlocks(post.body)}

            {!CodedArticle && faqs.length > 0 ? (
              <ToolFaqAccordion faqs={faqs} title="Questions, answered." layout="article" />
            ) : null}
          </article>

          <aside className="space-y-9 lg:sticky lg:top-[104px] lg:max-h-[calc(100vh-136px)] lg:overflow-y-auto lg:pr-1 thin-scroll">
            {tableOfContents.length > 0 ? (
              <nav aria-label="Article map">
                <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-slate-500">
                  Article map
                </p>
                <ol className="mt-4 space-y-3">
                  {tableOfContents.map((item, index) => (
                    <li key={item.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2">
                      <span aria-hidden="true" className="font-highlight text-[10.5px] text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <a
                        href={`#${item.id}`}
                        className="text-sm leading-6 text-slate-600 transition-colors hover:text-[var(--nk-primary-ink)]"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            {/* the rail's dark box: the tool this article is written for */}
            <Link
              href={selectedTool.href || "/tools"}
              className="group relative block overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] p-6 text-[#f6f3ee]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
              />
              <span className="relative block">
                <Wrench className="h-5 w-5 text-[#b6c5a4]" aria-hidden="true" />
                <span className="mt-5 block font-highlight text-[10px] uppercase tracking-[0.2em] text-[#b6c5a4]">
                  Use this with
                </span>
                <span className="mt-3 block font-heading text-2xl leading-tight text-[#f6f3ee]">
                  {selectedTool.name}
                </span>
                <span className="mt-3 block text-sm leading-6 text-[#f6f3ee]/70">
                  {selectedTool.summary}
                </span>
                <span className="mt-5 inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[#b6c5a4]">
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </span>
            </Link>

            {related.length > 0 ? (
              <div>
                <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-slate-500">
                  Related
                </p>
                <ul className="mt-4 space-y-5">
                  {related.map((item) => (
                    <li key={item._id || item.slug}>
                      <Link href={`/blog/${item.slug}`} className="group block">
                        <span className="block font-highlight text-[10px] uppercase tracking-[0.16em] text-[var(--nk-primary-ink)]">
                          {item.category?.title || "Field Note"}
                        </span>
                        <span className="mt-2 block font-heading text-lg leading-snug text-slate-950 transition-colors group-hover:text-[var(--nk-primary-ink)]">
                          {item.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <Link
              href={`/pro-tips/${quickProTip.category.slug}/${quickProTip.tip.slug}`}
              className="group block rounded-[1.5rem] p-4 transition-colors hover:bg-primary/5"
            >
              <span className="flex items-center justify-between gap-3">
                <Sparkles className="h-4 w-4 text-[var(--nk-primary-ink)]" aria-hidden="true" />
                <span className="font-highlight text-[10px] uppercase tracking-[0.18em] text-[var(--nk-primary-ink)]">
                  {quickProTip.category.name}
                </span>
              </span>
              <span className="mt-4 block font-heading text-2xl leading-tight text-slate-950">
                Quick Pro Tip
              </span>
              <span className="mt-3 block text-sm font-semibold leading-5 text-slate-950">
                {quickProTip.tip.title}
              </span>
              <span className="mt-2 block line-clamp-2 text-xs leading-5 text-slate-600">
                {quickProTip.tip.summary}
              </span>
              <span className="mt-4 inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-slate-500 transition-colors group-hover:text-[var(--nk-primary-ink)]">
                Read tip
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>

            <div>
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-slate-500">
                Article details
              </p>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="font-highlight text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Category
                  </dt>
                  <dd className="mt-1 text-slate-700">{post.category?.title || "Field Note"}</dd>
                </div>
                <div>
                  <dt className="font-highlight text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Focus keyword
                  </dt>
                  <dd className="mt-1 text-slate-700">{seo.focusKeyword || "Not set"}</dd>
                </div>
                {keywords.length > 0 ? (
                  <div>
                    <dt className="font-highlight text-[10px] uppercase tracking-[0.16em] text-slate-400">
                      Keywords
                    </dt>
                    <dd className="mt-2 flex flex-wrap gap-2">
                      {keywords.map((keyword) => (
                        <span
                          key={keyword}
                          className="rounded-full bg-primary/5 px-2.5 py-1 font-highlight text-[10px] uppercase tracking-[0.12em] text-[var(--nk-primary-ink)]"
                        >
                          {keyword}
                        </span>
                      ))}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div>
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-slate-500">
                Share
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {shareLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={href.startsWith("mailto:") ? undefined : "noreferrer noopener"}
                    aria-label={label}
                    title={label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/5 text-slate-600 transition-colors hover:bg-primary/10 hover:text-[var(--nk-primary-ink)]"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
