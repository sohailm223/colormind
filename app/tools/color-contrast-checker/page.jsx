import { SITE_URL } from "@/lib/site";
import ColorLensTool from "@/components/ColorLensTool";

const canonicalUrl = `${SITE_URL}/tools/color-contrast-checker`;
const title = "Colour Contrast Checker for WCAG AA and AAA | PixHolm";
const description =
  "Check text and background colour contrast, see WCAG pass or fail results, and choose the best black or white text colour.";

export const metadata = {
  title,
  description,
  keywords: ["colour contrast checker", "WCAG contrast checker", "best text colour", "accessibility colour tool"],
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title,
    description,
    url: canonicalUrl,
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Colour Contrast Checker" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] },
};

export default function ColorContrastCheckerPage() {
  return <ColorLensTool mode="contrast" />;
}
