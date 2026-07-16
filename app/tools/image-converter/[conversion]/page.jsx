import ImageConverter from "@/components/ImageConverter";
import { redirect } from "next/navigation";

const SUPPORTED_FORMATS = new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "avif",
  "gif",
]);

const FORMAT_LABELS = {
  png: "PNG",
  jpg: "JPG",
  jpeg: "JPG",
  webp: "WebP",
  avif: "AVIF",
  gif: "GIF",
};

const isValidFormat = (format) => {
  return SUPPORTED_FORMATS.has((format || "").toLowerCase());
};

const parseConversion = (conversion = "png-to-jpg") => {
  let [input = "png", output = "jpg"] = conversion.split("-to-");

  input = input.toLowerCase();
  output = output.toLowerCase();

  // normalize jpeg → jpg
  if (input === "jpeg") input = "jpg";
  if (output === "jpeg") output = "jpg";

  // redirect invalid URLs
  if (!isValidFormat(input) || !isValidFormat(output)) {
    redirect("/tools/image-converter/png-to-jpg");
  }

  return {
    inputFormat: input,
    outputFormat: output,
    inputLabel: FORMAT_LABELS[input] || input.toUpperCase(),
    outputLabel: FORMAT_LABELS[output] || output.toUpperCase(),
  };
};

export async function generateMetadata({ params }) {
  const { inputLabel, outputLabel } = parseConversion(params.conversion);

  const pageTitle = `Convert ${inputLabel} to ${outputLabel} Online Free`;

  const description = `Convert ${inputLabel} to ${outputLabel} online for free. Convert image online with support for PNG, JPG, JPEG, WebP, AVIF, and GIF formats. No signup required.`;

  return {
    title: pageTitle,

    description,

    keywords: [
      `${inputLabel.toLowerCase()} to ${outputLabel.toLowerCase()}`,
      `${inputLabel.toLowerCase()} to ${outputLabel.toLowerCase()} converter`,
      `free ${inputLabel.toLowerCase()} converter`,
      `online image converter`,
      `convert image online`,
      `convert PNG to WebP online`,
      `convert JPG to PNG free`,
      `convert image to AVIF online`,
      `image format converter`,
    ],

    alternates: {
      canonical: `/tools/image-converter/${params.conversion}`,
    },

    openGraph: {
      title: pageTitle,
      description,
      url: `/tools/image-converter/${params.conversion}`,
    },

    twitter: {
      title: pageTitle,
      description,
    },
  };
}

export default function ImageConverterPage({ params }) {
  const { inputLabel, outputLabel } = parseConversion(params.conversion);

  const toolSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",

    name: `${inputLabel} to ${outputLabel} Image Converter`,

    applicationCategory: "MultimediaApplication",

    operatingSystem: "Web",

    url: `https://colormind.space/tools/image-converter/${params.conversion}`,

    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },

    featureList: [
      "Free online image conversion",
      "High-quality format conversion",
      "Support for PNG, JPG, JPEG, WebP, AVIF, and GIF",
      "Fast browser-based conversion",
      "Original resolution preserved",
      "No signup required",
      "Bulk conversion support",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(toolSchema),
        }}
      />

      <ImageConverter conversion={params.conversion} />
    </>
  );
}
