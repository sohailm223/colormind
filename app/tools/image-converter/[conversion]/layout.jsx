import { SITE_URL } from "@/lib/site";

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
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm Image Converter",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    images: ["/og-main.png"],
  },

  alternates: {
    canonical: `${SITE_URL}/tools/image-converter`,
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
