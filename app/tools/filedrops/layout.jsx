import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = `Free 5GB File Transfer With Expiring Links - No Login | ${SITE_NAME}`;
const description =
  "Send files up to 5GB for free with no login needed. FileDrops creates private expiring download links, previews, ZIP downloads, owner cleanup, and 5-day temporary file sharing.";

export const metadata = {
  title,
  description,
  alternates: {
    canonical: "/tools/filedrops",
  },
  keywords: [
    "share files with expiring link",
    "free 5gb file transfer",
    "send large files free no login",
    "file transfer no login",
    "5gb file sharing free",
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
        alt: "ColorMind.space FileDrops Beta secure file sharing tool",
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
