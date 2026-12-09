import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("code-diff-checker", "PixHolm Code Compare");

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
        ...ogImage,
        alt: "PixHolm Code Diff Checker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Code Diff Checker – Compare Code & Text Online | PixHolm",
    description:
      "Compare two code snippets or files side by side in your browser. Highlight added, removed, and modified lines privately for JS, Python, HTML, CSS & JSON.",
    images: [ogImage.url],
  },
};

export default function CodeDiffCheckerLayout({ children }) {
  return children;
}
