import { SITE_URL } from "@/lib/site";
import ColorLensTool from "@/components/ColorLensTool";

export const metadata = {
  title: "Colour Picker and Real Colour Name Finder | ColorLens",
  description: "Pick a colour, enter a HEX code, copy HEX, RGB, HSL and CMYK values, and see the exact or closest recognised colour name.",
  keywords: ["colour picker", "hex colour name", "rgb hsl cmyk converter", "closest colour name"],
  alternates: { canonical: `${SITE_URL}/tools/colorlens/picker` },
};

export default function ColorLensPickerPage() {
  return <ColorLensTool mode="picker" />;
}
