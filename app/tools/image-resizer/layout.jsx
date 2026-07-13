export const metadata = {
  title:
    "Free Image Resizer Online – Resize JPG, PNG, JPEG & WebP Images Instantly | ColorMind.space",

  description:
    "Resize images online for free. Change dimensions, crop, fit, and export JPG, PNG, JPEG, and WebP images instantly. Bulk image resizing with fast ZIP download support.",

  alternates: {
    canonical: "/tools/image-resizer",
  },

  keywords: [
    "free image resizer",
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
      "Free Image Resizer Online – Resize JPG, PNG & WebP Images | ColorMind.space",

    description:
      "Resize, crop, and optimize JPG, PNG, JPEG, and WebP images online with precise controls and bulk ZIP export support.",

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
      "Free Image Resizer Online – JPG, PNG & WebP Resizer | ColorMind.space",

    description:
      "Fast online image resizer for JPG, PNG, JPEG, and WebP images. Resize, crop, and export instantly.",

    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}