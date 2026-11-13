import { SITE_URL } from "@/lib/site";

export const metadata = {
  title:
    {
    absolute: "Strong Random Password Generator – Free & Secure | PixHolm",
  },

  description:
    "Generate cryptographically secure, random passwords up to 32 characters locally in your browser. Customize symbols, numbers, and length—no data sent.",

  alternates: {
    canonical: `${SITE_URL}/tools/password-generator`,
  },

  keywords: [
    "free password generator",
    "secure random password generator",
    "password generator with custom rules",
    "strong password generator online free",
    "password generator for API users",
    "password generator for developers",
    "password generator for WordPress admins",
    "password generator for SaaS teams",
    "secure password generator",
    "strong password generator",
    "random password generator",
    "password creator online",
    "strong password creator",
    "random password online",
    "password strength tool",
    "online password generator",
    "private password generator",
    "password generator with local save",
    "save generated passwords",
    "browser password vault",
  ],

  openGraph: {
    title:
      "Strong Random Password Generator – Free & Secure | PixHolm",

    description:
      "Generate cryptographically secure, random passwords up to 32 characters locally in your browser. Customize symbols, numbers, and length—no data sent.",

    url: "/tools/password-generator",

    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Strong Random Password Generator | PixHolm",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Strong Random Password Generator – Free & Secure | PixHolm",

    description:
      "Generate cryptographically secure, random passwords up to 32 characters locally in your browser. Customize symbols, numbers, and length—no data sent.",

    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
