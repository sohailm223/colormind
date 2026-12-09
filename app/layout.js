import "./globals.css";
import Script from "next/script";
import { ClerkProvider } from "@clerk/nextjs";
import SiteChrome from "@/components/SiteChrome";
import { Toaster } from "@/components/ui/sonner";
import ScrollDiscoveryToast from "@/components/ScrollDiscoveryToast";
import Footer from "@/components/footer/Footer";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { LIVE_TOOLS } from "@/data/tools";
import { SITE_DESCRIPTION, SITE_EMAIL, SITE_NAME, SITE_SOCIAL_LINKS, SITE_URL, serializeJsonLd } from "@/lib/site";
/* One self-hosted family across editorial headings, controls, body copy and code. */
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";

/* The light surface every page is printed on — the same value the CSS uses for
   the body. Kept here so the browser chrome and the page agree. */
const PAPER = "#fbfaf7";

const organizationId = `${SITE_URL}/#organization`;
const organizationLogoId = `${SITE_URL}/#logo`;
const websiteId = `${SITE_URL}/#website`;
const homepageId = `${SITE_URL}/#webpage`;
const toolCatalogId = `${SITE_URL}/tools#catalog`;
const toolkitServiceId = `${SITE_URL}/#developer-toolkit-service`;
const softwareId = `${SITE_URL}/#software`;
const faqPageId = `${SITE_URL}/faqs#faq`;
const testimonialsPageId = `${SITE_URL}/testimonials#webpage`;

const LIVE_TOOL_ENTITIES = LIVE_TOOLS.filter(
  (tool, index, list) =>
    tool.status === "live" &&
    Boolean(tool.href) &&
    list.findIndex((other) => other.href === tool.href) === index,
);

const TOOL_SERVICE_TYPES = {
  "image-compressor": "Online image compression",
  "image-optimizer": "Online image optimization",
  "image-resizer": "Online image resizing and cropping",
  "image-downloader": "Online webpage image extraction",
  "image-converter": "Online image format conversion",
  "password-generator": "Online password generation",
  filedrops: "Temporary online file sharing",
  "code-diff-checker": "Online code comparison",
  colorlens: "Online color identification",
  "palette-studio": "Online color palette design",
  "color-palette": "Curated color palette directory",
  "gradient-generator": "Online CSS gradient generation",
};

const CATEGORY_SERVICE_TYPES = {
  Image: "Online image processing tool",
  Security: "Online security and file utility",
  Developer: "Online developer utility",
  Color: "Online color design tool",
  Design: "Online CSS and design tool",
};

const freeToolOffer = (url) => ({
  "@type": "Offer",
  price: 0,
  priceCurrency: "USD",
  availability: "https://schema.org/InStock",
  url,
});

const organizationLogoJsonLd = {
  "@type": "ImageObject",
  "@id": organizationLogoId,
  url: `${SITE_URL}/icon.png`,
  contentUrl: `${SITE_URL}/icon.png`,
  width: 512,
  height: 512,
  caption: SITE_NAME,
};

const websiteJsonLd = {
  "@type": "WebSite",
  "@id": websiteId,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  publisher: { "@id": organizationId },
  inLanguage: "en-US",
  hasPart: [
    { "@type": "WebPage", "@id": homepageId, url: SITE_URL },
    { "@type": "CollectionPage", "@id": `${SITE_URL}/tools#collection`, url: `${SITE_URL}/tools` },
    { "@type": "CollectionPage", "@id": `${SITE_URL}/blog#collection`, url: `${SITE_URL}/blog` },
    { "@type": "CollectionPage", "@id": `${SITE_URL}/pro-tips#collection`, url: `${SITE_URL}/pro-tips` },
    { "@type": "FAQPage", "@id": faqPageId, url: `${SITE_URL}/faqs` },
    { "@type": "CollectionPage", "@id": testimonialsPageId, url: `${SITE_URL}/testimonials` },
  ],
  about: [
    "Browser-based creative tools",
    "Image optimization",
    "Color palette design",
    "Developer workflow tools",
  ].map((name) => ({ "@type": "Thing", name })),
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

const organizationJsonLd = {
  "@type": "Organization",
  "@id": organizationId,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@id": organizationLogoId },
  image: {
    "@type": "ImageObject",
    url: `${SITE_URL}/og-main.png`,
    width: 512,
    height: 512,
  },
  email: SITE_EMAIL,
  description: SITE_DESCRIPTION,
  brand: {
    "@type": "Brand",
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@id": organizationLogoId },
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
  hasOfferCatalog: { "@id": toolCatalogId },
  makesOffer: {
    "@type": "Offer",
    itemOffered: { "@id": toolkitServiceId },
    price: 0,
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: `${SITE_URL}/tools`,
  },
  sameAs: SITE_SOCIAL_LINKS.map((link) => link.href),
};

const softwareJsonLd = {
  "@type": "SoftwareApplication",
  "@id": softwareId,
  name: SITE_NAME,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  image: `${SITE_URL}/og-main.png`,
  description: SITE_DESCRIPTION,
  author: { "@id": organizationId },
  publisher: { "@id": organizationId },
  browserRequirements: "Requires a modern web browser with JavaScript enabled",
  isAccessibleForFree: true,
  offers: freeToolOffer(SITE_URL),
  featureList: LIVE_TOOL_ENTITIES.map((tool) => tool.name),
};

const serviceJsonLd = {
  "@type": "Service",
  "@id": toolkitServiceId,
  name: "Browser-based developer and image workflow tools",
  serviceType: "Online developer tools and image workflow utilities",
  provider: { "@id": organizationId },
  areaServed: "Worldwide",
  url: `${SITE_URL}/tools`,
  description:
    "Free browser tools for image optimization, resizing, HEIC/HEIF and common image conversion, public image downloading, colour palettes, CSS gradients, code comparison, password generation, and temporary file sharing.",
  offers: freeToolOffer(`${SITE_URL}/tools`),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    "@id": toolCatalogId,
    name: "PixHolm Tools",
    itemListElement: LIVE_TOOL_ENTITIES.map((tool) => ({
      "@type": "Offer",
      itemOffered: { "@id": `${SITE_URL}${tool.href}#service` },
      price: 0,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}${tool.href}`,
    })),
  },
};

const serviceEntitiesJsonLd = LIVE_TOOL_ENTITIES.map((tool) => ({
  "@type": "Service",
  "@id": `${SITE_URL}${tool.href}#service`,
  name: tool.name,
  serviceType:
    TOOL_SERVICE_TYPES[tool.slug] ||
    CATEGORY_SERVICE_TYPES[tool.category] ||
    "Online web utility",
  url: `${SITE_URL}${tool.href}`,
  description: tool.summary,
  provider: { "@id": organizationId },
  areaServed: "Worldwide",
  offers: freeToolOffer(`${SITE_URL}${tool.href}`),
}));

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    websiteJsonLd,
    organizationJsonLd,
    organizationLogoJsonLd,
    softwareJsonLd,
    serviceJsonLd,
    ...serviceEntitiesJsonLd,
  ],
};

/*
 * Phones get app treatment rather than a shrunken page: the layout runs under
 * the notch (viewportFit cover) and the tab bar pads itself with the home
 * indicator inset. themeColor tints the browser chrome to the paper the site is
 * set on, so an installed PixHolm looks like one surface.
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
    default: "Free Online Image & Creative Web Tools – No Signup | PixHolm",
    // Short suffix: `| PixHolm.com` pushed 77 titles past 60 characters.
    template: `%s | PixHolm`,
  },
  description: SITE_DESCRIPTION,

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
    title: "Free Online Image & Creative Web Tools – No Signup | PixHolm",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} platform preview`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online Image & Creative Web Tools – No Signup | PixHolm",
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }) {
  const page = (
    <>
      <SpeedInsights />
      <SiteChrome footer={<Footer />}>
        {children}
      </SiteChrome>
      <ScrollDiscoveryToast />
      <Toaster />
      <Analytics />
    </>
  );

  return (
    <html lang="en">
      <head>
        <script
          id="google-consent-defaults"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'granted'
});
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  region: [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
    'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
    'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
    'GB', 'CH'
  ],
  wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
window.googlefc = window.googlefc || {};
window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];`,
          }}
        />
        <meta name="company" content="PixHolm" />
        <meta name="contact:email" content={SITE_EMAIL} />
        <meta name="p:domain_verify" content="f117caff5ef30d24180bc432f07e65fe" />
        {/* This publisher tag also deploys messages published in AdSense
            Privacy & messaging. Consent defaults above run first; the account
            still has to publish and configure the certified message. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3238655217139300"
          crossOrigin="anonymous"
        />
        <meta
          name="service:list"
          content={LIVE_TOOLS.map((tool) => tool.name).join(", ")}
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-V5RSYK4SD8"
          strategy="afterInteractive"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.gtag = gtag;
gtag('js', new Date());
gtag('config', 'G-V5RSYK4SD8');`,
          }}
        />
        <script
          id="global-entity-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLdGraph) }}
        />
        <Script
  id="microsoft-clarity"
  strategy="afterInteractive"
>
  {`
    (function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){
        (c[a].q=c[a].q||[]).push(arguments)
      };
      t=l.createElement(r);
      t.async=1;
      t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "zlrvaiwbw6");
  `}
</Script>
      </head>

      <body className="font-default min-h-screen flex flex-col bg-[#faf8f5] text-slate-950 antialiased">
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
          <ClerkProvider>{page}</ClerkProvider>
        ) : (
          page
        )}
      </body>
    </html>
  );
}
