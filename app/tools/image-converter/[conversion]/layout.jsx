export const metadata = {
  title: {
    default: "Convert Image Online Free | ColorMind.space",
    template: "%s | ColorMind.space",
  },

  description:
    "Convert image online for free. Convert PNG to WebP online, convert JPG to PNG free, export AVIF, GIF, JPG, PNG, and WebP files in a browser-based workflow.",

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
