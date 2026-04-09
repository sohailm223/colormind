export const metadata = {
  title: "AI Image Optimizer",
  description:
    "Optimize and compress PNG, JPG, JPEG, and WebP images without visible quality loss. Convert format, reduce size, and download in bulk.",
  alternates: {
    canonical: "/tools/image-optimizer",
  },
  keywords: [
    "ai image optimizer",
    "image compressor online",
    "compress jpg online",
    "compress png online",
    "webp optimizer",
    "bulk image compression",
  ],
  openGraph: {
    title: "AI Image Optimizer | ColorMind.space",
    description:
      "Compress PNG, JPG, JPEG, and WebP images in seconds. Fast, browser-based optimization for web performance.",
    url: "/tools/image-optimizer",
    images: [
      {
        url: "/optimizer-og.png",
        width: 1200,
        height: 630,
        alt: "ColorMind Image Optimizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Image Optimizer | ColorMind.space",
    description:
      "Compress PNG, JPG, JPEG, and WebP images in seconds with no visible quality loss.",
    images: ["/optimizer-og.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
