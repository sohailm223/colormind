import Link from "next/link";
import { ArrowRight, FileCheck, Layers, Sparkles, Zap } from "lucide-react";
import ImageConverter from "@/components/ImageConverter";
import ToolSeoContent from "@/components/tools/ToolSeoContent";
import {
  CONVERSION_FORMATS,
  INPUT_FORMATS,
  FORMAT_LABELS,
  FORMAT_NOTES,
  conversionSlugs,
} from "@/lib/imageConversions";
import { SITE_URL } from "@/lib/site";
import { getToolOgImage } from "@/lib/toolOgImages";

const ogImage = getToolOgImage("image-converter", "PixHolm Image Converter");

export const metadata = {
  title: {
    absolute: "Free Image Converter – HEIC, WebP, PNG, JPG & AVIF | PixHolm",
  },
  description:
    "Convert HEIC, WebP, AVIF, PNG, JPG, and GIF files in bulk with 30 format pairs. Fast, private browser conversion with ZIP download and zero signup.",
  alternates: {
    canonical: `${SITE_URL}/tools/image-converter`,
  },
  openGraph: {
    title: "Free Image Converter – HEIC, WebP, PNG, JPG & AVIF | PixHolm",
    description:
      "Convert HEIC, WebP, AVIF, PNG, JPG, and GIF files in bulk with 30 format pairs. Fast, private browser conversion with ZIP download and zero signup.",
    url: `${SITE_URL}/tools/image-converter`,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Image Converter – HEIC, WebP, PNG, JPG & AVIF | PixHolm",
    description:
      "Convert HEIC, WebP, AVIF, PNG, JPG, and GIF files in bulk with 30 format pairs. Fast, private browser conversion with ZIP download and zero signup.",
    images: [ogImage.url],
  },
};

const POPULAR_CONVERSIONS = [
  { from: "heic", to: "jpg", label: "HEIC to JPG", desc: "Convert iPhone photos to universally compatible JPGs" },
  { from: "png", to: "webp", label: "PNG to WebP", desc: "Reduce PNG file sizes by up to 35% with full transparency" },
  { from: "jpg", to: "webp", label: "JPG to WebP", desc: "Modernize website images for faster page loading" },
  { from: "png", to: "jpg", label: "PNG to JPG", desc: "Flatten graphics into lightweight photographs" },
  { from: "heic", to: "png", label: "HEIC to PNG", desc: "Preserve maximum photo sharpness with alpha channel" },
  { from: "webp", to: "png", label: "WebP to PNG", desc: "Extract lossless graphics for design and editing software" },
  { from: "webp", to: "jpg", label: "WebP to JPG", desc: "Convert WebP files for legacy software and print" },
  { from: "png", to: "avif", label: "PNG to AVIF", desc: "Next-gen compression for cutting-edge web performance" },
  { from: "gif", to: "jpg", label: "GIF to JPG", desc: "Export a GIF still for documents, email, and image libraries" },
  { from: "gif", to: "webp", label: "GIF to WebP", desc: "Move animated or transparent graphics to a modern web format" },
  { from: "gif", to: "avif", label: "GIF to AVIF", desc: "Create efficient AVIF assets for modern browsers" },
  { from: "avif", to: "png", label: "AVIF to PNG", desc: "Make AVIF files easier to use in editors and older workflows" },
];

export default function ImageConverterHubPage() {
  const allPairs = conversionSlugs();

  const seoData = {
    slug: "image-converter",
    canonicalPath: "/tools/image-converter",
    title: "Free Online Image Converter for Web and Design",
    intro:
      "Convert images between JPG, PNG, WebP, AVIF, GIF, and HEIC formats directly in your browser. Batch processing, streaming memory encoding, zero account required.",
    sections: [
      {
        heading: "Fast, Private Batch Conversion",
        body: "Upload up to 24 MB per image across single files or batches. Files are processed securely in memory and never stored permanently on our servers.",
      },
      {
        heading: "Support for Modern Next-Gen Formats",
        body: "Easily convert iPhone HEIC/HEIF photos to standard JPG/PNG, or transform heavy PNGs into modern WebP and AVIF files for faster website load speeds.",
      },
      {
        heading: "Quality and Transparency Controls",
        body: "Adjust output compression quality, maintain alpha transparency channels where supported, and download all converted files individually or as a single ZIP archive.",
      },
    ],
    faqs: [
      {
        question: "Is this image converter free?",
        answer: "Yes, all image conversions on PixHolm are completely free without requiring an account or subscription.",
      },
      {
        question: "Can I convert HEIC photos from my iPhone?",
        answer: "Yes, you can upload HEIC and HEIF photos and convert them directly to JPG, PNG, WebP, AVIF, or GIF.",
      },
      {
        question: "Are my uploaded images stored?",
        answer: "No. Uploads are streamed through short-lived temporary memory for encoding and are immediately removed once your download stream finishes.",
      },
      {
        question: "Can I convert multiple files at once?",
        answer: "Yes, you can batch convert multiple images simultaneously and download them together in a convenient ZIP file.",
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#faf8f5] text-slate-900 pb-20">
      {/* Interactive Converter Workspace */}
      <div className="pt-6 sm:pt-10">
        <ImageConverter conversion="png-to-jpg" inputFormat="png" outputFormat="jpg" />
      </div>

      {/* Popular Conversions Hub */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            <Zap className="h-4 w-4" />
            <span>Popular Workflows</span>
          </div>
          <h2 className="mt-2 font-heading text-3xl text-slate-950 sm:text-4xl">
            Common Image Conversions
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Jump directly into specialized conversion tools with pre-tuned settings for transparency, compression, and visual quality.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_CONVERSIONS.map((item) => (
            <Link
              key={`${item.from}-${item.to}`}
              href={`/tools/image-converter/${item.from}-to-${item.to}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                    {FORMAT_LABELS[item.from]} → {FORMAT_LABELS[item.to]}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-emerald-600" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-emerald-700">
                  {item.label}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {item.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Supported Formats Specification */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            <Layers className="h-4 w-4" />
            <span>Format Matrix</span>
          </div>
          <h2 className="mt-2 font-heading text-2xl text-slate-950 sm:text-3xl">
            Supported Image Formats & Specifications
          </h2>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(FORMAT_NOTES).map(([key, info]) => (
              <div key={key} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-xl font-semibold uppercase text-slate-900">
                    {FORMAT_LABELS[key] || key}
                  </span>
                  <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {info.kind}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-600">{info.summary}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500 border-t border-slate-200/60 pt-2">
                  <span><strong>Alpha:</strong> {info.transparency}</span>
                  <span>•</span>
                  <span><strong>Size:</strong> {info.size}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All Available Conversions Directory */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl text-slate-950">
          All Available Conversions ({allPairs.length} pairs)
        </h2>
        <div className="mt-6 flex flex-wrap gap-2">
          {allPairs.map(({ conversion }) => (
            <Link
              key={conversion}
              href={`/tools/image-converter/${conversion}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
            >
              {conversion.replace("-to-", " → ").toUpperCase()}
            </Link>
          ))}
        </div>
      </section>

      {/* SEO Content */}
      <div className="mt-16">
        <ToolSeoContent {...seoData} />
      </div>
    </main>
  );
}
