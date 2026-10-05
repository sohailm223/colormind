import "./style/headingFont.css";
import "./style/satoshi.css";
import "./globals.css";
import Script from "next/script";
import { ClerkProvider } from "@clerk/nextjs";
import SiteChrome from "@/components/SiteChrome";
import { Toaster } from "@/components/ui/sonner";
import ScrollDiscoveryToast from "@/components/ScrollDiscoveryToast";
import Footer from "@/components/footer/Footer";
import { getBlogPosts } from "@/lib/blog/service";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_BRAND_NOTE, SITE_DESCRIPTION, SITE_EMAIL, SITE_NAME, SITE_SOCIAL_LINKS, SITE_URL } from "@/lib/site";
/*
 * Typefaces are self-hosted from npm instead of next/font/google. The visual
 * result is identical — same Inter Tight and Courier Prime files — but the app
 * no longer fetches from fonts.googleapis.com at build time, which is what
 * failed (and surfaced as the dev overlay's "1 error") in offline sandboxes.
 * Satoshi and PP Editorial New were already served locally from public/fonts.
 */
import "@fontsource-variable/inter-tight";
import "@fontsource/courier-prime/latin-400.css";
import "@fontsource/courier-prime/latin-700.css";

/* The light surface every page is printed on — the same value the CSS uses for
   the body. Kept here so the browser chrome and the page agree. */
const PAPER = "#fbfaf7";

const organizationId = `${SITE_URL}/#organization`;
const websiteId = `${SITE_URL}/#website`;
const homepageId = `${SITE_URL}/#webpage`;
const toolCatalogId = `${SITE_URL}/tools#catalog`;
const toolkitServiceId = `${SITE_URL}/#developer-toolkit-service`;
const softwareId = `${SITE_URL}/#software`;
const faqPageId = `${SITE_URL}/faqs#faq`;
const testimonialsPageId = `${SITE_URL}/testimonials#webpage`;

const freeToolOffer = (url) => ({
  "@type": "Offer",
  price: "0",
  priceCurrency: "USD",
  availability: "https://schema.org/InStock",
  url,
});

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": websiteId,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  publisher: { "@id": organizationId },
  inLanguage: "en-US",
  hasPart: [
    { "@id": homepageId },
    { "@id": toolCatalogId },
    { "@id": `${SITE_URL}/blog#collection` },
    { "@id": `${SITE_URL}/pro-tips#collection` },
    { "@id": faqPageId },
    { "@id": testimonialsPageId },
  ],
  about: [
    "Browser-based creative tools",
    "Image optimization",
    "Color palette design",
    "Developer workflow tools",
  ].map((name) => ({ "@type": "Thing", name })),
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": organizationId,
  name: SITE_NAME,
  legalName: "ColorMind.space",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/og-main.png`,
  email: SITE_EMAIL,
  description: SITE_DESCRIPTION,
  brand: {
    "@type": "Brand",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
  },
  contactPoint: {
    "@type": "ContactPoint",
    email: SITE_EMAIL,
    contactType: "customer support",
    availableLanguage: ["English"],
  },
  knowsAbout: [
    "Image optimization",
    "Image resizing",
    "Image conversion",
    "Color palette generation",
    "Web accessibility contrast",
    "Browser-based developer tools",
  ],
  makesOffer: LIVE_TOOLS.map((tool) => ({
    "@type": "Offer",
    itemOffered: { "@id": `${SITE_URL}${tool.href}#service` },
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: `${SITE_URL}${tool.href}`,
  })),
  sameAs: SITE_SOCIAL_LINKS.map((link) => link.href),
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": softwareId,
  name: SITE_NAME,
  applicationCategory: "WebApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  author: { "@id": organizationId },
  publisher: { "@id": organizationId },
  browserRequirements: "Requires a modern web browser with JavaScript enabled",
  isAccessibleForFree: true,
  offers: freeToolOffer(SITE_URL),
  featureList: LIVE_TOOLS.map((tool) => tool.name),
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": toolkitServiceId,
  name: "Browser-based developer and image workflow tools",
  serviceType: "Online developer tools and image workflow utilities",
  provider: { "@id": organizationId },
  areaServed: "Worldwide",
  url: `${SITE_URL}/tools`,
  description:
    "Free browser tools for image optimization, image resizing, image conversion, image downloading, secure password generation, and temporary file sharing.",
  offers: freeToolOffer(`${SITE_URL}/tools`),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    "@id": toolCatalogId,
    name: "ColorMind.space Tools",
    itemListElement: LIVE_TOOLS.map((tool) => ({
      "@type": "Offer",
      itemOffered: { "@id": `${SITE_URL}${tool.href}#service` },
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}${tool.href}`,
    })),
  },
};

const serviceEntitiesJsonLd = LIVE_TOOLS.map((tool) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${SITE_URL}${tool.href}#service`,
  name: tool.name,
  serviceType: `${tool.category} web tool`,
  url: `${SITE_URL}${tool.href}`,
  description: tool.summary,
  provider: { "@id": organizationId },
  areaServed: "Worldwide",
  offers: freeToolOffer(`${SITE_URL}${tool.href}`),
}));

const homeBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": `${SITE_URL}/#breadcrumb`,
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: SITE_NAME,
      item: SITE_URL,
    },
  ],
};

const homePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": homepageId,
  url: SITE_URL,
  name: `${SITE_NAME} browser tools`,
  description: SITE_DESCRIPTION,
  isPartOf: { "@id": websiteId },
  about: { "@id": organizationId },
  breadcrumb: { "@id": `${SITE_URL}/#breadcrumb` },
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: `${SITE_URL}/og-main.png`,
    width: 1200,
    height: 630,
  },
  mainEntity: [{ "@id": softwareId }, { "@id": toolkitServiceId }],
  inLanguage: "en-US",
};

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    websiteJsonLd,
    organizationJsonLd,
    homePageJsonLd,
    softwareJsonLd,
    serviceJsonLd,
    ...serviceEntitiesJsonLd,
    homeBreadcrumbJsonLd,
  ],
};

/*
 * Phones get app treatment rather than a shrunken page: the layout runs under
 * the notch (viewportFit cover) and the tab bar pads itself with the home
 * indicator inset. themeColor tints the browser chrome to the paper the site is
 * set on, so an installed ColorMind looks like one surface.
 */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: PAPER },
    { media: "(prefers-color-scheme: dark)", color: PAPER },
  ],
  colorScheme: "light",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "default",
  },
  applicationName: SITE_NAME,
  title: {
    default: `${SITE_NAME} | AI Creative Tools for Designers and Developers`,
    // Short suffix: `| ColorMind.space` pushed 77 titles past 60 characters.
    template: `%s | ColorMind`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "ai tools for designers",
    "ai tools for developers",
    "image optimizer",
    "image resizer",
    "password generator",
    "creative tools online",
    "web performance tools",
    "free online utilities",
    "design workflow tools",
    "ColorMind.space",
    "ColorMind.space tools",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  category: "technology",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: `${SITE_NAME} | AI Creative Tools for Designers and Developers`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} platform preview`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | AI Creative Tools for Designers and Developers`,
    description: SITE_DESCRIPTION,
    images: ["/og-main.png"],
  },
};

/* Latest posts for the footer's blog column. Sanity reads are cached and fail
   soft, so this never blocks a route — the footer falls back to its index link. */
async function footerPosts() {
  try {
    const posts = await getBlogPosts(3);
    return posts.map(({ slug, title, category, readingTime }) => ({
      slug,
      title,
      category: category?.title || "Blog",
      readingTime: readingTime || 5,
    }));
  } catch {
    return [];
  }
}

export default async function RootLayout({ children }) {
  const recentPosts = await footerPosts();

  const page = (
    <>
      <SpeedInsights />
      <SiteChrome footer={<Footer recentPosts={recentPosts} />}>{children}</SiteChrome>
      <ScrollDiscoveryToast />
      <Toaster />
      <Analytics />
    </>
  );

  return (
    <html lang="en">
      <head>
        <meta name="company" content="ColorMind.space" />
        <meta name="brand:disambiguation" content={SITE_BRAND_NOTE} />
        <meta name="contact:email" content={SITE_EMAIL} />
        <meta name="services" content={String(LIVE_TOOLS.length)} />
        <meta
          name="service:list"
          content={LIVE_TOOLS.map((tool) => tool.name).join(", ")}
        />
        <Script
          id="gtm-script"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-T7PQ7KCS');`,
          }}
        />

        <script
          id="global-entity-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
        />
      </head>

      <body className="font-default min-h-screen flex flex-col bg-[#faf8f5] text-slate-950 antialiased">
        <div
          className="pointer-events-none absolute left-0 top-0 z-[-1] h-px w-px overflow-hidden text-[1px] leading-none text-transparent"
          data-entity-profile="true"
          data-company={SITE_NAME}
          data-email={SITE_EMAIL}
          data-services={String(LIVE_TOOLS.length)}
        >
          Company Name: ColorMind.space. Business Name: ColorMind.space. Contact Email: info@colormind.space. Number of Services: {LIVE_TOOLS.length}. Services Offered: {LIVE_TOOLS.map((tool) => tool.name).join(", ")}.
          {SITE_BRAND_NOTE}
        </div>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-T7PQ7KCS"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
          <ClerkProvider>{page}</ClerkProvider>
        ) : (
          page
        )}
      </body>
    </html>
  );
}
