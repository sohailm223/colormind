import "./style/headingFont.css";
import "./style/satoshi.css";
import "./globals.css";
import Script from "next/script";
import Header from "./components/header/Header";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.colormind.space";

export const metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "ColorMind.space – AI Creative Tools for Designers & Developers",
    template: "%s | ColorMind.space",
  },

  description:
    "ColorMind.space is an AI-powered creative tools platform for designers and developers. Optimize images, generate colors, compress files, convert formats, create assets, and boost your workflow — all in one place.",

  keywords: [
    "ai tools for designers",
    "ai tools for developers",
    "creative tools online",
    "image optimization tools",
    "image compressor online",
    "web design tools",
    "developer productivity tools",
    "free online tools",
    "image converter",
    "color palette generator",
    "web performance tools",
    "design workflow tools",
  ],

  alternates: { canonical: "/" },

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },

  openGraph: {
    title: "ColorMind.space – AI Creative Tools for Designers & Developers",
    description:
      "AI-powered creative tools platform for designers and developers. Optimize images, generate colors, compress files, convert formats, and supercharge your creative workflow.",
    url: siteUrl,
    siteName: "ColorMind.space",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind.space - AI Creative Tools Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>

        {/* Google Tag Manager */}
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-T7PQ7KCS');
            `,
          }}
        />

        {/* SEO Schema */}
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
      </head>

      <body className="font-default antialiased bg-default text-white">

        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-T7PQ7KCS"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <SpeedInsights />
        <div className="fixed top-0 left-0 w-screen h-screen bg-[url('/body-bg.png')] bg-repeat bg-[position:0_0] opacity-100 pointer-events-none z-[9]"></div>
        <Header />
        <Analytics />
        {children}
      </body>
    </html>
  );
}
