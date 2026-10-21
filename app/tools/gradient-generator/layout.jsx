import { SITE_URL } from "@/lib/site";

const title = "CSS Gradient Generator: Layered Presets, Animation & Code Export";
const description =
  "Build linear, radial, conic, mesh and aurora CSS gradients with layered presets, blend modes, grain, and animated motion. Copy production-ready CSS, Tailwind, SCSS, SVG, or HTML — free, in your browser.";

export const metadata = {
  title,
  description,
  keywords: [
    "css gradient generator",
    "gradient generator",
    "linear gradient generator",
    "radial gradient generator",
    "conic gradient generator",
    "mesh gradient generator",
    "animated gradient generator",
    "gradient css code",
    "tailwind gradient generator",
    "svg gradient generator",
    "gradient maker",
    "background gradient generator",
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
        alt: "PixHolm CSS Gradient Generator",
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
