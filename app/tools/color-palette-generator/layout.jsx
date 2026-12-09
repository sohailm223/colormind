import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/tools/color-palette-generator`;
const title = "Interactive Palette Generator & Contrast Checker | PixHolm";
const description =
  "Generate, lock, and reroll accessible color palettes with live WCAG contrast scores. Export instantly to CSS variables, Tailwind config, SCSS, or JSON.";
const ogImage = getToolOgImage("palette-studio", "PixHolm Interactive Palette Generator and Contrast Checker");

export const metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "palette studio",
    "color palette generator",
    "colour palette generator",
    "shareable color palette",
    "WCAG contrast palette",
    "Tailwind color palette generator",
    "CSS variables palette",
    "Coolors alternative",
    "brand color palette generator",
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

export default function ColorPaletteGeneratorLayout({ children }) {
  return children;
}
