import { SITE_URL } from "@/lib/site";
import ColorLensTool from "@/components/ColorLensTool";

export const metadata = {
  title: "Image Palette Extractor With Colour Names | ColorLens",
  description: "Extract 5, 8 or 12 dominant colours from an uploaded image, see real colour names, HEX and RGB values, and save palettes.",
  keywords: ["image palette extractor", "dominant colour extractor", "extract palette from image", "palette with colour names"],
  alternates: { canonical: `${SITE_URL}/tools/colorlens/palette-extractor` },
};

export default function ColorLensPaletteExtractorPage() {
  return <ColorLensTool mode="extractor" />;
}
