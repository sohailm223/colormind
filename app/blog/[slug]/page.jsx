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
        <h2 key={block._key || `h2-${index}`} id={id} className="mb-4 mt-10 font-heading text-2xl font-normal leading-tight text-slate-950 md:text-3xl">
          {content}
        </h2>
      );
      return;
    }

    if (block.style === "h3") {
      const id = headingIdFromText(plainTextFromBlock(block));
      elements.push(
        <h3 key={block._key || `h3-${index}`} id={id} className="mb-3 mt-8 font-heading text-xl font-normal leading-tight text-slate-950 md:text-2xl">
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
  title.length <= 48 ? `${title} | ColorMind` : title;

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
  const ogTitle = seo.openGraph?.title || `${post.title} | ColorMind.space`;
  const ogDescription = seo.openGraph?.description || metaDescription;
  const ogImage = resolveMetaImage(seo.openGraph?.image || post.featuredImage, 1200, 630);
  const twitterTitle = seo.twitter?.title || ogTitle;
  const twitterDescription = seo.twitter?.description || ogDescription;
  const twitterImage = resolveMetaImage(seo.twitter?.image || seo.openGraph?.image || post.featuredImage, 1200, 630);
  const keywords = [seo.focusKeyword, ...(Array.isArray(seo.tags) ? seo.tags : [])].filter(Boolean);

  return {
    // The layout template appends "| ColorMind"; titles that already run long
    // (64+ characters) would be truncated in a SERP, so the brand is dropped
    // rather than the keyword.
    title: { absolute: buildPostTitle(post.title) },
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
  const post = await getBlogPostBySlug(params.slug);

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

      {/* ------------------------- hero: title and info left, image right */}
      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-6xl gap-9 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-center lg:gap-14">
          <div className="min-w-0">
            <h1 className="max-w-[24ch] font-heading text-[clamp(1.9rem,3.9vw,3.1rem)] font-normal leading-[1.02] tracking-[-0.025em]">
              {post.title}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">{post.excerpt}</p>

            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
              <span className="text-[var(--nk-primary-ink)]">
                {post.author?.name || "ColorMind Team"}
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

            {keywords.length > 0 ? (
              <p className="mt-5 flex flex-wrap gap-2">
                {keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-full bg-primary/5 px-3 py-1 font-highlight text-[10px] uppercase tracking-[0.12em] text-[var(--nk-primary-ink)]"
                  >
                    {keyword}
                  </span>
                ))}
              </p>
            ) : null}
          </div>

          <figure className="relative aspect-[16/11] overflow-hidden rounded-[1.75rem] bg-[#f6f3ee]">
            <Image
              src={resolveImage(post.featuredImage, 1400, 960)}
              alt={post.featuredImage?.alt || post.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 92vw, 46vw"
            />
          </figure>
        </div>
      </section>

      {/* ------- left: two boxes · centre: the article · right: one box ------- */}
      <section className="px-4 py-10 md:px-6 md:py-12">
        <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[220px_minmax(0,1fr)_280px] lg:items-start lg:gap-12">
          {/* ------------------------------------------------ left rail */}
          <aside className="space-y-6 lg:sticky lg:top-[104px] lg:max-h-[calc(100vh-136px)] lg:overflow-y-auto lg:pr-1 thin-scroll">
            <div>
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-slate-500">
                Article map
              </p>
              {tableOfContents.length > 0 ? (
                <ol className="mt-4 space-y-3">
                  {tableOfContents.map((item, index) => (
                    <li key={item.id} className="grid grid-cols-[1.6rem_minmax(0,1fr)] gap-2">
                      <span aria-hidden="true" className="font-highlight text-[10.5px] text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <a
                        href={`#${item.id}`}
                        className="text-[13px] leading-6 text-slate-600 transition-colors hover:text-[var(--nk-primary-ink)]"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-[13px] leading-6 text-slate-500">
                  A short read without section jumps.
                </p>
              )}
            </div>

            <div className="rounded-[1.25rem] bg-primary/5 p-4">
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-[var(--nk-primary-ink)]">
                Tags
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {(keywords.length > 0 ? keywords : [post.category?.title || "Field Note"]).map((keyword) => (
                  <li
                    key={keyword}
                    className="rounded-full bg-[#fbfaf7] px-2.5 py-1 font-highlight text-[10px] uppercase tracking-[0.12em] text-slate-600"
                  >
                    {keyword}
                  </li>
                ))}
              </ul>

              <p className="mt-5 font-highlight text-[10.5px] uppercase tracking-[0.22em] text-slate-500">
                Share
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {shareLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={href.startsWith("mailto:") ? undefined : "noreferrer noopener"}
                    aria-label={label}
                    title={label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#fbfaf7] text-slate-600 transition-colors hover:bg-primary/10 hover:text-[var(--nk-primary-ink)]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </aside>

          {/* ------------------------------------------------ the article */}
          <article className="min-w-0 max-w-[46rem]">
            {CodedArticle ? <CodedArticle /> : renderBodyBlocks(post.body)}

            {!CodedArticle && faqs.length > 0 ? (
              <ToolFaqAccordion faqs={faqs} title="Questions, answered." layout="article" />
            ) : null}

            {related.length > 0 || keepReading.length > 0 ? (
              <div className="mt-16">
                <p className="font-highlight text-[10.5px] uppercase tracking-[0.22em] text-[var(--nk-primary-ink)]">
                  {related.length > 0 ? "Read next" : "Keep reading"}
                </p>
                <ul className="mt-5 space-y-1">
                  {related.map((item, index) => (
                    <li key={item._id || item.slug}>
                      <Link
                        href={`/blog/${item.slug}`}
                        className="group grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-3 rounded-2xl p-3 transition-colors hover:bg-primary/5"
                      >
                        <span aria-hidden="true" className="font-highlight text-[10.5px] text-slate-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0">
                          <span className="font-highlight text-[10px] uppercase tracking-[0.16em] text-[var(--nk-primary-ink)]">
                            {item.category?.title || "Field Note"}
                          </span>
                          <span className="mt-2 block font-heading text-xl leading-snug transition-colors group-hover:text-[var(--nk-primary-ink)]">
                            {item.title}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}

                  {keepReading.map(({ category: tipCategory, tip }, index) => (
                    <li key={`${tipCategory.slug}-${tip.slug}`}>
                      <Link
                        href={`/pro-tips/${tipCategory.slug}/${tip.slug}`}
                        className="group grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-3 rounded-2xl p-3 transition-colors hover:bg-primary/5"
                      >
                        <span aria-hidden="true" className="font-highlight text-[10.5px] text-slate-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0">
                          <span className="font-highlight text-[10px] uppercase tracking-[0.16em] text-[var(--nk-primary-ink)]">
                            Pro tip · {tipCategory.name}
                          </span>
                          <span className="mt-2 block font-heading text-xl leading-snug transition-colors group-hover:text-[var(--nk-primary-ink)]">
                            {tip.title}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </article>

          {/* ----------------------------------------------- right rail */}
          <aside className="lg:sticky lg:top-[104px]">
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] p-6 text-[#f6f3ee]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 font-highlight text-[10px] uppercase tracking-[0.2em] text-[#b6c5a4]">
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  Use this with
                </span>
                <h2 className="mt-4 font-heading text-2xl leading-tight text-[#f6f3ee]">
                  {selectedTool.name}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#f6f3ee]/70">{selectedTool.summary}</p>
                <Link
                  href={selectedTool.href || "/tools"}
                  className="group mt-5 inline-flex items-center gap-2 rounded-full bg-[#f6f3ee]/10 px-4 py-2 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#f6f3ee] transition-colors hover:bg-[#f6f3ee]/20"
                >
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <div className="mt-7 rounded-2xl bg-white/[0.06] p-4">
                  <Link
                    href={`/pro-tips/${quickProTip.category.slug}/${quickProTip.tip.slug}`}
                    className="group block"
                  >
                    <span className="flex items-center gap-2 font-highlight text-[10px] uppercase tracking-[0.18em] text-[#b6c5a4]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Quick pro tip · {quickProTip.category.name}
                    </span>
                    <span className="mt-3 block text-sm font-semibold leading-5 text-[#f6f3ee] transition-colors group-hover:text-[#b6c5a4]">
                      {quickProTip.tip.title}
                    </span>
                    <span className="mt-2 block line-clamp-2 text-xs leading-5 text-[#f6f3ee]/60">
                      {quickProTip.tip.summary}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
