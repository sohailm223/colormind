import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = `Free Palette Studio - Color Palette Generator With Contrast Export | ${SITE_NAME}`;
const description =
  "Generate shareable color palettes with lock and reroll controls, WCAG contrast checks, CSS variables, Tailwind config, SCSS export, and URL palette sharing.";

export const metadata = {
  title,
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
  alternates: {
    canonical: "/tools/palette-studio",
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/tools/palette-studio`,
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind Palette Studio color palette generator",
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

export default function PaletteStudioLayout({ children }) {
  return children;
}
