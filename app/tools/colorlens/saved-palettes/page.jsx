import SavedPalettesClient from "./SavedPalettesClient";

export const metadata = {
  title: "Saved Colour Palettes and Project Folders | ColorLens",
  description: "Save colour palettes locally, organise them by project tag, and reuse palettes for websites, branding and social media.",
  keywords: ["saved colour palettes", "palette folders", "project colour palette", "brand palette organiser"],
  alternates: { canonical: "/tools/colorlens/saved-palettes" },
};

export default function ColorLensSavedPage() {
  return <SavedPalettesClient />;
}
