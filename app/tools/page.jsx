import ToolsDirectoryView from "@/components/tools/ToolsDirectoryView";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: "Free Developer Tools Online",
  description:
    "Use PixHolm for image compression, resizing, conversion, colour palettes, CSS gradients, code comparison, passwords and file sharing. No signup needed.",
  keywords: [
    "free developer tools online",
    "all-in-one web performance toolkit",
    "online tools for web developers no signup",
    "best free image compression tools 2026",
    "website speed optimization tools",
    "free color tools online",
    "CSS gradient generator",
    "free design tools online",
  ],
  alternates: {
    canonical: `${SITE_URL}/tools`,
  },
  openGraph: {
    title: "All Tools | PixHolm.com",
    description:
      "Use free browser tools to compress images, explore colour palettes, create CSS gradients, compare code, generate passwords and share files.",
    url: "/tools",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm.com tools directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Tools | PixHolm.com",
    description:
      "Free browser tools for image, colour, design, code and file-sharing workflows.",
    images: ["/og-main.png"],
  },
};

export default function ToolsPage() {
  const liveToolsSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Live PixHolm tools",
    itemListElement: LIVE_TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${SITE_URL}${tool.href}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(liveToolsSchema) }}
      />
      <ToolsDirectoryView />
    </>
  );
}
