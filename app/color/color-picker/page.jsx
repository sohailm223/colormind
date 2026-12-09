import ColorLensTool from "@/components/ColorLensTool";
import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/color/color-picker`;
const title = "Online Color Picker With HEX, RGB, HSL and CMYK | PixHolm";
const description = "Choose a colour visually, identify its closest recognised name, and copy web-ready HEX, RGB, HSL and CMYK values.";
const ogImage = getToolOgImage("colorlens", "PixHolm Color Picker");
export const metadata = { title, description, alternates: { canonical: canonicalUrl }, openGraph: { title, description, url: canonicalUrl, images: [ogImage] }, twitter: { card: "summary_large_image", title, description, images: [ogImage.url] } };

export default function ColorPickerPage() { return <ColorLensTool mode="picker" />; }
