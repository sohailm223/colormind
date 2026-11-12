import { LIVE_TOOLS } from "@/data/tools";
import { homeFaqs } from "@/data/homeFaqs";
import { getTipCategoryHref, proTipsByCategory } from "@/data/homeProTips";
import { getProTipsForCategory, proTipCategories } from "@/data/proTips";
import { getBlogPosts } from "@/lib/blog/service";
import EditorialCover from "@/components/home-v2/EditorialCover";
import { SITE_NAME, SITE_URL } from "@/lib/site";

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
    absolute: "Free Image, Color & Developer Tools | PixHolm",
  },
  description:
    "Optimize, resize and convert images online, create accessible color palettes and CSS gradients, compare code, and share files securely. Free, browser-based and easy to use.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Free Image, Color & Developer Tools | PixHolm",
    description:
      "Optimize and convert images, build accessible palettes and gradients, compare code, and share files with focused browser tools.",
    url: "/",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm.com homepage",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Image, Color & Developer Tools | PixHolm",
    description:
      "Optimize and convert images, build accessible palettes and gradients, compare code, and share files with focused browser tools.",
    images: ["/og-main.png"],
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
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#live-tool-list`,
    name: "Free online image, color and developer tools",
    description:
      "Browser-based tools for optimizing and converting images, creating accessible color systems, comparing code, generating passwords, and sharing files.",
    itemListElement: LIVE_TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}${tool.href}#software`,
        name: tool.name,
        description: tool.summary,
        url: `${SITE_URL}${tool.href}`,
        image: `${SITE_URL}/og-main.png`,
        applicationCategory: `${tool.category} web tool`,
        operatingSystem: "Web browser",
        browserRequirements: "Requires a modern browser",
        publisher: { "@id": `${SITE_URL}/#organization` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}${tool.href}`,
        },
      },
    })),
  };

  /*
   * The questions rendered further down this page come from the same
   * `homeFaqs` array, so the markup and the visible copy are one piece of
   * data and cannot drift. /faqs, the blog posts and every tool page already
   * emit FAQPage; the homepage was the one page showing questions without it.
   */
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: homeFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <EditorialCover
        tools={LIVE_TOOLS}
        tipCategories={tipCategories}
        posts={posts}
      />
    </>
  );
}
