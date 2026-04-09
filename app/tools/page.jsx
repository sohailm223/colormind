import Link from "next/link";
import { ArrowRight, Clock3, Wrench } from "lucide-react";
import { COMING_SOON_TOOLS, LIVE_TOOLS } from "@/data/tools";

export const metadata = {
  title: "All Tools",
  description:
    "Browse all ColorMind.space tools. Use image optimization, image resizing, and password generation tools, with many more utilities launching soon.",
  alternates: {
    canonical: "/tools",
  },
  openGraph: {
    title: "All Tools | ColorMind.space",
    description:
      "Explore every tool on ColorMind.space. Practical tools for image workflows, security, and creator productivity.",
    url: "/tools",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind.space tools directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Tools | ColorMind.space",
    description:
      "Explore every tool on ColorMind.space for creators, marketers, and developers.",
    images: ["/og-main.png"],
  },
};

export default function ToolsPage() {
  const liveToolsSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Live ColorMind Tools",
    itemListElement: LIVE_TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `https://colormind.space${tool.href}`,
    })),
  };

  return (
    <main className="min-h-screen pb-16 pt-32 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(liveToolsSchema) }}
      />

      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="rounded-3xl border border-white/15 bg-[#070b13]/85 p-8 backdrop-blur-xl md:p-10">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">
            <Wrench className="h-3.5 w-3.5 text-blue-300" />
            Tool Directory
          </p>
          <h1 className="font-heading text-4xl text-white md:text-6xl">All ColorMind Tools</h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-200/90 md:text-base">
            This page lists every live and upcoming utility in the ColorMind.space ecosystem. Bookmark this
            page to quickly access new launches.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-7xl px-4 md:px-6">
        <h2 className="mb-5 text-2xl font-semibold text-white md:text-3xl">Live Tools</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {LIVE_TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.href}
            className="group rounded-2xl border border-white/15 bg-[#070b12]/80 p-5 backdrop-blur-xl transition hover:-translate-y-1 hover:border-blue-300/40 hover:bg-[#0a101b]"
            >
              <p className="text-xs uppercase tracking-wider text-blue-200">{tool.category}</p>
              <h3 className="mt-2 text-xl font-semibold text-white">{tool.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200/90">{tool.summary}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-100">
                Launch Tool
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-7xl px-4 md:px-6">
        <h2 className="mb-5 text-2xl font-semibold text-white md:text-3xl">Coming Soon</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {COMING_SOON_TOOLS.map((tool) => (
            <article key={tool.slug} className="rounded-2xl border border-white/15 bg-[#070b12]/80 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-semibold text-white">{tool.name}</h3>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-100">
                  <Clock3 className="h-3.5 w-3.5" />
                  Upcoming
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-200/90">{tool.summary}</p>
              <p className="mt-3 text-xs uppercase tracking-wider text-slate-400">{tool.category}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
