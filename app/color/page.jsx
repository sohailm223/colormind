import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { COLOR_STUDIO_TOOLS } from "@/data/colorStudioTools";

const canonicalUrl = `${SITE_URL}/color`;
const title = "PixHolm Color Studio — Color Tools and Palettes";
const description = "Explore PixHolm Color Studio tools for colour names, picking, image palettes, contrast checks, palette generation and curated inspiration.";

export const metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl },
  openGraph: { title, description, url: canonicalUrl, images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Color Studio" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] },
};

export default function ColorStudioPage() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "PixHolm Color Studio tools",
    itemListElement: COLOR_STUDIO_TOOLS.map(({ name, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      url: `${SITE_URL}${href}`,
    })),
  };

  return (
    <main className="bg-[#f6f3ee] px-4 py-16 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <div className="mx-auto max-w-7xl">
        <p className="font-highlight text-xs uppercase tracking-[0.22em] text-primary">PixHolm Color Studio</p>
        <h1 className="mt-4 max-w-4xl font-heading text-[clamp(2.8rem,7vw,6.5rem)] font-normal leading-[0.92] tracking-[-0.045em] text-slate-950">Colour tools for finding, checking and building.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">Pick colours from images, identify recognised names, test accessible contrast, or turn an idea into a practical palette.</p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLOR_STUDIO_TOOLS.map(({ name, href, summary }) => (
            <Link key={href} href={href} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
              <h2 className="font-heading text-2xl text-slate-950">{name}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{summary}</p>
              <span className="mt-6 inline-flex text-sm font-semibold text-primary">Open tool <span aria-hidden="true" className="ml-1 transition group-hover:translate-x-1">→</span></span>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-sm text-slate-600">Returning to a private collection? <Link className="font-semibold text-primary hover:underline" href="/color/saved-palettes">Open saved palettes</Link>.</div>
      </div>
    </main>
  );
}
