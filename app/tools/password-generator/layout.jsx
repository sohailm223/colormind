export const metadata = {
  title:
    "Secure Random Password Generator With Custom Rules | ColorMind.space",

  description:
    "Use a secure random password generator with custom rules. Create strong passwords online free for developers, API users, admin accounts, and private workflows.",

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
  ],

  openGraph: {
    title:
      "Secure Random Password Generator With Custom Rules | ColorMind.space",

    description:
      "Create secure passwords instantly with custom length, symbols, numbers, and character options. Private and browser-based password generation.",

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
      "Generate strong passwords instantly with customizable options for symbols, numbers, uppercase, and length. 100% browser-based and secure.",

    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
