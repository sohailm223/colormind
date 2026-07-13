export const metadata = {
  title:
    "Free AI Image Optimizer Online – Compress JPG, PNG, JPEG & WebP Images | ColorMind.space",

  description:
    "Optimize and compress images online for free. Reduce JPG, PNG, JPEG, and WebP file size without visible quality loss. Convert formats, improve web performance, and download in bulk instantly.",

  alternates: {
    canonical: "/tools/image-optimizer",
  },

  keywords: [
    "ai image optimizer",
    "free image optimizer",
    "image compressor online",
    "compress image online",
    "compress jpg online",
    "compress png online",
    "webp optimizer",
    "bulk image compression",
    "online image compressor",
    "reduce image file size",
    "image optimization tool",
  ],

  openGraph: {
    title:
      "Free AI Image Optimizer Online – Compress JPG, PNG & WebP Images | ColorMind.space",

    description:
      "Compress and optimize JPG, PNG, JPEG, and WebP images instantly with no visible quality loss. Fast browser-based image optimization for websites and social media.",

    url: "/tools/image-optimizer",

    images: [
      {
        url: "/optimizer-og.png",
        width: 1200,
        height: 630,
        alt: "Free AI Image Optimizer Tool by ColorMind.space",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Free AI Image Optimizer Online – JPG, PNG & WebP Compressor | ColorMind.space",

    description:
      "Reduce image size instantly with our free AI image optimizer. Compress JPG, PNG, JPEG, and WebP files without losing visible quality.",

    images: ["/optimizer-og.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}