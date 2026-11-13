import { SITE_URL } from "@/lib/site";

export const metadata = {
  title:
    {
    absolute: "Bulk Image Downloader – Extract Images from URL | PixHolm",
  },

  description:
    "Paste any public webpage URL to preview, filter, and download all images in original quality as a ZIP file. Free online image extractor with no login.",

  alternates: {
    canonical: `${SITE_URL}/tools/image-downloader`,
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
      "Bulk Image Downloader – Extract Images from URL | PixHolm",

    description:
      "Paste any public webpage URL to preview, filter, and download all images in original quality as a ZIP file. Free online image extractor with no login.",

    url: "/tools/image-downloader",

    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Bulk Image Downloader | PixHolm",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Bulk Image Downloader – Extract Images from URL | PixHolm",

    description:
      "Paste any public webpage URL to preview, filter, and download all images in original quality as a ZIP file. Free online image extractor with no login.",

    images: ["/og-main.png"],
  },
};

export default function ImageDownloaderLayout({ children }) {
  return children;
}
