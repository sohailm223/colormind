export const TOOL_CATALOG = [
  {
    name: "Image Optimizer",
    slug: "image-optimizer",
    href: "/tools/image-optimizer",
    summary: "Compress PNG, JPG, JPEG, and WebP files while preserving visual quality.",
    category: "Image",
    status: "live",
  },
  {
    name: "Image Resizer",
    slug: "image-resizer",
    href: "/tools/image-resizer",
    summary: "Resize and crop images for social, ads, ecommerce, and websites.",
    category: "Image",
    status: "live",
  },
  {
    name: "Image Downloader",
    slug: "image-downloader",
    href: "/tools/image-downloader",
    summary: "Find, preview, select, and download original images from a public webpage.",
    category: "Image",
    status: "live",
  },
  {
    name: "Image Converter",
    slug: "image-converter",
    href: "/tools/image-converter/png-to-jpg",
    summary: "Convert images between PNG, JPG, WebP, AVIF, and GIF with web-friendly optimization.",
    category: "Image",
    status: "live",
  },
  {
    name: "Password Generator",
    slug: "password-generator",
    href: "/tools/password-generator",
    summary: "Generate secure passwords with customizable rules and instant copy.",
    category: "Security",
    status: "live",
  },
  {
    name: "FileDrops Beta",
    slug: "filedrops",
    href: "/tools/filedrops",
    summary: "Beta file sharing with expiring links for temporary handoffs.",
    category: "Security",
    status: "live",
  },
  {
    name: "Text Format Changer",
    slug: "text-format-changer",
    href: null,
    summary: "Convert text to title case, sentence case, uppercase, and more.",
    category: "Text",
    status: "coming-soon",
  },

  
  {
    name: "Color Palette Generator",
    slug: "color-palette",
    href: null,
    summary: "Generate curated color palettes for UI, branding, and content.",
    category: "Design",
    status: "coming-soon",
  },
  {
    name: "Gradient Generator",
    slug: "gradient-generator",
    href: null,
    summary: "Build modern CSS gradients and export values instantly.",
    category: "Design",
    status: "coming-soon",
  },
];

export const LIVE_TOOLS = TOOL_CATALOG.filter((tool) => tool.status === "live");
export const COMING_SOON_TOOLS = TOOL_CATALOG.filter(
  (tool) => tool.status === "coming-soon",
);
