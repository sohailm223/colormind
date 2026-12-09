import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("image-converter", "PixHolm Image Converter");

export const metadata = {
  title: {
    default: "Convert Image Online Free",
  },

  description:
    "Convert images online for free. Convert HEIC and HEIF inputs to JPG, PNG, WebP, AVIF, or GIF, with batch processing and quality controls.",

  keywords: [
    "free image converter",
    "convert image online",
    "convert PNG to WebP online",
    "convert JPG to PNG free",
    "convert image to AVIF online",
    "image converter for Next.js",
    "image converter for WordPress",
    "image converter for ecommerce",
    "image converter online",
    "png to jpg converter",
    "jpg to png converter",
    "webp converter",
    "avif converter",
    "gif converter",
    "HEIC to JPG converter",
    "HEIF to PNG converter",
    "online image format converter",
  ],

  openGraph: {
    images: [
      {
        ...ogImage,
        alt: "PixHolm Image Converter",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    images: [ogImage.url],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
