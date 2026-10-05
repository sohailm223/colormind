import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: "Free Code Diff Checker & Code Reviewer",
  description:
    "Compare original and changed code, inspect added, removed, and modified lines, and save your last two comparisons locally.",
  keywords: [
    "code diff checker",
    "free code diff tool",
    "compare code online",
    "side by side diff",
    "inline code diff",
    "JavaScript diff checker",
    "local code comparison",
    "code reviewer tool",
  ],
  alternates: {
    canonical: `${SITE_URL}/tools/code-diff-checker`,
  },
  openGraph: {
    title: "Free Code Diff Checker & Code Reviewer | ColorMind",
    description:
      "Compare code changes locally with side-by-side and inline diff views.",
    url: "/tools/code-diff-checker",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind Code Diff Checker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Code Diff Checker & Code Reviewer | ColorMind",
    description:
      "Compare code changes locally with side-by-side and inline diff views.",
    images: ["/og-main.png"],
  },
};

export default function CodeDiffCheckerLayout({ children }) {
  return children;
}
