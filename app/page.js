import dynamic from "next/dynamic";
import { LIVE_TOOLS } from "@/data/tools";
import HomeAnimatedHero from "@/components/HomeAnimatedHero";
import HomeDiscoveryEngine from "@/components/HomeDiscoveryEngine";
import HomeEditorialSections from "@/components/HomeEditorialSections";
import HomeToolsCoverflow from "@/components/HomeToolsCoverflow";
import { SITE_URL } from "@/lib/site";
import { getBlogPosts } from "@/lib/blog/service";

export const revalidate = 15;

const HomeAccountWorkspace = dynamic(() => import("@/components/HomeAccountWorkspace"), {
  ssr: false,
  loading: () => null,
});

export const metadata = {
  title: "ColorMind.space - Free Image, Color, Password and Developer Tools",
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

const tipCategories = [
  ["Next.js", "10"],
  ["React", "12"],
  ["CSS", "16"],
  ["WordPress", "15"],
  ["Performance", "8"],
  ["HTML", "8"],
];

const tipCategorySlugs = {
  "Next.js": "next-js",
  React: "react",
  CSS: "css",
  WordPress: "wordpress",
  Performance: "performance",
  HTML: "html",
  JavaScript: "javascript",
};

const getTipCategoryHref = (category) =>
  `/pro-tips/${tipCategorySlugs[category] || category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const proTips = [
  {
    title: "Use generateStaticParams for dynamic routes",
    level: "Intermediate",
    dot: "bg-amber-400",
    description:
      "Pre-render dynamic pages at build time instead of on every request to dramatically cut TTFB.",
    code: `export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}`,
  },
  {
    title: "Let next/image do the heavy lifting",
    level: "Beginner",
    dot: "bg-emerald-400",
    description:
      "Automatic resizing, lazy loading and modern formats ship out of the box - stop hand-rolling <img>.",
  },
  {
    title: "Reach for Server Components first",
    level: "Advanced",
    dot: "bg-rose-500",
    description:
      "Keep components server-only by default and add 'use client' where interactivity is required.",
  },
  {
    title: "Cache fetches with revalidate",
    level: "Intermediate",
    dot: "bg-amber-400",
    description:
      "Use the fetch cache option to control ISR-style revalidation per request instead of rebuilding the whole site.",
  },
];

const proTipsByCategory = {
  "Next.js": proTips,
  React: [
    {
      title: "Memoize expensive derived values",
      level: "Intermediate",
      dot: "bg-sky-400",
      description:
        "Use useMemo only around costly calculations or stable dependencies, not every small expression.",
      code: `const visibleItems = useMemo(() => {
  return items.filter((item) => item.active);
}, [items]);`,
    },
    {
      title: "Keep state close to where it changes",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Local state makes components easier to reason about and avoids unnecessary parent re-renders.",
    },
    {
      title: "Split interactive islands carefully",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Move only the interactive part into a client component so the rest can stay server-rendered.",
    },
    {
      title: "Prefer composition over prop tunnels",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Pass children or small render slots instead of threading many props through unrelated layers.",
    },
  ],
  CSS: [
    {
      title: "Use clamp for fluid spacing",
      level: "Intermediate",
      dot: "bg-indigo-400",
      description:
        "Clamp creates responsive spacing without fragile viewport math or breakpoint-heavy styles.",
      code: `.section {
  padding-block: clamp(4rem, 8vw, 8rem);
}`,
    },
    {
      title: "Define layout constraints first",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Start with max-width, grid tracks, and aspect ratios before polishing color or motion.",
    },
    {
      title: "Use container queries for components",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Let reusable components react to their container instead of the whole viewport.",
    },
    {
      title: "Keep motion transform-only",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Animate transform and opacity for smoother UI, especially in repeated cards and panels.",
    },
  ],
  WordPress: [
    {
      title: "Escape output at the template edge",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Sanitize on input, escape on output, and keep theme templates strict about user content.",
      code: `echo esc_html( get_the_title() );`,
    },
    {
      title: "Cache expensive queries",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Use transients for repeated custom queries that do not need to hit the database every request.",
    },
    {
      title: "Avoid query_posts in templates",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Use WP_Query or pre_get_posts instead so pagination and globals do not break unexpectedly.",
    },
    {
      title: "Load assets only where needed",
      level: "Intermediate",
      dot: "bg-sky-400",
      description:
        "Conditionally enqueue heavy scripts so every page does not pay for one feature.",
    },
  ],
  Performance: [
    {
      title: "Compress images before deploy",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Oversized images are still the easiest way to lose LCP. Optimize them before they reach production.",
      code: `target: hero.jpg
before: 1.2MB
after: 156KB`,
    },
    {
      title: "Preload only the critical asset",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Preload the hero image or primary font, but do not turn preload into a second dependency graph.",
    },
    {
      title: "Measure route-level bundles",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Look for one heavy dependency imported into shared layout code before chasing tiny optimizations.",
    },
    {
      title: "Reserve media dimensions",
      level: "Beginner",
      dot: "bg-sky-400",
      description:
        "Use width, height, or aspect-ratio so images and embeds do not create layout shifts.",
    },
  ],
  HTML: [
    {
      title: "Use real buttons for actions",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "If it changes state, use button. If it navigates, use a link. Semantics keep UX predictable.",
      code: `<button type="button">
  Save preset
</button>`,
    },
    {
      title: "Label every form field",
      level: "Beginner",
      dot: "bg-sky-400",
      description:
        "Visible labels or sr-only labels make forms easier to use and easier to automate in tests.",
    },
    {
      title: "Keep heading order meaningful",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Headings should describe the document structure, not just match a visual size.",
    },
    {
      title: "Prefer native disclosure",
      level: "Intermediate",
      dot: "bg-indigo-400",
      description:
        "details and summary are excellent for simple FAQs when you do not need custom state.",
    },
  ],
};

const homeFaqs = [
  {
    question: "What is ColorMind.space?",
    answer:
      "ColorMind.space is a collection of practical browser tools and developer tips for image workflows, generators, code utilities, SEO, and performance work.",
  },
  {
    question: "Are the tools free to use?",
    answer:
      "Yes. The live tools are available for free, including image optimization, image resizing, image conversion, password generation, image downloading, and FileDrops.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No account is required to use the tools. Login is only for saving passwords, saving code, and saving up to 5 free colour palettes.",
  },
  {
    question: "Are uploaded files private?",
    answer:
      "Image, colour, password, and code tools work in your browser where possible. FileDrops is different because it creates temporary sharing links for files you intentionally upload.",
  },
  {
    question: "Can I use ColorMind on mobile and tablet?",
    answer:
      "Yes. The tools are designed to work across desktop, tablet, and mobile screens, with layouts that adapt to quick edits and focused workflows.",
  },
  {
    question: "What kind of Pro Tips are included?",
    answer:
      "The Pro Tips focus on practical development topics across Next.js, React, CSS, WordPress, HTML, and performance optimization.",
  },
  {
    question: "What should I use first?",
    answer:
      "Start with the image optimizer or resizer if you are preparing a website, Palette Studio or ColorLens for design work, and FileDrops when you need a temporary private handoff link.",
  },
];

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
  const homeArticleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}/#homepage-article`,
    headline: "ColorMind.space free browser tools for images, colors, passwords, files, code, and web workflows",
    description:
      "ColorMind.space provides free browser tools for designers, developers, creators, and website owners, including image optimizer, image resizer, image converter, ColorLens, Palette Studio, password generator, FileDrops, and code diff checker.",
    image: `${SITE_URL}/og-main.png`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/`,
    },
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: LIVE_TOOLS.map((tool) => ({
      "@type": "Thing",
      name: tool.name,
      url: `${SITE_URL}${tool.href}`,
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeArticleSchema) }}
      />

      <HomeAnimatedHero liveToolCount={LIVE_TOOLS.length} />

      <HomeToolsCoverflow tools={LIVE_TOOLS} />

      <HomeDiscoveryEngine liveToolCount={LIVE_TOOLS.length} />

      <HomeAccountWorkspace />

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
