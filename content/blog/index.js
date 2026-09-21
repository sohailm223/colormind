import PngToWebpHowMuchSmaller, {
  tableOfContents as pngToWebpTableOfContents,
} from "./png-to-webp-how-much-smaller";

const codedPosts = {
  "png-to-webp-how-much-smaller": {
    Component: PngToWebpHowMuchSmaller,
    tableOfContents: pngToWebpTableOfContents,
  },
};

export function getCodedBlogPost(slug) {
  return codedPosts[slug] || null;
}

