import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = `FileDrops Beta - Secure File Sharing With Expiring Links | ${SITE_NAME}`;
const description =
  "Use FileDrops Beta to upload files, create secure expiring share links, preview supported files, and download shared drops from ColorMind.space.";

export const metadata = {
  title,
  description,
  alternates: {
    canonical: "/tools/filedrops",
  },
  keywords: [
    "secure file sharing",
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
