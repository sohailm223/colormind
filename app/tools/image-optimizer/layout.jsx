import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: "Free Image Compressor – JPG, PNG, WebP & AVIF",

  description:
    "Compress JPG, PNG, JPEG, WebP, and AVIF images online. Reduce file size, control quality, and download optimized images in seconds.",

  alternates: {
    canonical: `${SITE_URL}/tools/image-optimizer`,
  },

  openGraph: {
    type: "website",
    title: "Free Image Compressor – JPG, PNG, WebP & AVIF",
    description:
      "Compress JPG, PNG, JPEG, WebP, and AVIF images for free. Reduce file size, control image quality, and download optimized images in seconds.",
    url: "/tools/image-optimizer",
    siteName: "PixHolm.com",
    images: [
      {
        url: "/optimizer-og.png",
        width: 1200,
        height: 630,
        alt: "Free image compressor online by PixHolm.com",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Free Image Compressor – JPG, PNG, WebP & AVIF",
    description:
      "Compress and optimize JPG, PNG, JPEG, WebP, and AVIF images for free.",
    images: ["/optimizer-og.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
