import { SITE_URL } from "@/lib/site";
import ColorLensTool from "@/components/ColorLensTool";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/tools/image-palette-extractor`;
const title = "Image Palette Extractor With Colour Names | PixHolm";
const description =
  "Extract 5, 8 or 12 dominant colours from an uploaded image, see real colour names, HEX and RGB values, and save palettes.";
const ogImage = getToolOgImage("colorlens", "PixHolm Image Palette Extractor");

export const metadata = {
  title,
  description,
  keywords: ["image palette extractor", "dominant colour extractor", "extract palette from image", "palette with colour names"],
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title,
    description,
    url: canonicalUrl,
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

export default function ImagePaletteExtractorPage() {
  return <ColorLensTool mode="extractor" />;
}
