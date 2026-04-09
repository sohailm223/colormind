import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3, Sparkles } from "lucide-react";
import { COMING_SOON_TOOLS, LIVE_TOOLS } from "@/data/tools";
import { getBlogPosts } from "@/lib/blog/service";
import { SITE_DESCRIPTION } from "@/lib/site";

export const metadata = {
  title: "Home",
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ColorMind.space | One-Stop Developer Tools and Pro Guides",
    description: SITE_DESCRIPTION,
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
    title: "ColorMind.space | One-Stop Developer Tools",
    description: SITE_DESCRIPTION,
    images: ["/og-main.png"],
  },
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default async function Home() {
  const recentPosts = await getBlogPosts(3);

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ColorMind.space Live Tools",
    itemListElement: LIVE_TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `https://colormind.space${tool.href}`,
    })),
  };

  return (
    <main className="relative overflow-hidden text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <section className="relative mx-auto flex min-h-[88vh] max-w-7xl items-center justify-center px-4 pb-20 pt-32 md:px-6">
        <div className="black-grid-overlay pointer-events-none absolute inset-x-0 top-20 h-[420px] opacity-[0.13]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.18),transparent_48%)]" />

        <div className="relative mx-auto max-w-4xl text-center">
          <p className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-zinc-200">
            <Sparkles className="h-3.5 w-3.5 text-blue-300" />
            One platform for modern web workflow
          </p>

          <h1 className="font-heading text-5xl leading-[1.03] text-white md:text-7xl">
            Build Faster Websites
            <span className="block bg-gradient-to-b from-zinc-300 to-zinc-500 bg-clip-text text-transparent">
              With Practical Dev Tools
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 md:text-2xl md:leading-relaxed">
            ColorMind helps developers ship better websites with advanced tools and practical guides for CSS,
            JavaScript, HTML, React, WordPress, and performance optimization.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-200">
            {["CSS", "JavaScript", "HTML", "React", "WordPress", "SEO", "Performance"].map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-white/20 bg-white/[0.06] px-3 py-1.5"
              >
                {topic}
              </span>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/tools/image-optimizer"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:from-blue-500 hover:to-blue-400"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center rounded-xl border border-blue-300/35 bg-blue-500/10 px-6 py-3 text-sm font-semibold text-blue-100 transition hover:bg-blue-500/20"
            >
              View All Tools
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center rounded-xl border border-white/20 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
            >
              Read Pro Tips
            </Link>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 pb-14 md:px-6">
        <div className="mb-6 flex items-end justify-between gap-3">
          <h2 className="font-heading text-4xl text-white">Live Tools</h2>
          <span className="text-sm text-zinc-400">{LIVE_TOOLS.length} currently available</span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {LIVE_TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.href}
              className="rounded-2xl border border-white/15 bg-[#070b13]/85 p-5 backdrop-blur-xl transition hover:-translate-y-1 hover:border-blue-300/45 hover:shadow-[0_18px_60px_rgba(0,0,0,0.45)]"
            >
              <p className="text-xs uppercase tracking-wider text-blue-200">{tool.category}</p>
              <h3 className="mt-2 text-xl font-semibold text-white">{tool.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{tool.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 pb-20 md:px-6">
        <div className="rounded-2xl border border-white/15 bg-[#060913]/85 p-6 backdrop-blur-xl md:p-8">
          <h2 className="font-heading text-3xl text-white md:text-4xl">Coming Soon</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {COMING_SOON_TOOLS.map((tool) => (
              <article key={tool.slug} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white">{tool.name}</h3>
                  <span className="rounded-full border border-white/20 px-2.5 py-1 text-[11px] text-zinc-300">
                    Upcoming
                  </span>
                </div>
                <p className="mt-2 text-sm text-zinc-400">{tool.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <div className="mb-6 flex items-end justify-between gap-3">
          <h2 className="font-heading text-3xl text-white md:text-4xl">Recent Blog Guides</h2>
          <Link href="/blog" className="text-sm font-semibold text-blue-200 hover:text-blue-100">
            View all posts
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {recentPosts.map((post) => (
            <article
              key={post._id || post.slug}
              className="rounded-2xl border border-white/15 bg-[#070b13]/85 p-5 backdrop-blur-xl transition hover:-translate-y-1 hover:border-blue-300/45"
            >
              <p className="text-xs uppercase tracking-wider text-blue-200">
                {post.category?.title || "Guide"}
              </p>
              <h3 className="mt-2 line-clamp-2 text-lg font-semibold text-white">{post.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-300">{post.excerpt}</p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDate(post.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />
                  {post.readingTime} min read
                </span>
              </div>

              <Link
                href={`/blog/${post.slug}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-200 hover:text-blue-100"
              >
                Read Guide
                <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>

    </main>
  );
}
