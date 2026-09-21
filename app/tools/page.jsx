import ToolsDirectoryView from "@/components/tools/ToolsDirectoryView";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: "Free Developer Tools Online",
  description:
    "Browse free developer tools online for image optimization, image resizing, image conversion, colour discovery, password generation, code comparison, and file sharing.",
  keywords: [
    "free developer tools online",
    "all-in-one web performance toolkit",
    "online tools for web developers no signup",
    "best free image compression tools 2026",
    "website speed optimization tools",
    "free color tools online",
  ],
  alternates: {
    canonical: "/tools",
  },
  openGraph: {
    title: "All Tools | ColorMind.space",
    description:
      "Explore free online tools for image workflows, colour systems, security, and developer productivity.",
    url: "/tools",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind.space tools directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Tools | ColorMind.space",
    description:
      "Explore free online tools for web developers, designers, and creators.",
    images: ["/og-main.png"],
  },
};

export default function ToolsPage() {
  const liveToolsSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Live ColorMind Tools",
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
