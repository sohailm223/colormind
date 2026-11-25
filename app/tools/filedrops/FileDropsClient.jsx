
import { SITE_URL } from "@/lib/site";
import FileDropsClient from "./FileDropsClient";

export const metadata = {
  title: "FileDrops – Free Secure File Sharing | PixHolm",
  description:
    "Share files up to 5GB with a simple link. No signup required. Create temporary file-sharing links with PixHolm FileDrops.",
  alternates: {
    canonical: `${SITE_URL}/tools/filedrops`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function FileDropsPage() {
  return <FileDropsClient />;
}
