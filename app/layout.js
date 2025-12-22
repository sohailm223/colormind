

import "./style/headingFont.css";
import "./style/satoshi.css";
import "./globals.css";
import Script from "next/script";
import Header from "./components/header/Header";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import PageTransition from "./components/PageTransition";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.colormind.space";



export const metadata = {
  metadataBase: new URL(siteUrl), // ✅ important

  title: {
    default: "ColorMind.space – AI Image Optimizer & Creative Tools",
    template: "%s | ColorMind.space",
  },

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

  alternates: {
    canonical: "/", // Homepage canonical ✅
  },

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },

  openGraph: {
    title: "ColorMind.space – AI Image Optimizer & Creative Tools",
    description:
      "AI-powered image optimizer and creative tools for designers and developers.",
    url: siteUrl,
    siteName: "ColorMind.space",
    images: [
      {
        url: "/og-main.png", 
        width: 1200,
        height: 630,
        alt: "ColorMind.space - AI Image Optimizer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
}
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
        <Script
  id="site-schema"
  type="application/ld+json"
  strategy="afterInteractive"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "ColorMind.space",
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/tools/image-optimizer?query={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    }),
  }}
/>
<meta name="robots" content="index, follow, max-image-preview:large" />

<meta
  name="google-site-verification"
  content="YOUR_VERIFICATION_CODE"
/>
      </head>
      
      <body
        className={`font-default antialiased  bg-default  text-white`}
      >
       
        <SpeedInsights />
        <div class="fixed top-0 left-0 w-screen h-screen bg-[url('/body-bg.png')] bg-repeat bg-[position:0_0] opacity-100 pointer-events-none z-[9]"></div>
        <Header />
        <Analytics />
         <PageTransition>
        {children}
        </PageTransition>
      </body>
    </html>
  );
}
