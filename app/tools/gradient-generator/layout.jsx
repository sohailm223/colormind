import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("gradient-generator", "PixHolm Gradient Generator");

const title = "CSS Gradient Generator with Presets & Code Export";
const description =
  "Create linear, radial, conic and repeating CSS gradients. Stack layers, animate stops, preview designs and export CSS, Tailwind, SCSS, SVG or HTML.";

export const metadata = {
  title,
  description,
  keywords: [
    "css gradient generator",
    "linear gradient generator",
    "radial gradient generator",
    "conic gradient generator",
    "animated gradient css",
    "css gradient animation generator",
    "mesh gradient generator",
    "gradient background generator",
    "tailwind gradient generator",
    "css gradient presets",
  ],
  alternates: {
    canonical: `${SITE_URL}/tools/gradient-generator`,
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/tools/gradient-generator`,
    images: [
      {
        ...ogImage,
        alt: "PixHolm CSS gradient generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage.url],
  },
};

export default function GradientGeneratorLayout({ children }) {
  return children;
}
