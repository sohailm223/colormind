import SavedPalettesPage from "@/app/tools/colorlens/saved-palettes/page";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Saved Colour Palettes and Project Folders | PixHolm",
  description: "Save colour palettes locally, organise them by project tag, and reuse palettes for websites, branding and social media.",
  alternates: { canonical: `${SITE_URL}/color/saved-palettes` },
  openGraph: {
    title: "Saved Colour Palettes and Project Folders | PixHolm",
    description: "Save colour palettes locally, organise them by project tag, and reuse palettes for websites, branding and social media.",
    url: `${SITE_URL}/color/saved-palettes`,
  },
  robots: { index: false, follow: false },
};

export default SavedPalettesPage;
