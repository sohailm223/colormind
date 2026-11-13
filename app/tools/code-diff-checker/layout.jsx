import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: {
    absolute: "Code Diff Checker – Compare Code & Text Online | PixHolm",
  },
  description:
    "Compare two code snippets or files side by side in your browser. Highlight added, removed, and modified lines privately for JS, Python, HTML, CSS & JSON.",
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
    title: "Code Diff Checker – Compare Code & Text Online | PixHolm",
    description:
      "Compare two code snippets or files side by side in your browser. Highlight added, removed, and modified lines privately for JS, Python, HTML, CSS & JSON.",
    url: "/tools/code-diff-checker",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm Code Diff Checker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Code Diff Checker – Compare Code & Text Online | PixHolm",
    description:
      "Compare two code snippets or files side by side in your browser. Highlight added, removed, and modified lines privately for JS, Python, HTML, CSS & JSON.",
    images: ["/og-main.png"],
  },
};

export default function CodeDiffCheckerLayout({ children }) {
  return children;
}
