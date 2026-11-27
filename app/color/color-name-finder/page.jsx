import ColorLensTool from "@/components/ColorLensTool";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { TOOL_SEO } from "@/data/toolSeo";
import { SITE_URL } from "@/lib/site";

const canonicalUrl = `${SITE_URL}/color/color-name-finder`;
const title = "Color Name Finder — HEX, RGB, HSL and CMYK | PixHolm";
const description = "Find the closest recognised colour name from a HEX value or image, inspect colour values, and explore related named colours.";

export const metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl },
  openGraph: { title, description, url: canonicalUrl, images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm Color Name Finder" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-main.png"] },
};

export default async function ColorNameFinderPage({ searchParams }) {
  const params = await searchParams;
  const discover = params?.view === "discover";
  return <><ColorLensTool mode={discover ? "discover" : "home"} />{discover ? null : <ToolSeoContent {...TOOL_SEO.colorlens} />}</>;
}
