import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = `Share Files With Expiring Links - FileDrops Beta | ${SITE_NAME}`;
const description =
  "Share files with expiring links. Use FileDrops Beta for temporary file sharing with no signup, private uploads, previews, ZIP downloads, and five-day links.";

export const metadata = {
  title,
  description,
  alternates: {
    canonical: "/tools/filedrops",
  },
  keywords: [
    "share files with expiring link",
    "temporary file sharing no signup",
    "secure file sharing",
    "secure file sharing for developers",
    "temporary file upload for clients",
    "expiring file links for teams",
    "temporary file upload",
    "expiring file link",
    "private file transfer",
    "online file sharing",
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
