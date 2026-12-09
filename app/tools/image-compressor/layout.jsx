import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const title = "Image Compressor in KB – Compress Images to 100KB, 200KB Online | PixHolm";
const description = "Compress JPG, PNG, and WebP images toward 100KB, 200KB, 500KB, or a custom target. Compare actual output size and download the best achievable result.";
const ogImage = getToolOgImage("image-compressor", "PixHolm Image Compressor");

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE_URL}/tools/image-compressor` },
  openGraph: { title, description, url: `${SITE_URL}/tools/image-compressor`, type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

export default function Layout({ children }) { return children; }
