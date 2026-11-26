import { SITE_URL } from "@/lib/site";
import ColorLensTool from "@/components/ColorLensTool";

const canonicalUrl = `${SITE_URL}/tools/image-color-picker`;
const title = "Image Colour Picker With Real Colour Names | PixHolm";
const description =
  "Upload an image, click any pixel, and identify the picked colour with HEX, RGB, HSL, CMYK, closest recognised name, source and similarity.";

export const metadata = {
  title,
  description,
  keywords: ["image colour picker", "pick colour from image", "image eyedropper", "colour name from image"],
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title,
    description,
    url: canonicalUrl,
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Image Colour Picker" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] },
};

export default function ImageColorPickerPage() {
  return <ColorLensTool mode="image" />;
}
