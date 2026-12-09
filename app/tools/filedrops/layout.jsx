import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

// ─────────────────────────────────────────────────────────────────────────────
// FileDrops page metadata
//
// What changed from the previous version, and why:
//   1. Use the supplied FileDrops social banner with its actual dimensions.
//   2. The image URL is built from SITE_URL. A root-relative path is correct in
//      Next's metadata API (metadataBase resolves it) but it silently breaks if
//      SITE_URL and the deployment host ever diverge. Absolute is free insurance.
//   3. openGraph has type + siteName. Without og:type most scrapers fall back to
//      "website" and lose the entity association.
//   4. og:image:type added. Some scrapers need it to trust the dimensions.
//   5. twitter image points at the same absolute URL instead of a bare path.
//   6. keywords trimmed from 21 to 11, all genuinely distinct. Google ignores
//      the tag; Bing reads it lightly. 21 near-duplicates of "file sharing" is
//      noise, not coverage.
// ─────────────────────────────────────────────────────────────────────────────

const title = "Send Large Files Free Online (Up to 5GB, No Login) | PixHolm";

const description =
  "Share files up to 5 GB free with links that expire in 1, 5 or 7 days, a QR code, or a six-digit receive key. No account needed on either side.";

const canonical = `${SITE_URL}/tools/filedrops`;

const fileDropsOgImage = getToolOgImage(
  "filedrops",
  "PixHolm FileDrops: send large files without an account.",
);

const ogImage = {
  ...fileDropsOgImage,
  url: `${SITE_URL}${fileDropsOgImage.url}`,
  type: "image/webp",
};

export const metadata = {
  // `absolute` stops the root layout's template appending "| PixHolm" a second
  // time. Keep it — it is why this title is clean while four colour pages
  // render "… | PixHolm | PixHolm".
  title: {
    absolute: title,
  },
  description,
  alternates: {
    canonical,
  },
  keywords: [
    "send large files free",
    "file transfer no login",
    "temporary file sharing",
    "expiring file link",
    "share files with QR code",
    "5gb file transfer",
    "private file transfer",
    "file drop for clients",
    "send files without an account",
    "secure file sharing",
    "temporary file upload",
  ],
  openGraph: {
    type: "website",
    siteName: "PixHolm",
    title,
    description,
    url: canonical,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage.url],
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export default function Layout({ children }) {
  return children;
}
