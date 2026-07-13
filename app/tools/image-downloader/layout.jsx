export const metadata = {
  title:
    "Free Image Downloader Online – Download Images from Any URL | ColorMind.space",

  description:
    "Download images online for free from any public webpage URL. Find, preview, select, and save original-quality JPG, PNG, JPEG, and WebP images individually or as a ZIP file instantly.",

  alternates: {
    canonical: "/tools/image-downloader",
  },

  keywords: [
    "free image downloader",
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
      "Free Image Downloader Online – Download Images from Any URL | ColorMind.space",

    description:
      "Paste a public webpage URL and instantly preview, select, and download original-quality images individually or as a ZIP file.",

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
      "Free Image Downloader Online – Download Images from Website URL | ColorMind.space",

    description:
      "Extract and download original-quality images from any public webpage URL. Save single images or bulk download as ZIP instantly.",

    images: ["/og-main.png"],
  },
};

export default function ImageDownloaderLayout({ children }) {
  return children;
}