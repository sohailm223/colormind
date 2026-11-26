import { SITE_URL } from "@/lib/site";
import ColorLensTool from "@/components/ColorLensTool";

const canonicalUrl = `${SITE_URL}/tools/image-palette-extractor`;
const title = "Image Palette Extractor With Colour Names | PixHolm";
const description =
  "Extract 5, 8 or 12 dominant colours from an uploaded image, see real colour names, HEX and RGB values, and save palettes.";

export const metadata = {
  title,
  description,
  keywords: ["image palette extractor", "dominant colour extractor", "extract palette from image", "palette with colour names"],
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title,
    description,
    url: canonicalUrl,
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Image Palette Extractor" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] },
};

export default function ImagePaletteExtractorPage() {
  return <ColorLensTool mode="extractor" />;
}
