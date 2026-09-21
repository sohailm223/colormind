import ColorLensTool from "@/components/ColorLensTool";
import { getColourBySlug, makeColourSlug } from "@/lib/colorLens";

export function generateMetadata({ params }) {
  const colour = getColourBySlug(params.slug);
  if (!colour) {
    return {
      title: "Colour Detail | ColorLens",
      description: "Explore colour codes, similar recognised colours, contrast, and palette ideas in ColorLens.",
      alternates: { canonical: `/tools/colorlens/colours/${params.slug}` },
    };
  }

  return {
    title: `${colour.name} Colour Codes, Similar Shades and Palettes | ColorLens`,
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
      canonical: `/tools/colorlens/colours/${makeColourSlug(colour.name)}`,
    },
    openGraph: {
      title: `${colour.name} | ColorLens`,
      description: `${colour.name} colour codes, similar shades, contrast guidance and palette ideas.`,
      url: `/tools/colorlens/colours/${makeColourSlug(colour.name)}`,
      images: [{ url: "/og-main.png", width: 1200, height: 630, alt: `${colour.name} colour detail` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${colour.name} | ColorLens`,
      description: `${colour.hex} colour codes, similar shades and palettes.`,
      images: ["/og-main.png"],
    },
  };
}

export default function ColorDetailPage({ params }) {
  return <ColorLensTool mode="detail" colourSlug={params.slug} />;
}
