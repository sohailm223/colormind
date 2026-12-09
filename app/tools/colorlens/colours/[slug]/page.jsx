import { SITE_URL, serializeJsonLd } from "@/lib/site";
import { notFound } from "next/navigation";

import ColourDetailView from "@/components/colorlens/ColourDetailView";
import { NAMED_COLOURS, getColourBySlug, makeColourSlug } from "@/lib/colorLens";
import { getToolOgImage } from "@/lib/toolOgImages";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const colour = getColourBySlug(slug);
  if (!colour) {
    // Unknown slugs used to render a thin page with index,follow — an
    // unbounded space of empty URLs. They are 404s now.
    return {
      title: "Colour not found | PixHolm",
      robots: { index: false, follow: true },
    };
  }

  /*
   * Colour pages used to run 61-76 characters, so the longest colour names
   * were truncated in search results. Trim the phrase, and add the hex code
   * back only when the finished title still fits inside a SERP.
   */
  const suffix = " | PixHolm";
  const withHex = `${colour.name} ${colour.hex} Colour Codes & Palettes`;
  const title =
    withHex.length + suffix.length <= 60
      ? `${withHex}${suffix}`
      : `${colour.name} Colour Codes & Palettes${suffix}`;

  return {
    title,
    description: `Explore ${colour.name} (${colour.hex}) with HEX, RGB, HSL, CMYK, similar recognised colours, best text colours and matching palettes.`,
    keywords: [
      colour.name,
      colour.hex,
      `${colour.name} hex`,
      `${colour.name} RGB`,
      `${colour.name} palette`,
      "colour detail page",
    ],
    alternates: {
      canonical: `${SITE_URL}/color/colors/${makeColourSlug(colour.name)}`,
    },
    openGraph: {
      title: `${colour.name} | PixHolm`,
      description: `${colour.name} colour codes, similar shades, contrast guidance and palette ideas.`,
      url: `/color/colors/${makeColourSlug(colour.name)}`,
      images: [getToolOgImage("colorlens", `${colour.name} colour detail`)],
    },
    twitter: {
      card: "summary_large_image",
      title: `${colour.name} | PixHolm`,
      description: `${colour.hex} colour codes, similar shades and palettes.`,
      images: [getToolOgImage("colorlens", `${colour.name} colour detail`).url],
    },
  };
}

export function generateStaticParams() {
  return NAMED_COLOURS.map((colour) => ({ slug: makeColourSlug(colour.name) }));
}

export const dynamicParams = false;

export default async function ColorDetailPage({ params }) {
  const { slug } = await params;
  const colour = getColourBySlug(slug);
  if (!colour) {
    notFound();
  }

  const pageUrl = `${SITE_URL}/color/colors/${makeColourSlug(colour.name)}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "PixHolm", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
      { "@type": "ListItem", position: 3, name: "Color Name Finder", item: `${SITE_URL}/color/color-name-finder` },
      { "@type": "ListItem", position: 4, name: colour.name, item: pageUrl },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumb) }} />
      <ColourDetailView colour={colour} />
    </>
  );
}
