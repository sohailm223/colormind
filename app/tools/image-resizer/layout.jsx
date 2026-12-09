import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("image-resizer", "PixHolm Image Resizer");

export const metadata = {
  title: {
    absolute: "Free Bulk Image Resizer & Cropper (JPG, PNG, WebP) | PixHolm",
  },

  description:
    "Resize and crop images in bulk using exact pixel dimensions or 25+ social media presets for Instagram, YouTube, and web banners. 100% free, no signup.",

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
      "Free Bulk Image Resizer & Cropper (JPG, PNG, WebP) | PixHolm",

    description:
      "Resize and crop images in bulk using exact pixel dimensions or 25+ social media presets for Instagram, YouTube, and web banners. 100% free, no signup.",

    url: "/tools/image-resizer",

    images: [
      {
        ...ogImage,
        alt: "Free Bulk Image Resizer & Cropper | PixHolm",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Free Bulk Image Resizer & Cropper (JPG, PNG, WebP) | PixHolm",

    description:
      "Resize and crop images in bulk using exact pixel dimensions or 25+ social media presets for Instagram, YouTube, and web banners. 100% free, no signup.",

    images: [ogImage.url],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
