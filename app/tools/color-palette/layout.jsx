import { SITE_URL } from "@/lib/site";

const title = "250+ Curated Color Palettes for Web & Branding | PixHolm";
const description =
  "Browse 250+ ready-to-use color palettes by mood, industry, and style. Copy HEX codes or CSS variables in one click for websites, UI, and brand design.";

export const metadata = {
  title,
  description,
  keywords: [
    "color palette generator",
    "color scheme generator",
    "palette generator",
    "coolors alternative",
    "wcag contrast palette",
    "brand color palette generator",
    "tailwind color palette",
    "css palette generator",
    "color palette collection",
  ],
  alternates: {
    canonical: `${SITE_URL}/tools/color-palette`,
  },
  openGraph: {
    title: `${title} | PixHolm`,
    description,
    url: `${SITE_URL}/tools/color-palette`,
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Color Palette Generator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | PixHolm`,
    description,
    images: ["/og-main.png"],
  },
};

export default function ColorPaletteLayout({ children }) {
  return children;
}
