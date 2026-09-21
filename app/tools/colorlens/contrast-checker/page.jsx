import ColorLensTool from "@/components/ColorLensTool";

export const metadata = {
  title: "Colour Contrast Checker and WCAG Readability Tool | ColorLens",
  description: "Check text and background colour contrast, see WCAG pass or fail results, and choose the best black or white text colour.",
  keywords: ["colour contrast checker", "WCAG contrast checker", "best text colour", "accessibility colour tool"],
  alternates: { canonical: "/tools/colorlens/contrast-checker" },
};

export default function ColorLensContrastPage() {
  return <ColorLensTool mode="contrast" />;
}
