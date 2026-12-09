import { LIVE_TOOLS } from "@/data/tools";
import { homeFaqs } from "@/data/homeFaqs";
import { getTipCategoryHref, proTipsByCategory } from "@/data/homeProTips";
import { getProTipsForCategory, proTipCategories } from "@/data/proTips";
import { getBlogPosts } from "@/lib/blog/service";
import EditorialCover from "@/components/home-v2/EditorialCover";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";

/* ------------------------------------------------------------------ *
 * The Second Edition homepage — the primary front page.
 *
 * `/` is this page. `/home-v2` permanently redirects here (next.config.js),
 * the root URL is self-canonical, indexable, and first in sitemap.js. The
 * previous homepage composition is retired; its components are still in the
 * repo but render nowhere.
 *
 * Copy is intentionally minimal; the page is the artefact. The only CMS read is
 * the blog strip, which is cached and fails soft to a link out to /blog.
 *
 * The pro-tips index is derived here, on the server, so only three tips per
 * discipline reach the client bundle (the full set is 80 tips long).
 * ------------------------------------------------------------------ */

export const metadata = {
  title: {
    absolute: "Free Online Image & Creative Web Tools – No Signup | PixHolm",
  },
  description:
    "Compress, resize, and convert images, generate CSS gradients, build WCAG color palettes, and send 5GB files free in your browser. No account required.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Free Online Image & Creative Web Tools – No Signup | PixHolm",
    description:
      "Compress, resize, and convert images, generate CSS gradients, build WCAG color palettes, and send 5GB files free in your browser. No account required.",
    url: "/",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PixHolm homepage",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online Image & Creative Web Tools – No Signup | PixHolm",
    description:
      "Compress, resize, and convert images, generate CSS gradients, build WCAG color palettes, and send 5GB files free in your browser. No account required.",
    images: ["/opengraph-image"],
  },
  other: {
    "ai-summary":
      "PixHolm provides free browser tools for image optimization, resizing and conversion, accessible color and gradient design, code comparison, password creation, and secure file sharing.",
    "llms-txt": `${SITE_URL}/llms.txt`,
  },
};

/* The pro-tips block reprints the front page's own notes (data/homeProTips.js)
   under a discipline plate. Counts come from the full pro-tips library so the
   numbers on the label match the knowledge base they link to. */
const DISCIPLINE_IMAGES = {
  "Next.js": "/7.webp",
  React: "/4.webp",
  CSS: "/2.webp",
  WordPress: "/6.webp",
  Performance: "/1.webp",
  HTML: "/3.webp",
};

const tipCategories = Object.entries(proTipsByCategory).map(([name, tips]) => {
  const href = getTipCategoryHref(name);
  const slug = href.replace("/pro-tips/", "");
  return {
    name,
    slug,
    href,
    count: getProTipsForCategory(slug).length,
    summary: proTipCategories.find((category) => category.slug === slug)?.summary || "",
    image: DISCIPLINE_IMAGES[name] || "/1.webp",
    tips: tips.map(({ title, level, description, code }) => ({
      title,
      level,
      description,
      code: code || null,
    })),
  };
});

/* Latest posts for the notebook strip. Sanity is cached and fails soft. */
async function latestPosts(limit = 4) {
  try {
    return await getBlogPosts(limit);
  } catch {
    return [];
  }
}

export default async function HomeV2Page() {
  const posts = await latestPosts();
  const liveTools = LIVE_TOOLS.filter((tool) => tool.status === "live" && tool.href);

  const homePageJsonLd = {
    "@type": "WebPage",
    "@id": `${SITE_URL}/#webpage`,
    url: SITE_URL,
    name: `${SITE_NAME} browser tools`,
    description: SITE_DESCRIPTION,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    breadcrumb: { "@id": `${SITE_URL}/#breadcrumb` },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${SITE_URL}/og-main.png`,
      width: 512,
      height: 512,
    },
    mainEntity: [
      { "@id": `${SITE_URL}/#software` },
      { "@id": `${SITE_URL}/#developer-toolkit-service` },
      { "@id": `${SITE_URL}/#live-tool-list` },
    ],
    inLanguage: "en-US",
  };

  const homeBreadcrumbJsonLd = {
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}/#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: SITE_URL,
      },
    ],
  };

  const itemListSchema = {
    "@type": "ItemList",
    "@id": `${SITE_URL}/#live-tool-list`,
    name: "Free online image, color and developer tools",
    description:
      "Browser-based tools for optimizing and converting images, creating accessible color systems, comparing code, generating passwords, and sharing files.",
    numberOfItems: liveTools.length,
    itemListElement: liveTools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${SITE_URL}${tool.href}`,
      item: { "@id": `${SITE_URL}${tool.href}#service` },
    })),
  };

  /*
   * The questions rendered further down this page come from the same
   * `homeFaqs` array, so the markup and the visible copy are one piece of
   * data and cannot drift. /faqs, the blog posts and every tool page already
   * emit FAQPage; the homepage was the one page showing questions without it.
   */
  const faqSchema = {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: homeFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      homePageJsonLd,
      homeBreadcrumbJsonLd,
      itemListSchema,
      faqSchema,
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeSchema) }}
      />
      <EditorialCover
        tools={LIVE_TOOLS}
        tipCategories={tipCategories}
        posts={posts}
      />
    </>
  );
}
