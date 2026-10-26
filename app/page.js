import { LIVE_TOOLS } from "@/data/tools";
import { homeFaqs } from "@/data/homeFaqs";
import { getTipCategoryHref, proTipsByCategory } from "@/data/homeProTips";
import { getProTipsForCategory, proTipCategories } from "@/data/proTips";
import { getBlogPosts } from "@/lib/blog/service";
import EditorialCover from "@/components/home-v2/EditorialCover";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getToolSpecimens } from "@/lib/homeToolSpecimens";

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
    absolute: `${SITE_NAME} — ${LIVE_TOOLS.length} Free Tools, No Signup`,
  },
  description:
    "Free browser tools for image optimization, resizing and conversion, CSS gradient design, colour work, passwords and file sharing — plus guides for shipping faster pages.",
  keywords: [
    "image optimizer online",
    "image resizer free",
    "image converter online",
    "image downloader online",
    "color palette generator",
    "palette studio",
    "color picker extension",
    "color name finder",
    "online file sharing tool",
    "code compare tool online",
    "password vault extension",
    "browser developer tools",
    "compress image online free",
    "resize image without signup",
    "generate color palette from image",
    "compare code differences online",
    "free file sharing no signup",
    "developer tools for creators",
    "browser-based image compressor",
    "online diff checker",
    "code diff tool",
    "free web tools for designers",
    "free browser tools for developers",
    "no signup image resizer",
    "online palette generator for designers",
    "css gradient generator",
    "animated gradient css generator",
    "fast file sharing web app",
    "side-by-side code comparison tool",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "PixHolm.com - Free Image, Color, Password and Developer Tools",
    description:
      "Free browser tools for image optimization, resizing, palettes, CSS gradients, ColorLens, password generation, FileDrops, code comparison, and web workflow guides.",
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
    title: "PixHolm.com - Free Image, Color, Password and Developer Tools",
    description:
      "Free browser tools for image optimization, resizing, palettes, CSS gradients, ColorLens, password generation, FileDrops, code comparison, and web workflow guides.",
    images: ["/og-main.png"],
  },
  other: {
    "ai-summary":
      "PixHolm.com is a free browser-based toolkit for image optimization, image resizing, image conversion, CSS gradient design, color palettes, ColorLens color naming, password generation, FileDrops file sharing, and code diff checking.",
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
    name: "PixHolm.com Live Tools",
    description:
      "A catalog of free browser-based tools for image optimization, resizing, conversion, CSS gradients, color palettes, password generation, file sharing, and code comparison.",
    numberOfItems: LIVE_TOOLS.length,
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
        specimens={getToolSpecimens()}
        tipCategories={tipCategories}
        posts={posts}
      />
    </>
  );
}
