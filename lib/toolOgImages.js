export const TOOL_OG_IMAGES = {
  "image-compressor": {
    url: "/PixHolm Image Optimizer Banner.png",
    width: 1734,
    height: 907,
  },
  "image-optimizer": {
    url: "/PixHolm Image Optimizer Banner.png",
    width: 1734,
    height: 907,
  },
  "image-resizer": {
    url: "/PixHolm Image Resizer Banner.webp",
    width: 1734,
    height: 907,
  },
  "image-downloader": {
    url: "/PixHolm Image Downloader Banner.png",
    width: 1734,
    height: 907,
  },
  "image-converter": {
    url: "/tools/image-converter/opengraph-image",
    width: 1200,
    height: 630,
  },
  "password-generator": {
    url: "/PixHolm Password Generator Banner.webp",
    width: 1734,
    height: 907,
  },
  filedrops: {
    url: "/PixHolm FileDrops_ Share in Flight.webp",
    width: 1734,
    height: 907,
  },
  "code-diff-checker": {
    url: "/PixHolm Code Compare Owl.webp",
    width: 1734,
    height: 907,
  },
  colorlens: {
    url: "/PixHolm Colour Palette Studio.webp",
    width: 1734,
    height: 907,
  },
  "palette-studio": {
    url: "/PixHolm Colour Palette Studio.webp",
    width: 1734,
    height: 907,
  },
  "color-palette": {
    url: "/PixHolm Colour Palette Studio.webp",
    width: 1734,
    height: 907,
  },
  "gradient-generator": {
    url: "/PixHolm Gradient Generator Mascot Banner.webp",
    width: 1734,
    height: 907,
  },
  "pro-tips": {
    url: "/PixHolm ProTips_ Creative Workflow Guide.webp",
    width: 1734,
    height: 907,
  },
};

export function getToolOgImage(toolSlug, alt) {
  const image = TOOL_OG_IMAGES[toolSlug];
  if (!image) {
    throw new Error(`Missing Open Graph image for tool "${toolSlug}"`);
  }

  return { ...image, url: encodeURI(image.url), alt };
}
