export const metadata = {
  title: "Free Password Generator – Create Strong & Secure Passwords Online | ColorMind.space",
  description:
    "Generate strong, secure passwords online for free. Create random passwords with custom length, symbols, numbers, uppercase and lowercase letters. No sign-up required.",

  alternates: {
    canonical: "https://www.colormind.space/tools/password-generator",
  },

  keywords: [
    "free password generator",
    "strong password generator",
    "secure password generator",
    "random password generator",
    "password creator online",
    "password generator with symbols",
    "password generator for email",
    "password generator for banking",
    "password strength tool",
    "generate safe passwords online",
    "ai password generator",
    "best password generator free",
  ],

  openGraph: {
    title: "Free Password Generator – Create Strong & Secure Passwords Online",
    description:
      "Create powerful passwords instantly with our free password generator. Customize length, characters, symbols and generate secure passwords for all your accounts.",
    url: "https://www.colormind.space/tools/password-generator",
    siteName: "ColorMind.space",
    images: [
      {
        url: "/password-generator-og.png",
        width: 1200,
        height: 630,
        alt: "Free Password Generator Tool",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
