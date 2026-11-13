import { SITE_URL } from "@/lib/site";
import SavedPasswordsClient from "./SavedPasswordsClient";

export const metadata = {
  title: {
    absolute: "PixHolm Vault - Store and Manage Passwords Securely | PixHolm",
  },
  description:
    "Use PixHolm Vault to save encrypted website passwords to your account, copy usernames, reveal passwords securely, edit records, and manage favourites.",
  alternates: {
    canonical: `${SITE_URL}/tools/password-generator/saved`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SavedPasswordsPage() {
  return <SavedPasswordsClient />;
}
