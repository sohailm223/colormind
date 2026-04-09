"use client";

import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";
import { isSanityConfigured } from "@/sanity/env";

export const dynamic = "force-static";

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main className="min-h-screen bg-[#050a14] px-4 py-20 text-white">
        <section className="mx-auto max-w-2xl rounded-2xl border border-white/15 bg-[#0c1425] p-6">
          <h1 className="text-2xl font-semibold">Connect Sanity First</h1>
          <p className="mt-3 text-sm text-slate-300">
            Add these keys in your `.env.local` file, then restart the dev
            server:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-black/35 p-4 text-xs text-blue-100">
{`NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01`}
          </pre>
        </section>
      </main>
    );
  }

  return <NextStudio config={config} />;
}
