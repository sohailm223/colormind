import ColorLensTool from "@/components/ColorLensTool";

export const metadata = {
  title: "Discover Colours, Names, Similar Shades and Palettes | ColorLens",
  description: "Search recognised colour names, HEX values and keywords like sage green, royal blue or warm beige, then explore similar shades.",
  keywords: ["discover colours", "search colour names", "similar colour finder", "colour detail pages"],
  alternates: { canonical: "/tools/colorlens/discover" },
};

export default function ColorLensDiscoverPage() {
  return <ColorLensTool mode="discover" />;
}
