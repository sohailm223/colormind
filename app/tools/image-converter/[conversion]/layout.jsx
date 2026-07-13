export const metadata = {
  title: {
    default: "Free Image Converter Online | ColorMind.space",
    template: "%s | ColorMind.space",
  },

  description:
    "Convert images online for free with support for PNG, JPG, JPEG, WebP, AVIF, and GIF formats. Fast, secure, and browser-based image conversion tool.",

  keywords: [
    "free image converter",
    "image converter online",
    "png to jpg converter",
    "jpg to png converter",
    "webp converter",
    "avif converter",
    "gif converter",
    "online image format converter",
  ],

  openGraph: {
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind Image Converter",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    images: ["/og-main.png"],
  },

  alternates: {
    canonical: "/tools/image-converter",
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}