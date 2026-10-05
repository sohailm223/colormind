import { SITE_URL } from "@/lib/site";
import SavedPalettesClient from "./SavedPalettesClient";

// This page depends on the signed-in Clerk user and account-specific API data.
// It must not be rendered as a static page during deployment.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Saved Colour Palettes and Project Folders | ColorLens",
  description: "Save colour palettes locally, organise them by project tag, and reuse palettes for websites, branding and social media.",
  keywords: ["saved colour palettes", "palette folders", "project colour palette", "brand palette organiser"],
  alternates: { canonical: `${SITE_URL}/tools/colorlens/saved-palettes` },
  robots: {
    index: false,
    follow: false,
  },
};

export default function ColorLensSavedPage() {
  return <SavedPalettesClient />;
}
