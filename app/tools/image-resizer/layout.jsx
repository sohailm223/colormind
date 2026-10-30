import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: "Resize Image Online — JPG, PNG, WebP & AVIF",

  description:
    "Resize JPG, PNG, WebP, or AVIF images for Instagram, websites, and product grids. Batch upload, presets, exact dimensions, and format-aware exports.",

  alternates: {
    canonical: `${SITE_URL}/tools/image-resizer`,
  },

  keywords: [
    "free image resizer",
    "resize image for Instagram",
    "resize image for website online",
    "crop image to size online free",
    "bulk image resize",
    "image resizer for React apps",
    "image resizer for WordPress",
    "image resizer for ecommerce",
    "resize image online",
    "image resizer tool",
    "resize jpg online",
    "resize png online",
    "resize webp image",
    "resize avif image",
    "avif image resizer",
    "bulk image resize tool",
    "online photo resizer",
    "image size changer",
    "social media image resizer",
    "resize image and change format",
    "image resizer with presets",
    "rename resized images",
    "optimize resized images",
  ],

  openGraph: {
    title:
      "Resize Images Online - JPG, PNG, WebP & AVIF | PixHolm.com",

    description:
      "Resize images for Instagram, websites, ecommerce, and apps. Use presets or custom dimensions, fit or fill, export JPG, PNG, WebP, or AVIF, and optimize next.",

    url: "/tools/image-resizer",

    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Free Image Resizer Tool by PixHolm.com",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Resize Images Online - JPG, PNG, WebP & AVIF | PixHolm.com",

    description:
      "Batch resize JPG, PNG, WebP, and AVIF images with presets, custom dimensions, and optimizer handoff.",

    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
