"use client";

// aliased: the route also exports Next's `dynamic` segment config below
import nextDynamic from "next/dynamic";

import { isSanityConfigured } from "@/sanity/env";

export const dynamic = "force-static";

/* The editor UI is loaded on demand: unconfigured deployments render the setup
   card below without ever requesting the 1.39 MB studio chunk, and the dev
   server no longer compiles it just because the route was visited. The route
   also carries noindex metadata (layout.jsx) and is disallowed in robots.txt. */
const StudioClient = nextDynamic(() => import("@/components/studio/StudioClient"), {
  ssr: false,
  loading: () => (
    <main className="flex min-h-screen items-center justify-center bg-[#050a14] text-sm text-white/70">
      Loading the studio…
    </main>
  ),
});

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

  return <StudioClient />;
}
