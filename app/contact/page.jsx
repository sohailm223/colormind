import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

export const metadata = {
  title: "Contact",
  description: "Contact ColorMind.space about its online tools, guides, partnerships, or support.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen px-4 pb-20 pt-32 text-slate-950 sm:px-6">
      <section className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold text-blue-700">Contact ColorMind</p>
        <h1 className="mt-3 font-heading text-4xl leading-tight sm:text-6xl">
          Let&apos;s talk about what you&apos;re building.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
          Send questions, product feedback, partnership ideas, or support requests. Include the tool name and any relevant details so we can help quickly.
        </p>

        <a
          href="mailto:hello@colormind.space"
          className="mt-8 inline-flex items-center gap-3 rounded-md bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          <Mail className="h-4 w-4" />
          hello@colormind.space
        </a>

        <div className="mt-12 border-t border-slate-200 pt-6">
          <Link href="/tools" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-700">
            Explore the tools
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
