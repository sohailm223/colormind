export const metadata = {
  title: "Free Image Resizer",
  description:
    "Resize and crop PNG, JPG, JPEG, and WebP images online. Set exact dimensions, adjust placement, and export single or bulk downloads.",
  alternates: {
    canonical: "/tools/image-resizer",
  },
  keywords: [
    "free image resizer",
    "resize image online",
    "resize jpg",
    "resize png",
    "webp resizer",
    "bulk image resize tool",
  ],
  openGraph: {
    title: "Free Image Resizer | ColorMind.space",
    description:
      "Resize and crop PNG, JPG, JPEG, and WebP images with precise controls. Browser-based and fast.",
    url: "/tools/image-resizer",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind Image Resizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Image Resizer | ColorMind.space",
    description:
      "Resize and crop images online with accurate dimensions and fast export.",
    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
