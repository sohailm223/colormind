import { SITE_URL } from "@/lib/site";

const title = "CSS Gradient Generator: Presets, Animation and Code Export";
const description =
  "Build CSS gradients with linear, radial, conic and repeating types, stack gradient layers, animate them, and export CSS, Tailwind, SCSS, SVG or a standalone HTML file.";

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
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm CSS gradient generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-main.png"],
  },
};

export default function GradientGeneratorLayout({ children }) {
  return children;
}
