export const metadata = {
  title:
    "Secure Random Password Generator With Custom Rules | ColorMind.space",

  description:
    "Use a secure random password generator with custom rules. Create strong passwords online free, copy instantly, and save passwords locally with project names and optional usernames.",

  alternates: {
    canonical: "/tools/password-generator",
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
      "Secure Random Password Generator With Custom Rules | ColorMind.space",

    description:
      "Create secure passwords instantly with custom length, symbols, numbers, character options, instant copy, and browser-local saved password entries.",

    url: "/tools/password-generator",

    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "Free Password Generator Tool by ColorMind.space",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Secure Random Password Generator | ColorMind.space",

    description:
      "Generate strong passwords instantly with custom rules, instant copy, and browser-local saving by project name and username.",

    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
