import { getBlogPosts } from "@/lib/blog/service";
import { COMING_SOON_TOOLS, LIVE_TOOLS } from "@/data/tools";
import SearchClient from "./SearchClient";
import { SITE_URL } from "@/lib/site";
import { THEME, mono, label } from "@/lib/designTokens";

export const metadata = {
  title: { absolute: "Search Tools, Guides and Pro Tips | PixHolm" },
  description: "Search PixHolm tools, blog guides, and quick workflow tips.",
  keywords: [
    "search PixHolm tools",
    "find image optimizer",
    "find image resizer",
    "developer tool search",
    "web performance tips search",
    "PixHolm blog search",
  ],
  alternates: {
    canonical: `${SITE_URL}/search`,
  },
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Search PixHolm tools and Guides",
    description: "Search PixHolm.com tools, blog guides, quick tips, and workflow helpers.",
    url: "/search",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm.com search" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Search PixHolm tools and Guides",
    description: "Find image tools, password utilities, FileDrops, blogs, and pro tips.",
    images: ["/og-main.png"],
  },
};

const QUICK_TIPS = [
  {
    title: "Compress images before publishing",
    description:
      "Use image optimization before upload to improve page speed, Core Web Vitals, and SEO performance.",
    href: "/tools/image-optimizer",
    category: "Performance",
    keywords: ["image", "seo", "performance", "compress", "speed"],
  },
  {
    title: "Use WebP for modern website assets",
    description:
      "WebP usually gives smaller image files than JPG or PNG while keeping strong visual quality.",
    href: "/tools/image-converter/png-to-jpg",
    category: "Image formats",
    keywords: ["webp", "jpg", "png", "converter", "format"],
  },
  {
    title: "Resize once, export for every channel",
    description:
      "Prepare social, ad, website, and ecommerce image dimensions from a single source file.",
    href: "/tools/image-resizer",
    category: "Workflow",
    keywords: ["resize", "social", "thumbnail", "banner"],
  },
  {
    title: "Generate unique passwords per account",
    description:
      "A strong unique password for each account reduces damage if one service is compromised.",
    href: "/tools/password-generator",
    category: "Security",
    keywords: ["password", "security", "login", "generator"],
  },
  {
    title: "Share temporary files with expiring links",
    description:
      "Use FileDrops when you need a short-lived download link instead of permanent public storage.",
    href: "/tools/filedrops",
    category: "File sharing",
    keywords: ["file", "upload", "share", "download", "expiry"],
  },
];

const toSearchItems = (posts) => [
  ...LIVE_TOOLS.map((tool) => ({
    type: "tool",
    slug: tool.slug,
    title: tool.name,
    description: tool.summary,
    href: tool.href,
    category: tool.category,
    keywords: [tool.slug, tool.status],
  })),
  ...COMING_SOON_TOOLS.map((tool) => ({
    type: "tool",
    title: `${tool.name} (Coming Soon)`,
    description: tool.summary,
    href: "/tools",
    category: tool.category,
    keywords: [tool.slug, tool.status],
  })),
  ...posts.map((post) => ({
    type: "blog",
    title: post.title,
    description: post.excerpt,
    href: `/blog/${post.slug}`,
    category: post.category?.title || "Guide",
    keywords: [post.category?.slug, post.author?.name],
  })),
  ...QUICK_TIPS.map((tip) => ({
    ...tip,
    type: "tip",
  })),
];

const POPULAR_TOOL_SLUGS = ["palette-studio", "colorlens", "filedrops"];

const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export default async function SearchPage({ searchParams }) {
  const params = await searchParams; // works whether searchParams is a Promise (Next 15) or a plain object
  const posts = await getBlogPosts();
  const items = toSearchItems(posts);

  /* what shows before anyone searches: 3 tools, top 3 guides, 3 random pro tips */
  const liveTools = items.filter((item) => item.type === "tool" && item.slug);
  const popularTools = POPULAR_TOOL_SLUGS.map((slug) => liveTools.find((item) => item.slug === slug)).filter(Boolean);
  const discover = {
    tools: (popularTools.length === 3 ? popularTools : liveTools).slice(0, 3),
    blog: items.filter((item) => item.type === "blog").slice(0, 3), // assumes getBlogPosts returns newest first
    tip: shuffle(items.filter((item) => item.type === "tip")).slice(0, 3),
  };

  return (
    <main className="min-h-screen bg-[var(--d-bg)] pb-24 text-[var(--d-text)]" style={THEME}>
      <section className="bg-gradient-to-b from-[#eceee0] to-[var(--d-bg)] px-4 pb-10 pt-28 md:px-6 md:pb-12 md:pt-32">
        <div className="mx-auto w-full max-w-[72.5rem]">
          <p className={label}>$ grep -r &quot;&quot; pixholm/</p>
          <h1 className="mt-3.5 max-w-[13ch] font-heading text-[clamp(2.6rem,5.4vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-[var(--d-ink)]">
            Find the right thing, faster.
          </h1>
          <p className="mt-4 max-w-[34rem] text-lg leading-8 text-[#4a4e3e]">
            Search tools, practical guides, and concise workflow tips from one place.
          </p>
          <p className={`${mono} mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-[#3d4a28]`}>
            <span>Free browser tools</span><span>{posts.length} guides</span><span>{QUICK_TIPS.length} quick tips</span>
          </p>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-[72.5rem]">
          <SearchClient items={items} discover={discover} initialQuery={typeof params?.q === "string" ? params.q : ""} />
        </div>
      </section>
    </main>
  );
}