import dynamic from "next/dynamic";
import { LIVE_TOOLS } from "@/data/tools";
import HomeAnimatedHero from "@/components/HomeAnimatedHero";
import HomeDiscoveryEngine from "@/components/HomeDiscoveryEngine";
import HomeEditorialSections from "@/components/HomeEditorialSections";
import HomeExtensions from "@/components/HomeExtensions";
import HomeToolsCoverflow from "@/components/HomeToolsCoverflow";
import { SITE_URL } from "@/lib/site";
import { getBlogPosts } from "@/lib/blog/service";
import { homeFaqs } from "@/data/homeFaqs";
import { getTipCategoryHref, proTipsByCategory, tipCategories } from "@/data/homeProTips";

export const revalidate = 15;

const HomeAccountWorkspace = dynamic(() => import("@/components/HomeAccountWorkspace"), {
  ssr: false,
  loading: () => null,
});

export const metadata = {
  title: {
    absolute: "ColorMind.space – 10 Free Online Tools for Designers & Developers",
  },
  description:
    "Use ColorMind.space for free browser tools: image optimizer, image resizer, palette studio, ColorLens, password generator, FileDrops, code diff checker, and practical web guides.",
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
    "fast file sharing web app",
    "side-by-side code comparison tool",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ColorMind.space - Free Image, Color, Password and Developer Tools",
    description:
      "Free browser tools for image optimization, resizing, palettes, ColorLens, password generation, FileDrops, code comparison, and web workflow guides.",
    url: "/",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind.space homepage",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ColorMind.space - Free Image, Color, Password and Developer Tools",
    description:
      "Free browser tools for image optimization, resizing, palettes, ColorLens, password generation, FileDrops, code comparison, and web workflow guides.",
    images: ["/og-main.png"],
  },
  other: {
    "ai-summary":
      "ColorMind.space is a free browser-based toolkit for image optimization, image resizing, image conversion, color palettes, ColorLens color naming, password generation, FileDrops file sharing, and code diff checking.",
    "llms-txt": `${SITE_URL}/llms.txt`,
  },
};


export default async function Home({ searchParams }) {
  const recentPosts = await getBlogPosts(8);
  const requestedTipCategory =
    typeof searchParams?.tip === "string" ? searchParams.tip : "Next.js";
  const activeTipCategory = proTipsByCategory[requestedTipCategory]
    ? requestedTipCategory
    : "Next.js";
  const activeProTips = proTipsByCategory[activeTipCategory];
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#live-tool-list`,
    name: "ColorMind.space Live Tools",
    description:
      "A catalog of free browser-based tools for image optimization, resizing, conversion, color palettes, password generation, file sharing, and code comparison.",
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
  const homePageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/#webpage`,
    name: "ColorMind.space free browser tools",
    url: `${SITE_URL}/`,
    description:
      "ColorMind.space helps designers, developers, creators, and website owners optimize images, resize assets, build color palettes, generate passwords, share files, compare code, and learn modern web workflows.",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${SITE_URL}/og-main.png`,
    },
    about: [
      "image optimizer online",
      "image resizer",
      "image converter",
      "color palette generator",
      "color picker",
      "password generator",
      "password vault",
      "temporary file sharing",
      "code diff checker",
      "web performance guides",
    ].map((name) => ({
      "@type": "Thing",
      name,
    })),
    audience: [
      {
        "@type": "Audience",
        audienceType: "Designers",
      },
      {
        "@type": "Audience",
        audienceType: "Developers",
      },
      {
        "@type": "Audience",
        audienceType: "Website owners",
      },
      {
        "@type": "Audience",
        audienceType: "Content creators",
      },
    ],
    hasPart: LIVE_TOOLS.map((tool) => ({
      "@type": "WebPage",
      name: tool.name,
      url: `${SITE_URL}${tool.href}`,
      description: tool.summary,
    })),
    mainEntity: { "@id": `${SITE_URL}/#live-tool-list` },
  };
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
    <main className="homepage-borderless relative overflow-hidden text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HomeAnimatedHero liveToolCount={LIVE_TOOLS.length} />

      <HomeToolsCoverflow tools={LIVE_TOOLS} />

      <HomeDiscoveryEngine liveToolCount={LIVE_TOOLS.length} />

      <HomeAccountWorkspace />

      <HomeExtensions />

      <HomeEditorialSections
        recentPosts={recentPosts}
        activeTipCategory={activeTipCategory}
        activeProTips={activeProTips}
        tipCategories={tipCategories}
        proTipsByCategory={proTipsByCategory}
      />

    </main>
  );
}
