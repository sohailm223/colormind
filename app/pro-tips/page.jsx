import { SITE_URL } from "@/lib/site";
import ProTipsView from "@/components/pro-tips/ProTipsView";

export const metadata = {
  title: { absolute: "Developer Pro Tips | Next.js, React, CSS, Performance" },
  description:
    "Browse example-led tips for Next.js, React, JavaScript, CSS, WordPress, HTML and web performance, with code snippets and practical implementation guidance.",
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
    title: "Developer Pro Tips | PixHolm.com",
    description:
      "Example-led Next.js, React, JavaScript, CSS, WordPress, HTML and web performance tips, with code snippets for production websites.",
    url: "/pro-tips",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "PixHolm.com Pro Tips" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Developer Pro Tips | PixHolm.com",
    description: "Browse code-backed developer tips for Next.js, React, CSS, WordPress, accessibility and web performance.",
    images: ["/og-main.png"],
  },
};

export default async function ProTipsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const legacyTopic =
    typeof resolvedSearchParams?.topic === "string"
      ? resolvedSearchParams.topic.toLowerCase().replace(".", "-").replace(/\s+/g, "-")
      : "next-js";

  return <ProTipsView activeSlug={legacyTopic} />;
}
