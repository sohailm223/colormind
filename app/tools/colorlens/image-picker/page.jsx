import { SITE_URL } from "@/lib/site";
import ColorLensTool from "@/components/ColorLensTool";

export const metadata = {
  title: "Image Colour Picker With Real Colour Names | ColorLens",
  description: "Upload an image, click any pixel, and identify the picked colour with HEX, RGB, HSL, CMYK, closest recognised name, source and similarity.",
  keywords: ["image colour picker", "pick colour from image", "image eyedropper", "colour name from image"],
  alternates: { canonical: `${SITE_URL}/tools/colorlens/image-picker` },
};

export default function ColorLensImagePickerPage() {
  return <ColorLensTool mode="image" />;
}
