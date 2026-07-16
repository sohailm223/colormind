export const metadata = {
  title:
    "Download Images from Webpage - Bulk Image Downloader | ColorMind.space",

  description:
    "Download images from webpage URLs. Use a bulk image downloader from URL to find, preview, select, and save public JPG, PNG, JPEG, and WebP images.",

  alternates: {
    canonical: "/tools/image-downloader",
  },

  keywords: [
    "free image downloader",
    "download images from webpage",
    "bulk image downloader from URL",
    "image downloader for content teams",
    "download images for website audits",
    "image downloader for SEO research",
    "image downloader online",
    "download images from url",
    "website image downloader",
    "bulk image downloader",
    "download all images from webpage",
    "photo downloader online",
    "extract images from website",
    "jpg image downloader",
    "png image downloader",
  ],

  openGraph: {
    title:
      "Download Images from Webpage - Bulk Image Downloader | ColorMind.space",

    description:
      "Paste a public webpage URL and preview, select, and download original-quality images individually or as a ZIP file.",

    url: "/tools/image-downloader",

    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Free Image Downloader Tool by ColorMind.space",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Download Images from Webpage URL | ColorMind.space",

    description:
      "Extract and download original-quality images from any public webpage URL. Save single images or bulk download as ZIP instantly.",

    images: ["/og-main.png"],
  },
};

export default function ImageDownloaderLayout({ children }) {
  return children;
}
