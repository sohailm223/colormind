import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("image-optimizer", "PixHolm Image Optimizer");

export const metadata = {
  title: {
    absolute: "Free Image Optimizer for Web – JPG, PNG, WebP & AVIF | PixHolm",
  },

  description:
    "Optimize up to 20 JPG, PNG, WebP, or AVIF images for efficient web use. Adjust quality, compare results, keep or change formats, and download files individually or as a ZIP.",

  alternates: {
    canonical: `${SITE_URL}/tools/image-optimizer`,
  },

  openGraph: {
    type: "website",
    title: "Free Image Optimizer for Web – JPG, PNG, WebP & AVIF | PixHolm",
    description:
      "Optimize up to 20 JPG, PNG, WebP, or AVIF images for efficient web use. Adjust quality, compare results, keep or change formats, and download files individually or as a ZIP.",
    url: "/tools/image-optimizer",
    siteName: "PixHolm",
    images: [
      {
        ...ogImage,
        alt: "Free image compressor online | PixHolm",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Free Image Optimizer for Web – JPG, PNG, WebP & AVIF | PixHolm",
    description:
      "Optimize up to 20 JPG, PNG, WebP, or AVIF images for efficient web use. Adjust quality, compare results, keep or change formats, and download files individually or as a ZIP.",
    images: [ogImage.url],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
