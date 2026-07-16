import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  ImageIcon,
  KeyRound,
  Maximize2,
  Palette,
  RefreshCw,
  Share2,
  Sparkles,
  Type,
  Wrench,
} from "lucide-react";
import { LIVE_TOOLS, TOOL_CATALOG } from "@/data/tools";
import { SITE_URL } from "@/lib/site";

const ICONS = {
  "image-optimizer": ImageIcon,
  "image-resizer": Maximize2,
  "image-downloader": Download,
  "image-converter": RefreshCw,
  "password-generator": KeyRound,
  filedrops: Share2,
  "text-format-changer": Type,
  "color-palette": Palette,
  "gradient-generator": Sparkles,
};

const FEATURED_LABELS = {
  "image-optimizer": "Popular",
  filedrops: "Beta",
};

export const metadata = {
  title: "Free Developer Tools Online",
  description:
    "Browse free developer tools online: an all-in-one web performance toolkit with image compression, resizing, conversion, password generation, and no signup.",
  keywords: [
    "free developer tools online",
    "all-in-one web performance toolkit",
    "online tools for web developers no signup",
    "best free image compression tools 2026",
    "website speed optimization tools",
  ],
  alternates: {
    canonical: "/tools",
  },
  openGraph: {
    title: "All Tools | ColorMind.space",
    description:
      "Explore free developer tools online for image workflows, security, web performance, and creator productivity.",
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
      "Explore free online tools for web developers with image compression, resizing, conversion, and secure password generation.",
    images: ["/og-main.png"],
  },
};

function getStatusLabel(tool) {
  if (FEATURED_LABELS[tool.slug]) return FEATURED_LABELS[tool.slug];
  return tool.status === "live" ? "Live" : "Soon";
}

export default function ToolsPage() {
  const liveToolsSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Live ColorMind Tools",
    itemListElement: LIVE_TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${SITE_URL}${tool.href}`,
    })),
  };

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(liveToolsSchema) }}
      />

      <section className="mx-auto max-w-7xl px-4 pb-20 pt-14 md:px-6 md:pb-24 md:pt-20">
        <div className="flex flex-col gap-5 border-b border-primary/20 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-primary">
              All tools
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-medium leading-none text-slate-950 md:text-6xl">
              Choose a tool and start.
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-7 text-slate-600">
            {LIVE_TOOLS.length} live tools, with more focused utilities coming next.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TOOL_CATALOG.map((tool, index) => {
            const Icon = ICONS[tool.slug] || Wrench;
            const statusLabel = getStatusLabel(tool);
            const content = (
              <>
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.22em] text-primary">
                    {statusLabel}
                  </span>
                </div>

                <div className="mt-10">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-slate-400">
                    {String(index + 1).padStart(2, "0")} / {tool.category}
                  </p>
                  <h2 className="mt-3 text-2xl font-medium leading-tight text-slate-950">
                    {tool.name}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {tool.summary}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-4">
                  <span className="text-xs font-medium text-slate-500">
                    {tool.href ? "Open tool" : "Coming soon"}
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white transition group-hover:rotate-12">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </>
            );

            return tool.href ? (
                <Link
                  key={tool.slug}
                  href={tool.href}
                  className="group flex min-h-[310px] flex-col justify-between rounded-[1.5rem] bg-white/75 p-5 transition hover:-translate-y-1 hover:bg-white"
                >
                  {content}
                </Link>
              ) : (
                <article
                  key={tool.slug}
                  className="flex min-h-[310px] flex-col justify-between rounded-[1.5rem] bg-white/45 p-5 opacity-75"
                >
                  {content}
                </article>
              );
          })}
        </div>
      </section>
    </main>
  );
}
