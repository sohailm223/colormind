import { getBlogPosts } from "@/lib/blog/service";
import { COMING_SOON_TOOLS, LIVE_TOOLS } from "@/data/tools";
import SearchClient from "./SearchClient";
import { SITE_URL } from "@/lib/site";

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
    canonical: `${SITE_URL}/search`,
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

export default async function SearchPage({ searchParams }) {
  const posts = await getBlogPosts();
  const items = toSearchItems(posts);

  return (
    <main className="min-h-screen bg-[#fbfaf7] pb-24 pt-24 text-slate-950 md:pt-28">
      <section className="px-4 md:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.25rem] bg-[#1c2118] px-6 py-12 text-white sm:px-10 md:py-16 lg:px-14">
          <span aria-hidden="true" className="absolute -right-16 -top-32 h-80 w-80 rounded-full bg-[var(--brand-primary)]/25 blur-3xl" />
          <span aria-hidden="true" className="absolute bottom-0 right-[28%] h-32 w-32 rounded-full bg-[#d8edc5]/10 blur-2xl" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] lg:items-end">
            <div>
              <p className="text-sm font-semibold text-[var(--brand-primary-soft)]">Search ColorMind</p>
              <h1 className="mt-4 max-w-[13ch] font-heading text-[clamp(3rem,6vw,5.75rem)] font-normal leading-[0.92] tracking-[-0.035em]">Find the right thing, faster.</h1>
            </div>
            <div className="lg:pb-1">
              <p className="max-w-md text-base leading-7 text-white/65">Search tools, practical guides, and concise workflow tips from one place.</p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/45">
                <span>{LIVE_TOOLS.length} live tools</span><span>{posts.length} guides</span><span>{QUICK_TIPS.length} quick tips</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="px-4 md:px-6">
        <div className="mx-auto -mt-1 max-w-7xl"><SearchClient items={items} initialQuery={typeof searchParams?.q === "string" ? searchParams.q : ""} /></div>
      </section>
    </main>
  );
}
