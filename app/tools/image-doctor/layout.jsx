import { SITE_URL } from "@/lib/site";

const title = "Website Image Doctor: Free Image Audit with Evidence & Scores";
const description =
  "Scan any public website for broken, oversized, and invisible images. Real byte and dimension measurements, Image Delivery/SEO/Accessibility scorecards, a prioritized fix list, and CSV/JSON export — free, no signup.";

export const metadata = {
  title,
  description,
  keywords: [
    "website image audit",
    "image seo checker",
    "broken image checker",
    "image size checker",
    "alt text checker",
    "missing alt checker",
    "website image analyzer",
    "image optimization audit",
    "oversized image finder",
    "image seo audit tool",
  ],
  alternates: {
    canonical: `${SITE_URL}/tools/image-doctor`,
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/tools/image-doctor`,
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm Website Image Doctor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-main.png"],
  },
};

export default function ImageDoctorLayout({ children }) {
  return children;
}
