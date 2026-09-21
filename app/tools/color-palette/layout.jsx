import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = `Color Palette Collections for Websites and Branding | ${SITE_NAME}`;
const description =
  "Browse curated color palettes by category including pastel, vintage, retro, neon, warm, cold, seasonal, branding, website and social media palettes.";

export const metadata = {
  title,
  description,
  keywords: [
    "color palette",
    "colour palette",
    "website color palettes",
    "brand color palettes",
    "pastel color palettes",
    "vintage color palettes",
    "neon color palettes",
    "social media color palettes",
    "color palette collection",
  ],
  alternates: {
    canonical: "/tools/color-palette",
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/tools/color-palette`,
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorMind color palette collections" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-main.png"],
  },
};

export default function ColorPaletteLayout({ children }) {
  return children;
}
