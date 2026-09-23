import { getBlogPosts } from "@/lib/blog/service";
import { COMING_SOON_TOOLS, LIVE_TOOLS } from "@/data/tools";
import SearchClient from "./SearchClient";

export const metadata = {
  title: { absolute: "Search Tools, Guides and Pro Tips | ColorMind" },
  description: "Search ColorMind tools, blog guides, and quick workflow tips.",
  keywords: [
    "search ColorMind tools",
    "find image optimizer",
    "find image resizer",
    "developer tool search",
    "web performance tips search",
    "ColorMind blog search",
  ],
  alternates: {
    canonical: "/search",
  },
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Search ColorMind Tools and Guides",
    description: "Search ColorMind.space tools, blog guides, quick tips, and workflow helpers.",
    url: "/search",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorMind.space search" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Search ColorMind Tools and Guides",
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

export default async function SearchPage() {
  const posts = await getBlogPosts();
  const items = toSearchItems(posts);

  return (
    <main className="min-h-screen px-4 pb-20 pt-32 text-slate-950 md:px-6">
      <section className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold text-primary">Search ColorMind</p>
        <h1 className="mt-3 font-heading text-4xl leading-tight md:text-6xl">
          Find tools, guides, and workflow tips.
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
          Search across live utilities, upcoming tools, blog guides, and practical tips for image workflow, performance, and security.
        </p>

        <div className="mt-8">
          <SearchClient items={items} />
        </div>
      </section>
    </main>
  );
}
