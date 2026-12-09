import { notFound } from "next/navigation";

import ImageConverter from "@/components/ImageConverter";
import ConversionGuide from "@/components/tools/ConversionGuide";
import {
  conversionSlugs,
  PRIORITY_CONVERSION_CONTENT,
  pairFaqs,
  parseConversionSlug,
} from "@/lib/imageConversions";
import { SITE_NAME, SITE_URL, serializeJsonLd } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("image-converter", "PixHolm Image Converter");

/* Prerender every supported input/output pair; anything else is a 404 rather
   than a redirect, so invalid URLs cannot duplicate the default page. */
export function generateStaticParams() {
  return conversionSlugs();
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { conversion: slug } = await params;
  const conversion = parseConversionSlug(slug);
  if (!conversion) return { title: "Image converter", robots: { index: false, follow: true } };

  const { inputLabel, outputLabel } = conversion;
  const pageTitle = `Convert ${inputLabel} to ${outputLabel} Online — Free`;
  const description = `Convert ${inputLabel} to ${outputLabel} free and without an account. Batch conversion, quality control, transparency handled, up to 24 MB per file.`;
  const canonical = `${SITE_URL}/tools/image-converter/${conversion.conversion}`;
  const priorityContent = PRIORITY_CONVERSION_CONTENT[conversion.conversion];
  const seoTitle = priorityContent?.title || `${inputLabel} to ${outputLabel} Image Converter | PixHolm`;
  const seoDescription = priorityContent?.description || description;

  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    keywords: [
      `${inputLabel.toLowerCase()} to ${outputLabel.toLowerCase()}`,
      `${inputLabel.toLowerCase()} to ${outputLabel.toLowerCase()} converter`,
      `convert ${inputLabel.toLowerCase()} to ${outputLabel.toLowerCase()}`,
      `free ${outputLabel.toLowerCase()} converter`,
      "online image converter",
      "image format converter",
    ],
    alternates: { canonical },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: canonical,
      images: [
        {
          ...ogImage,
          alt: `${inputLabel} to ${outputLabel} converter`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: [ogImage.url],
    },
  };
}

export default async function ImageConverterPage({ params }) {
  const { conversion: slug } = await params;
  const conversion = parseConversionSlug(slug);
  if (!conversion) notFound();

  const { inputFormat, outputFormat, inputLabel, outputLabel } = conversion;
  const url = `${SITE_URL}/tools/image-converter/${conversion.conversion}`;

  const toolSchema = {
    "@type": "SoftwareApplication",
    "@id": `${url}#software-application`,
    name: `${inputLabel} to ${outputLabel} Image Converter`,
    description: `Convert ${inputLabel} images to ${outputLabel} online with batch processing and quality controls.`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires a modern browser with JavaScript enabled",
    isAccessibleForFree: true,
    url,
    image: `${SITE_URL}${ogImage.url}`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url,
    },
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    featureList: [
      `Convert ${inputLabel} files to ${outputLabel}`,
      "Batch conversion and ZIP download",
      "Quality control per conversion",
      "PNG, JPG, WebP, AVIF and GIF output; HEIC and HEIF input",
      "Original resolution preserved",
      "No signup required",
    ],
  };

  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
      { "@type": "ListItem", position: 3, name: "Image Converter", item: `${SITE_URL}/tools/image-converter` },
      { "@type": "ListItem", position: 4, name: `${inputLabel} to ${outputLabel}`, item: url },
    ],
  };

  const faqSchema = {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: pairFaqs(inputFormat, outputFormat).map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const converterSchema = {
    "@context": "https://schema.org",
    "@graph": [toolSchema, breadcrumbSchema, faqSchema],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(converterSchema) }}
      />

      <ImageConverter conversion={conversion.conversion} lockConversion showPageHeading>
        <ConversionGuide
          inputFormat={inputFormat}
          outputFormat={outputFormat}
          conversion={conversion.conversion}
        />
      </ImageConverter>
    </>
  );
}
