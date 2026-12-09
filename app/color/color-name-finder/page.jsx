import ColorLensTool from "@/components/ColorLensTool";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const canonicalUrl = `${SITE_URL}/color/color-name-finder`;
const title = "Color Name Finder — HEX, RGB, HSL and CMYK | PixHolm";
const description = "Find the closest recognised colour name from a HEX value or image, inspect colour values, and explore related named colours.";
const ogImage = getToolOgImage("colorlens", "PixHolm Color Name Finder");

export const metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl },
  openGraph: { title, description, url: canonicalUrl, images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

export default async function ColorNameFinderPage({ searchParams }) {
  const params = await searchParams;
  const discover = params?.view === "discover";
  return <><ColorLensTool mode={discover ? "discover" : "home"} />{discover ? null : <ToolSeoContent {...TOOL_SEO.colorlens} />}</>;
}
