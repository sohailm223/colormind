export const metadata = {
  title: "Free Password Generator",
  description:
    "Generate strong and secure passwords online for free. Customize length, symbols, numbers, and uppercase letters in one click.",
  alternates: {
    canonical: "/tools/password-generator",
  },
  keywords: [
    "free password generator",
    "secure password generator",
    "strong password creator",
    "random password online",
    "password strength tool",
  ],
  openGraph: {
    title: "Free Password Generator | ColorMind.space",
    description:
      "Generate secure passwords instantly with custom length and character options. Private and browser-based.",
    url: "/tools/password-generator",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind Password Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Password Generator | ColorMind.space",
    description:
      "Create secure passwords instantly with custom options and local generation.",
    images: ["/og-main.png"],
  },
};

export default function Layout({ children }) {
  return <>{children}</>;
}
