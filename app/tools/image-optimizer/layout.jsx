import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: {
    absolute: "Free Image Compressor – JPG, PNG, WebP & AVIF | PixHolm",
  },

  description:
    "Compress up to 20 images at once without losing quality. Shrink JPG, PNG, WebP, and AVIF files for faster Core Web Vitals right in your browser.",

  alternates: {
    canonical: `${SITE_URL}/tools/image-optimizer`,
  },

  openGraph: {
    type: "website",
    title: "Free Image Compressor – JPG, PNG, WebP & AVIF | PixHolm",
    description:
      "Compress up to 20 images at once without losing quality. Shrink JPG, PNG, WebP, and AVIF files for faster Core Web Vitals right in your browser.",
    url: "/tools/image-optimizer",
    siteName: "PixHolm",
    images: [
      {
        url: "/optimizer-og.png",
        width: 1200,
        height: 630,
        alt: "Free image compressor online | PixHolm",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Free Image Compressor – JPG, PNG, WebP & AVIF | PixHolm",
    description:
      "Compress up to 20 images at once without losing quality. Shrink JPG, PNG, WebP, and AVIF files for faster Core Web Vitals right in your browser.",
    images: ["/optimizer-og.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
