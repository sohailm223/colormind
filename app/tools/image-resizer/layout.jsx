export const metadata = {
  title:
    "Resize Image Online - Crop and Bulk Resize Images | ColorMind.space",

  description:
    "Resize image online for Instagram, websites, ecommerce, and apps. Crop images to size online free, bulk resize JPG, PNG, JPEG, and WebP files, then export fast.",

  alternates: {
    canonical: "/tools/image-resizer",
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
    "bulk image resize tool",
    "online photo resizer",
    "image size changer",
    "social media image resizer",
  ],

  openGraph: {
    title:
      "Resize Image Online - JPG, PNG & WebP Resizer | ColorMind.space",

    description:
      "Resize images for Instagram, websites, ecommerce, and apps. Crop, fit, and bulk export JPG, PNG, JPEG, and WebP files.",

    url: "/tools/image-resizer",

    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Free Image Resizer Tool by ColorMind.space",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Resize Image Online - JPG, PNG & WebP Resizer | ColorMind.space",

    description:
      "Fast online image resizer for Instagram, website images, ecommerce assets, and bulk exports.",

    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
