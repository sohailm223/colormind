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
    name: "Password Generator",
    slug: "password-generator",
    href: "/tools/password-generator",
    summary: "Generate secure passwords with customizable rules and instant copy.",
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
    name: "JPG to WebP",
    slug: "jpg-to-webp",
    href: null,
    summary: "Convert JPG files to modern WebP format for faster pages.",
    category: "Image",
    status: "coming-soon",
  },
  {
    name: "PNG to WebP",
    slug: "png-to-webp",
    href: null,
    summary: "Convert PNG images to lightweight WebP without visual loss.",
    category: "Image",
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
