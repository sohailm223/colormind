import HarvestEarthColorOfTheMonth from "./color-of-the-month-harvest-earth-october-2026";
import { tableOfContents as harvestEarthTableOfContents } from "./color-of-the-month-harvest-earth-october-2026";
import BestFreeDeveloperTools from "./best-free-developer-tools-online-for-faster-websites";
import { tableOfContents as bestFreeDeveloperToolsToc } from "./best-free-developer-tools-online-for-faster-websites";
import BestImageFormats from "./best-image-formats-for-web-jpg-vs-png-vs-webp";
import { tableOfContents as bestImageFormatsToc } from "./best-image-formats-for-web-jpg-vs-png-vs-webp";
import RepeatableAssetPipeline from "./how-to-build-a-repeatable-creative-asset-pipeline";
import { tableOfContents as repeatableAssetPipelineToc } from "./how-to-build-a-repeatable-creative-asset-pipeline";
import SeoChecklistForToolPages from "./practical-seo-checklist-for-tool-pages";
import { tableOfContents as seoChecklistToc } from "./practical-seo-checklist-for-tool-pages";
import WhyImageOptimizationMatters from "./why-image-optimization-is-critical-for-fast-seo-growth";
import { tableOfContents as whyImageOptimizationToc } from "./why-image-optimization-is-critical-for-fast-seo-growth";
import PngToWebpHowMuchSmaller, {
  tableOfContents as pngToWebpTableOfContents,
} from "./png-to-webp-how-much-smaller";
import SendLargeFilesForFree, {
  tableOfContents as sendLargeFilesForFreeToc,
} from "./send-large-files-online-free";

/*
 * Articles whose body lives in this repo rather than in Sanity. The blog
 * service, the sitemap and the category routes all read their metadata from
 * ./postMeta; this file only maps a slug to the component that renders it.
 */
const codedPosts = {
  "color-of-the-month-harvest-earth-october-2026": {
    Component: HarvestEarthColorOfTheMonth,
    tableOfContents: harvestEarthTableOfContents,
  },
  "best-free-developer-tools-online-for-faster-websites": {
    Component: BestFreeDeveloperTools,
    tableOfContents: bestFreeDeveloperToolsToc,
  },
  "best-image-formats-for-web-jpg-vs-png-vs-webp": {
    Component: BestImageFormats,
    tableOfContents: bestImageFormatsToc,
  },
  "how-to-build-a-repeatable-creative-asset-pipeline": {
    Component: RepeatableAssetPipeline,
    tableOfContents: repeatableAssetPipelineToc,
  },
  "practical-seo-checklist-for-tool-pages": {
    Component: SeoChecklistForToolPages,
    tableOfContents: seoChecklistToc,
  },
  "why-image-optimization-is-critical-for-fast-seo-growth": {
    Component: WhyImageOptimizationMatters,
    tableOfContents: whyImageOptimizationToc,
  },
  "png-to-webp-how-much-smaller": {
    Component: PngToWebpHowMuchSmaller,
    tableOfContents: pngToWebpTableOfContents,
  },
  "send-large-files-online-free": {
    Component: SendLargeFilesForFree,
    tableOfContents: sendLargeFilesForFreeToc,
  },
};

export function getCodedBlogPost(slug) {
  return codedPosts[slug] || null;
}
