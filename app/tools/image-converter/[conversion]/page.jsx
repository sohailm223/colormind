import { notFound } from "next/navigation";

import ImageConverter from "@/components/ImageConverter";
import ConversionGuide from "@/components/tools/ConversionGuide";
import {
  conversionSlugs,
  pairFaqs,
  parseConversionSlug,
} from "@/lib/imageConversions";
import { SITE_URL } from "@/lib/site";

/* Prerender all 20 pairs; anything else is a 404 rather than a redirect, so
   invalid URLs stop turning into indexable duplicates of the default page. */
export function generateStaticParams() {
  return conversionSlugs();
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const conversion = parseConversionSlug(params.conversion);
  if (!conversion) return { title: "Image converter", robots: { index: false, follow: true } };

  const { inputLabel, outputLabel } = conversion;
  const pageTitle = `Convert ${inputLabel} to ${outputLabel} Online — Free`;
  const description = `Convert ${inputLabel} to ${outputLabel} in your browser, free and without an account. Batch conversion, quality control, transparency handled, up to 24 MB per file.`;
  const canonical = `/tools/image-converter/${conversion.conversion}`;

  return {
    title: pageTitle,
    description,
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
      title: `${pageTitle} | ColorMind`,
      description,
      url: canonical,
      images: [
        {
          url: "/og-main.png",
          width: 1200,
          height: 630,
          alt: `${inputLabel} to ${outputLabel} converter`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | ColorMind`,
      description,
      images: ["/og-main.png"],
    },
  };
}

export default function ImageConverterPage({ params }) {
  const conversion = parseConversionSlug(params.conversion);
  if (!conversion) notFound();

  const { inputFormat, outputFormat, inputLabel, outputLabel } = conversion;
  const url = `${SITE_URL}/tools/image-converter/${conversion.conversion}`;

  const toolSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${inputLabel} to ${outputLabel} Image Converter`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    url,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      `Convert ${inputLabel} files to ${outputLabel}`,
      "Batch conversion and ZIP download",
      "Quality control per conversion",
      "Support for PNG, JPG, WebP, AVIF and GIF",
      "Original resolution preserved",
      "No signup required",
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pairFaqs(inputFormat, outputFormat).map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to convert ${inputLabel} to ${outputLabel}`,
    totalTime: "PT1M",
    step: [
      { "@type": "HowToStep", name: `Add your ${inputLabel} images` },
      { "@type": "HowToStep", name: `Confirm ${outputLabel} as the output format` },
      { "@type": "HowToStep", name: "Download the converted files" },
    ],
  };

  return (
    <>
      {[toolSchema, faqSchema, howToSchema].map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <ImageConverter conversion={conversion.conversion} />

      <ConversionGuide
        inputFormat={inputFormat}
        outputFormat={outputFormat}
        conversion={conversion.conversion}
      />
    </>
  );
}
