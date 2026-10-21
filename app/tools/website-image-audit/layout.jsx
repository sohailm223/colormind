import { SITE_URL } from "@/lib/site";

/* The site layout appends " | PixHolm" via its title template, producing
   exactly: Website Image Audit Tool – Check SEO, Speed & Quality | PixHolm */
const title = "Website Image Audit Tool – Check SEO, Speed & Quality";
const description =
  "PixVitals scans any website — WordPress, Shopify, Wix, Squarespace, Next.js or plain HTML — for broken, oversized and slow images. Browser-rendered checks for image SEO, speed and quality with evidence, scores and a fix list. Free, no signup.";

export const metadata = {
  title,
  description,
  keywords: [
    "website image audit",
    "image audit tool",
    "website image checker",
    "image seo checker",
    "broken image checker",
    "alt text checker",
    "image size checker",
    "wordpress image audit",
    "shopify image checker",
    "wix image checker",
    "image optimization audit",
    "pixvitals",
  ],
  alternates: {
    canonical: `${SITE_URL}/tools/website-image-audit`,
  },
  openGraph: {
    title: `${title} | PixHolm`,
    description,
    url: `${SITE_URL}/tools/website-image-audit`,
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixVitals — Website Image Audit Tool by PixHolm",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | PixHolm`,
    description,
    images: ["/og-main.png"],
  },
};

export default function WebsiteImageAuditLayout({ children }) {
  return children;
}
