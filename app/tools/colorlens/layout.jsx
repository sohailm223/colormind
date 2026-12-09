import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const title = "Color Name Finder & Image Picker (HEX to Name) | PixHolm";
const description =
  "Identify the closest real color name from any HEX code or uploaded image pixel. Extract palettes and check WCAG contrast ratios free in your browser.";
const ogImage = getToolOgImage("colorlens", "PixHolm Color Name Finder");

export const metadata = {
  title: {
    absolute: title,
  },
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
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage.url],
  },
};

export default function ColorLensLayout({ children }) {
  return children;
}
