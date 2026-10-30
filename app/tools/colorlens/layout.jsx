import { SITE_URL } from "@/lib/site";

const title = "Color Name Finder & Color Picker";
const description =
  "Find a color name from HEX or image, view HEX, RGB, HSL and CMYK, extract palettes, and check contrast. Supports both US and UK colour searches.";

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
    "color name finder from image",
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
