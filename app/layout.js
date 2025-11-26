import localFont from "next/font/local";
import "./globals.css";
import Script from "next/script";
import Header from "./components/header/Header";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";



const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  title: "ColorMind.space",
  description:
    "Optimize and compress images with AI. Reduce PNG, JPG, JPEG, and WebP file sizes without losing quality. Choose output formats, convert images, and download individually or in bulk.",
  keywords: [
    "ai image optimizer",
    "image compressor online",
    "compress png without losing quality",
    "jpg compressor online",
    "webp compressor online",
    "reduce image size online",
    "best image optimizer for web",
    "free image compression tool",
    "convert image to webp online",
    "bulk image optimizer",
    "image optimization for website",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    other: [
      {
        rel: "manifest",
        url: "/site.webmanifest",
      },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-01CKS3EY91"
          strategy="afterInteractive"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-01CKS3EY91');
            `,
          }}
        />
      </head>
      <SpeedInsights />
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        <Analytics />
        {children}
      </body>
    </html>
  );
}
