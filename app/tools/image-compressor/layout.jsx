import { SITE_URL } from "@/lib/site";

const title = "Image Compressor in KB – Compress Images to 100KB, 200KB Online | PixHolm";
const description = "Compress JPG, PNG, and WebP images toward 100KB, 200KB, 500KB, or a custom target. Compare actual output size and download the best achievable result.";

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE_URL}/tools/image-compressor` },
  openGraph: { title, description, url: `${SITE_URL}/tools/image-compressor`, type: "website", images: [{ url: "/optimizer-og.png", width: 1200, height: 630, alt: "PixHolm image compressor in KB" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/optimizer-og.png"] },
};

export default function Layout({ children }) { return children; }
