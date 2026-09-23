import { SITE_URL } from "@/lib/site";

const title = "Free File Transfer up to 256 MB, No Login";
const description =
  "Send files up to 256 MB with no login. FileDrops creates private links that expire in 1–7 days, with previews, ZIP downloads and download limits.";

export const metadata = {
  title,
  description,
  alternates: {
    canonical: "/tools/filedrops",
  },
  keywords: [
    "share files with expiring link",
    "free file transfer no login",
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
