import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = `ColorLens - Colour Name Finder | ${SITE_NAME}`;
const description =
  "ColorLens helps you pick any colour, identify its closest recognised real colour name, inspect HEX, RGB, HSL and CMYK values, extract image palettes, and check accessibility contrast.";

export const metadata = {
  title,
  description,
  keywords: [
    "colour name finder",
    "color name finder",
    "find colour name from hex",
    "image colour picker",
    "image color picker",
    "palette extractor",
    "contrast checker",
    "closest recognised colour name",
    "ColorLens",
  ],
  alternates: {
    canonical: "/tools/colorlens",
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/tools/colorlens`,
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorLens colour name finder" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-main.png"],
  },
};

export default function ColorLensLayout({ children }) {
  return children;
}
