import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import slugify from "slugify";
import { ArrowDown, ArrowLeft, ArrowRight, CalendarDays, Clock3, Facebook, Linkedin, Mail, Sparkles, Twitter, Wrench } from "lucide-react";
import { getBlogPostBySlug, getBlogSlugs, getRelatedPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { getProTipsForCategory, proTipCategories } from "@/data/proTips";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";
import { getCodedBlogPost } from "@/content/blog";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { tagToSlug } from "@/lib/blog/tags";
import { sanitizeCmsHtml } from "@/lib/blog/sanitizeCmsHtml.mjs";
import AdUnit from "@/components/AdUnit";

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
  urlForImage(image)?.width(width).height(height).quality(82).url() ||
  image?.asset?.url ||
  image?.url ||
  image?._upload?.previewImage ||
  "/optimizer-og.png";

const resolveMetaImage = (image, width = 1200, height = 630) =>
  (isLocalImageUrl(image?.url) && image.url) ||
  urlForImage(image)?.width(width).height(height).quality(82).url() ||
  image?.asset?.url ||
  image?.url ||
  "/opengraph-image";

const toAbsoluteUrl = (url) => {
  if (!url) return SITE_URL;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname === "www.pixholm.com" || parsed.hostname === "pixholm.com") {
        return `${SITE_URL}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
    } catch {
      return url;
    }
    return url;
  }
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
      const safeHtml = sanitizeCmsHtml(block.html);
      if (!safeHtml) return;
      elements.push(
        <div
          key={block._key || `html-${index}`}
          className="article-html mb-8 text-lg leading-9 text-slate-700"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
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
        <h2 key={block._key || `h2-${index}`} id={id} className="mb-4 mt-10 font-heading text-2xl leading-tight text-slate-950 md:text-3xl">
          {content}
        </h2>
      );
      return;
    }

    if (block.style === "h3") {
      const id = headingIdFromText(plainTextFromBlock(block));
      elements.push(
        <h3 key={block._key || `h3-${index}`} id={id} className="mb-3 mt-8 font-heading text-xl leading-tight text-slate-950 md:text-2xl">
          {content}
        </h3>
      );
      return;
    }

    if (block.style === "blockquote") {
      elements.push(
        <blockquote key={block._key || `quote-${index}`} className="my-10 border-l-2 border-primary/40 bg-primary/5 px-6 py-5 font-heading text-xl leading-snug text-slate-950 md:text-2xl">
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

/* With no other articles on the shelf (only one coded post exists), "read
   next" falls back to the knowledge base, seeded by the slug so it is stable. */
function getKeepReadingTips(seedText = "", count = 3) {
  const allTips = proTipCategories.flatMap((category) =>
    getProTipsForCategory(category.slug).map((tip) => ({ category, tip }))
  );
  const seed = [...seedText].reduce((total, char) => total + char.charCodeAt(0), 0);
  return Array.from({ length: count }, (_, index) => allTips[(seed + index + 1) % allTips.length]);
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

const buildPostTitle = (title) =>
  title.length <= 48 ? `${title} | PixHolm` : title;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === "why-image-optimization-is-critical-for-modern-websites") {
    return {
      alternates: {
        canonical: `${SITE_URL}/blog/why-image-optimization-is-critical-for-fast-seo-growth`,
      },
      robots: {
        index: false,
        follow: true,
      },
    };
  }
  const post = await getBlogPostBySlug(slug);
  if (!post || post.redirectTo) {
    /* Nothing at this address, or it has moved: the redirect carries the
       metadata the destination already declares, so this page needs none. */
    return {
      title: "Article",
      robots: { index: false, follow: true },
    };
  }

  const seo = post.seo || {};
  const canonicalPath = seo.canonicalUrl || `/blog/${post.slug}`;
  const metaDescription = seo.metaDescription || post.excerpt;
  const ogTitle = seo.openGraph?.title || `${post.title} | PixHolm.com`;
  const ogDescription = seo.openGraph?.description || metaDescription;
  const ogImage = resolveMetaImage(seo.openGraph?.image || post.featuredImage, 1200, 630);
  const twitterTitle = seo.twitter?.title || ogTitle;
  const twitterDescription = seo.twitter?.description || ogDescription;
  const twitterImage = resolveMetaImage(seo.twitter?.image || seo.openGraph?.image || post.featuredImage, 1200, 630);
  const keywords = [seo.focusKeyword, ...(Array.isArray(seo.tags) ? seo.tags : [])].filter(Boolean);

  return {
    // The layout template appends "| PixHolm"; titles that already run long
    // (64+ characters) would be truncated in a SERP, so the brand is dropped
    // rather than the keyword.
    title: { absolute: buildPostTitle(post.title) },
    description: metaDescription,
    keywords,
    alternates: {
      canonical: toAbsoluteUrl(canonicalPath),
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
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  /*
   * A retired slug resolves to wherever the article lives now. The service only
   * returns redirectTo when neither the CMS nor the repo has an article at the
   * requested slug, so a published record always keeps its own URL.
   */
  if (post?.redirectTo) redirect(`/blog/${post.redirectTo}`);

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
  const keepReading = related.length > 0 ? [] : getKeepReadingTips(post.slug);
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
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#blog-posting`,
    headline: post.title,
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    ...(post._updatedAt || post.publishedAt
      ? { dateModified: post._updatedAt || post.publishedAt }
      : {}),
    author:
      post.author?.name && post.author.name !== "PixHolm Team"
        ? {
            "@type": "Person",
            name: post.author.name,
            url: `${SITE_URL}/about`,
          }
        : {
            "@id": `${SITE_URL}/#organization`,
          },
    image: [toAbsoluteUrl(resolveMetaImage(post.featuredImage, 1200, 630))],
    description: metaDescription,
    keywords,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
        width: 512,
        height: 512,
      },
    },
    inLanguage: "en-US",
  };
  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      ...(post.category?.slug && post.category?.title
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: post.category.title,
              item: `${SITE_URL}/blog/category/${post.category.slug}`,
            },
            { "@type": "ListItem", position: 4, name: post.title, item: canonicalUrl },
          ]
        : [{ "@type": "ListItem", position: 3, name: post.title, item: canonicalUrl }]),
    ],
  };
  const faqSchema =
    faqs.length > 0
      ? {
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
  const pageSchema = {
    "@context": "https://schema.org",
    "@graph": [
      articleSchema,
      breadcrumbSchema,
      ...(faqSchema ? [faqSchema] : []),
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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(pageSchema) }}
      />

      {/* ---------------------------------------------------- readout strip */}
      <div className="mx-auto flex w-full max-w-[1300px] items-center px-4 py-5 md:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-highlight text-sm uppercase tracking-normal text-slate-500 transition hover:text-[var(--nk-primary-ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dispatch
          </Link>
          {post.category?.slug ? (
            <Link
              href={`/blog/category/${post.category.slug}`}
              className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-[var(--nk-primary-ink)] transition hover:bg-primary/15"
            >
              {post.category.title}
            </Link>
          ) : null}
        </div>
      </div>

      {/* ------------------------- hero: title and info left, image right */}
      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-[1300px]">
          <div className="grid gap-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-12">
          <div className="relative min-w-0 py-4 lg:py-8">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{post.category?.title || "Field note"}</p>
            <h1 className="max-w-[22ch] font-heading text-[clamp(2rem,3.8vw,3.35rem)] leading-[1.02] tracking-[-0.025em]">
              {post.title}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">{post.excerpt}</p>

            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-highlight text-sm uppercase tracking-normal text-slate-500">
              <span className="text-[var(--nk-primary-ink)]">
                {post.author?.name || "PixHolm Team"}
              </span>
              <span aria-hidden="true" className="h-px w-6 bg-slate-300" />
              <span>{formatDate(post.publishedAt)}</span>
              <span aria-hidden="true" className="h-px w-6 bg-slate-300" />
              <span>{post.readingTime} min read</span>
              {tableOfContents.length > 0 ? (
                <>
                  <span aria-hidden="true" className="h-px w-6 bg-slate-300" />
                  <span>{tableOfContents.length} sections</span>
                </>
              ) : null}
            </p>

            <nav aria-label="Jump to article recommendations" className="mt-7 flex flex-wrap gap-3">
              <a
                href="#article-tool"
                className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--nk-ink)] px-5 py-2.5 text-[15px] font-semibold text-[#f6f3ee] transition hover:bg-[var(--nk-primary-ink)]"
              >
                <Wrench className="h-4 w-4" aria-hidden="true" />
                Try {selectedTool.name}
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
              <a
                href="#article-pro-tip"
                className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--nk-ink)]/15 bg-white/55 px-5 py-2.5 text-[15px] font-semibold text-[var(--nk-ink)] transition hover:bg-white"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Pro tips
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
            </nav>
          </div>

          <div className="relative min-h-[300px] overflow-hidden rounded-[1.5rem] bg-[var(--nk-primary)] shadow-[0_20px_55px_rgba(15,23,42,0.09)] sm:min-h-[380px] lg:min-h-[440px]">
            <figure className="absolute inset-0 bg-[#f6f3ee]">
              <Image
                src={resolveImage(post.featuredImage, 1400, 960)}
                alt={post.featuredImage?.alt || post.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 92vw, 46vw"
              />
            </figure>
            <span aria-hidden="true" className="absolute bottom-0 left-0 h-1.5 w-2/5 bg-[var(--nk-primary)]" />
          </div>
          </div>
        </div>
      </section>

      {/* -------------------------- article map, reading column and follow-ons */}
      <section className="px-4 pb-12 pt-10 md:px-6 md:pb-16 md:pt-12">
        <div className="mx-auto grid w-full max-w-[1300px] gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-16">
          {/* ------------------------------------------------ left rail */}
          <aside className="space-y-5 lg:sticky lg:top-[104px]">
            <div>
              <p className="font-highlight text-sm uppercase tracking-normal text-slate-500">
                Article map
              </p>
              {tableOfContents.length > 0 ? (
                <ol className="mt-4 space-y-3">
                  {tableOfContents.map((item, index) => (
                    <li key={item.id} className="grid grid-cols-[1.6rem_minmax(0,1fr)] gap-2">
                      <span aria-hidden="true" className="font-highlight text-sm text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <a
                        href={`#${item.id}`}
                        className="text-[15px] leading-6 text-slate-600 transition-colors hover:text-[var(--nk-primary-ink)]"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-[15px] leading-6 text-slate-500">
                  A short read without section jumps.
                </p>
              )}
            </div>

            <div className="relative overflow-hidden rounded-[1.5rem] bg-[color-mix(in_srgb,var(--nk-primary)_10%,#fbfaf7)] p-5">
              <div className="relative flex items-center justify-between gap-3">
                <p className="font-highlight text-sm uppercase tracking-normal text-[var(--nk-primary-ink)]">Related topics</p>
                <span className="text-xs font-semibold text-slate-500">{keywords.length || 1}</span>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {(keywords.length > 0 ? keywords : [post.category?.title || "Field Note"]).map((keyword) => (
                  <li key={keyword}>
                    <Link href={`/blog/tag/${tagToSlug(keyword)}`} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold leading-tight text-[var(--nk-primary-ink)] transition hover:bg-[var(--nk-primary)] hover:text-white">
                      <span aria-hidden="true">#</span>{keyword}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`/blog/tag/${tagToSlug(keywords[0] || post.category?.title || "Field Note")}`} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nk-primary-ink)] underline decoration-primary/30 underline-offset-4">View related articles <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>

            <div className="rounded-[1.5rem] bg-white p-5 shadow-[0_12px_35px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.05]">
              <p className="font-highlight text-sm uppercase tracking-normal text-slate-500">Share article</p>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {shareLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={href.startsWith("mailto:") ? undefined : "noreferrer noopener"}
                    aria-label={label}
                    title={label}
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-primary/5 text-slate-600 transition-colors hover:bg-primary/15 hover:text-[var(--nk-primary-ink)]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </aside>

          {/* ------------------------------------------------ the article */}
          <article className="min-w-0 max-w-none">
            {CodedArticle ? <CodedArticle /> : renderBodyBlocks(post.body)}

            {!CodedArticle && faqs.length > 0 ? (
              <ToolFaqAccordion faqs={faqs} title="Questions, answered." layout="article" />
            ) : null}

          </article>

          <div className="min-w-0 lg:col-start-2">
            <AdUnit placement="article-after-content" />
          </div>

          {/* -------------------------------- tool and pro-tip discovery */}
          <section className="min-w-0 lg:col-start-2" aria-labelledby="article-next-steps">
            <div className="border-t border-slate-200/80 pt-10 md:pt-12">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-highlight text-[15px] uppercase tracking-[0.2em] text-[var(--nk-primary-ink)]">
                    Continue from here
                  </p>
                  <h2 id="article-next-steps" className="mt-2 font-heading text-3xl font-normal leading-tight tracking-[-0.02em] text-slate-950">
                    Put it into practice.
                  </h2>
                </div>
                <Link href="/tools" className="inline-flex w-fit items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.14em] text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-[var(--nk-primary-ink)]">
                  Browse all tools
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Link
                  id="article-tool"
                  href={selectedTool.href || "/tools"}
                  className="group relative flex min-h-[250px] scroll-mt-32 flex-col overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_88%,var(--nk-primary,#6c7960))] p-6 text-[#f6f3ee] sm:p-7"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl" />
                  <span className="relative inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.16em] text-[var(--nk-primary)]">
                    <Wrench className="h-4 w-4" aria-hidden="true" />
                    A tool for this topic
                  </span>
                  <h3 className="relative mt-6 font-heading text-2xl leading-tight text-[#f6f3ee] sm:text-3xl">
                    {selectedTool.name}
                  </h3>
                  <p className="relative mt-3 max-w-[58ch] text-[15px] leading-7 text-[#f6f3ee]/75">
                    {selectedTool.summary}
                  </p>
                  <span className="relative mt-auto inline-flex items-center gap-2 pt-6 font-highlight text-[15px] uppercase tracking-[0.14em] text-[#d8e4cb]">
                    Open the tool
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>

                <Link
                  id="article-pro-tip"
                  href={`/pro-tips/${quickProTip.category.slug}/${quickProTip.tip.slug}`}
                  className="group flex min-h-[250px] scroll-mt-32 flex-col rounded-[1.75rem] border border-primary/15 bg-[color-mix(in_srgb,var(--nk-primary)_10%,#fbfaf7)] p-6 transition-colors hover:bg-[color-mix(in_srgb,var(--nk-primary)_15%,#fbfaf7)] sm:p-7"
                >
                  <span className="inline-flex items-center gap-2 font-highlight text-[15px] uppercase tracking-[0.16em] text-[var(--nk-primary-ink)]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Quick pro tip
                  </span>
                  <h3 className="mt-6 font-heading text-2xl leading-tight text-slate-950 sm:text-3xl">
                    {quickProTip.tip.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-7 text-slate-600">
                    {quickProTip.tip.summary}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 font-highlight text-[15px] uppercase tracking-[0.14em] text-[var(--nk-primary-ink)]">
                    Read the pro tip
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </div>

              {related.length > 0 ? (
                <div className="mt-12">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="font-highlight text-[15px] uppercase tracking-[0.18em] text-slate-500">Keep reading</p>
                      <h3 className="mt-2 font-heading text-2xl font-normal text-slate-950">Related articles</h3>
                    </div>
                    <Link href="/blog" className="font-highlight text-[15px] uppercase tracking-[0.14em] text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-[var(--nk-primary-ink)]">
                      All articles
                    </Link>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {related.map((item, index) => (
                      <Link key={item._id || item.slug} href={`/blog/${item.slug}`} className="group flex min-h-[150px] flex-col rounded-[1.35rem] border border-slate-200/80 bg-white/70 p-5 transition-colors hover:bg-white">
                        <span className="font-highlight text-[15px] uppercase tracking-[0.14em] text-slate-500">
                          {String(index + 1).padStart(2, "0")} / {item.readingTime} min read
                        </span>
                        <span className="mt-4 font-heading text-xl leading-snug text-slate-950 group-hover:text-[var(--nk-primary-ink)]">
                          {item.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : keepReading.length > 0 ? (
                <div className="mt-12">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="font-highlight text-[15px] uppercase tracking-[0.18em] text-slate-500">More from the knowledge base</p>
                      <h3 className="mt-2 font-heading text-2xl font-normal text-slate-950">A few more pro tips</h3>
                    </div>
                    <Link href="/pro-tips" className="font-highlight text-[15px] uppercase tracking-[0.14em] text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-[var(--nk-primary-ink)]">
                      All pro tips
                    </Link>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {keepReading.map(({ category, tip }, index) => (
                      <Link key={tip.slug} href={`/pro-tips/${category.slug}/${tip.slug}`} className="group flex min-h-[170px] flex-col rounded-[1.35rem] border border-primary/15 bg-white/70 p-5 transition-colors hover:bg-white">
                        <span className="font-highlight text-[15px] uppercase tracking-[0.14em] text-[var(--nk-primary-ink)]">
                          {String(index + 1).padStart(2, "0")} / {category.name || "Pro tip"}
                        </span>
                        <span className="mt-4 font-heading text-xl leading-snug text-slate-950 group-hover:text-[var(--nk-primary-ink)]">
                          {tip.title}
                        </span>
                        <span className="mt-2 line-clamp-3 text-[15px] leading-6 text-slate-600">
                          {tip.summary}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
