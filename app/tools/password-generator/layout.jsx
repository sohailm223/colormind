export const metadata = {
  title:
    "Free Password Generator Online – Create Strong & Secure Passwords | ColorMind.space",

  description:
    "Generate strong and secure passwords online for free. Customize password length, symbols, numbers, uppercase, and lowercase letters instantly. Fast, private, and browser-based password generator.",

  alternates: {
    canonical: "/tools/password-generator",
  },

  keywords: [
    "free password generator",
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
      "Free Password Generator Online – Strong & Secure Password Creator | ColorMind.space",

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
      "Free Password Generator Online – Strong & Secure Password Tool | ColorMind.space",

    description:
      "Generate strong passwords instantly with customizable options for symbols, numbers, uppercase, and length. 100% browser-based and secure.",

    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}