import { SITE_URL } from "@/lib/site";

const title = "Colour Name Finder & Color Picker";
const description =
  "Pick any colour, find its closest recognised name, and read HEX, RGB, HSL and CMYK values. Extract palettes from images and check contrast.";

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
    canonical: `${SITE_URL}/tools/colorlens`,
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/tools/colorlens`,
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm colour name finder" }],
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
