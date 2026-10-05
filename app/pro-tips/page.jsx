import { SITE_URL } from "@/lib/site";
import ProTipsView from "@/components/pro-tips/ProTipsView";

export const metadata = {
  title: { absolute: "Developer Pro Tips | Next.js, React, CSS, Performance" },
  description:
    "Practical developer tips for Next.js, React, CSS, WordPress, HTML, and web performance.",
  keywords: [
    "developer pro tips",
    "Next.js tips",
    "React tips",
    "CSS tips",
    "WordPress developer tips",
    "web performance tips",
    "HTML accessibility tips",
  ],
  alternates: {
    canonical: `${SITE_URL}/pro-tips`,
  },
  openGraph: {
    title: "Developer Pro Tips | ColorMind.space",
    description:
      "Practical Next.js, React, CSS, WordPress, HTML, accessibility, and performance tips for production websites.",
    url: "/pro-tips",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorMind.space Pro Tips" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Developer Pro Tips | ColorMind.space",
    description: "Browse practical web development tips for shipping better websites.",
    images: ["/og-main.png"],
  },
};

export default function ProTipsPage({ searchParams }) {
  const legacyTopic =
    typeof searchParams?.topic === "string"
      ? searchParams.topic.toLowerCase().replace(".", "-").replace(/\s+/g, "-")
      : "next-js";

  return <ProTipsView activeSlug={legacyTopic} />;
}
