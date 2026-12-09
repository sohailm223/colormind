import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/tools/color-palette-library`;
const title = "250+ Curated Color Palettes for Web & Branding | PixHolm";
const description =
  "Browse 250+ ready-to-use color palettes by mood, industry, and style. Copy HEX codes or CSS variables in one click for websites, UI, and brand design.";
const ogImage = getToolOgImage("color-palette", "PixHolm Curated Color Palette Library");

export const metadata = {
  title,
  description,
  keywords: [
    "curated color palettes",
    "color palette library",
    "website color palettes",
    "brand color palettes",
    "accessible color palettes",
    "tailwind color palette",
    "color palette collection",
  ],
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title,
    description,
    url: canonicalUrl,
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

export default function ColorPaletteLibraryLayout({ children }) {
  return children;
}
