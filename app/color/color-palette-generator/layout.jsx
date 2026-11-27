import { SITE_URL } from "@/lib/site";

const canonicalUrl = `${SITE_URL}/color/color-palette-generator`;
const title = "Interactive Palette Generator & Contrast Checker | PixHolm";
const description = "Generate, lock, and reroll accessible color palettes with live WCAG contrast scores. Export instantly to CSS variables, Tailwind config, SCSS, or JSON.";
export const metadata = { title: { absolute: title }, description, alternates: { canonical: canonicalUrl }, openGraph: { title, description, url: canonicalUrl, images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Interactive Palette Generator and Contrast Checker" }] }, twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] } };
export default function ColorPaletteGeneratorLayout({ children }) { return children; }
