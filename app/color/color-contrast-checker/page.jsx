import ColorLensTool from "@/components/ColorLensTool";
import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/color/color-contrast-checker`;
const title = "Colour Contrast Checker for WCAG AA and AAA | PixHolm";
const description = "Check text and background colour contrast, see WCAG pass or fail results, and choose the best black or white text colour.";
const ogImage = getToolOgImage("colorlens", "PixHolm Colour Contrast Checker");
export const metadata = { title, description, alternates: { canonical: canonicalUrl }, openGraph: { title, description, url: canonicalUrl, images: [ogImage] }, twitter: { card: "summary_large_image", title, description, images: [ogImage.url] } };
export default function ColorContrastCheckerPage() { return <ColorLensTool mode="contrast" />; }
