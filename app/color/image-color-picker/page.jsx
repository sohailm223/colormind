import ColorLensTool from "@/components/ColorLensTool";
import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/color/image-color-picker`;
const title = "Image Colour Picker With Real Colour Names | PixHolm";
const description = "Upload an image, click any pixel, and identify the picked colour with HEX, RGB, HSL, CMYK, closest recognised name, source and similarity.";
const ogImage = getToolOgImage("colorlens", "PixHolm Image Colour Picker");
export const metadata = { title, description, alternates: { canonical: canonicalUrl }, openGraph: { title, description, url: canonicalUrl, images: [ogImage] }, twitter: { card: "summary_large_image", title, description, images: [ogImage.url] } };
export default function ImageColorPickerPage() { return <ColorLensTool mode="image" />; }
