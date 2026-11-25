import { SITE_URL } from "@/lib/site";

const title = "Send Large Files Free Online (Up to 5GB, No Login) | PixHolm";
const description =
  "Share large files up to 5GB free with expiring links, QR codes, or a 6-digit receive key. Fast, private temporary file transfer with no account needed.";

export const metadata = {
  title: {
    absolute: title,
  },
  description,
  // alternates: {
  //   canonical: `${SITE_URL}/tools/filedrops`,
  // },
  keywords: [
    "share files with expiring link",
    "free 5gb file transfer",
    "send large files free no login",
    "file transfer no login",
    "send large files without an account",
    "free temporary file sharing",
    "temporary file sharing no signup",
    "temporary file sharing no login",
    "secure file sharing",
    "secure file sharing for developers",
    "temporary file upload for clients",
    "expiring file links for teams",
    "5 day expiring file link",
    "temporary file upload",
    "expiring file link",
    "private file transfer",
    "online file sharing",
    "send files without account",
    "share large files online",
    "free file drop link",
    "file drop tool",
  ],
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/tools/filedrops`,
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "PixHolm FileDrops secure file sharing tool",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return children;
}
