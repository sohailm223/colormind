import ColorLensTool from "@/components/ColorLensTool";
import { SITE_URL } from "@/lib/site";

const canonicalUrl = `${SITE_URL}/color/color-picker`;
const title = "Online Color Picker With HEX, RGB, HSL and CMYK | PixHolm";
const description = "Choose a colour visually, identify its closest recognised name, and copy web-ready HEX, RGB, HSL and CMYK values.";
export const metadata = { title, description, alternates: { canonical: canonicalUrl }, openGraph: { title, description, url: canonicalUrl, images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Color Picker" }] }, twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] } };

export default function ColorPickerPage() { return <ColorLensTool mode="picker" />; }
