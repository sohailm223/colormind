"use client";

import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { LIVE_TOOLS } from "@/data/tools";

export default function InternalToolsLinks({ currentToolSlug }) {
  const otherTools = LIVE_TOOLS.filter((tool) => tool.slug !== currentToolSlug);

  if (!otherTools.length) return null;

  return (
    <section className="mt-10 rounded-2xl border border-white/15 bg-[#070d19]/85 p-5 backdrop-blur-xl md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-2 text-xl font-semibold text-white md:text-2xl">
          <Compass className="h-5 w-5 text-blue-300" />
          Explore Other Tools
        </h2>
        <Link
          href="/tools"
          className="text-sm font-semibold text-blue-200 hover:text-blue-100"
        >
          View all
        </Link>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {otherTools.map((tool) => (
          <Link
            key={tool.slug}
            href={tool.href}
            className="group rounded-xl border border-white/12 bg-white/[0.03] p-4 transition hover:border-blue-300/50 hover:bg-white/[0.07]"
          >
            <p className="text-xs uppercase tracking-wider text-blue-200">{tool.category}</p>
            <h3 className="mt-1 text-lg font-semibold text-white">{tool.name}</h3>
            <p className="mt-1 text-sm text-zinc-300">{tool.summary}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-100">
              Open Tool
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
