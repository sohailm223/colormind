import ProTipsView from "@/components/pro-tips/ProTipsView";

export const metadata = {
  title: "Pro Tips",
  description:
    "Practical developer tips for Next.js, React, CSS, WordPress, HTML, and web performance.",
  alternates: {
    canonical: "/pro-tips",
  },
};

export default function ProTipsPage({ searchParams }) {
  const legacyTopic =
    typeof searchParams?.topic === "string"
      ? searchParams.topic.toLowerCase().replace(".", "-").replace(/\s+/g, "-")
      : "next-js";

  return <ProTipsView activeSlug={legacyTopic} />;
}
