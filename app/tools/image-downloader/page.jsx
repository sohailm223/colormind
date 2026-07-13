import ImageDownloader from "@/components/ImageDownloader";

export default function ImageDownloaderPage() {
  const toolSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ColorMind Image Downloader",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    url: "https://colormind.space/tools/image-downloader",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }}
      />
      <ImageDownloader />
    </>
  );
}
