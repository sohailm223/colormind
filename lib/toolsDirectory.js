export const TOOL_CATEGORY_ORDER = ["Image", "Color", "Design", "Security", "Developer"];

export const TOOL_CATEGORY_META = {
  Image: {
    slug: "image-studio",
    title: "Image",
    eyebrow: "Compress, resize, convert",
    description: "Free online image tools to compress, resize, convert and download images for websites, ecommerce, social posts and product pages.",
    accent: "from-sky-500 to-emerald-500",
  },
  Color: {
    slug: "colour-design",
    title: "Colour & design",
    eyebrow: "Palettes, names, contrast",
    description: "Find recognised colour names, browse curated palettes, build brand colour systems and check accessible text contrast for web interfaces.",
    accent: "from-violet-500 to-emerald-500",
  },
  Design: {
    slug: "design",
    title: "Design",
    eyebrow: "CSS gradients and visual details",
    description: "Create layered CSS gradients, animate colour stops, preview results and export production-ready CSS for website backgrounds and interface designs.",
    accent: "from-violet-500 to-rose-500",
  },
  Security: {
    slug: "security-productivity",
    title: "Security & productivity",
    eyebrow: "Passwords and handoffs",
    description: "Generate strong passwords and share temporary files with expiring links for client handoffs, without installing extra desktop software.",
    accent: "from-amber-500 to-lime-600",
  },
  Developer: {
    slug: "developer",
    title: "Developer",
    eyebrow: "Review and debug",
    description: "Compare code versions side by side, inspect additions and removals, and use practical utilities for everyday web development reviews.",
    accent: "from-cyan-500 to-slate-700",
  },
};

export function categorySlug(category) {
  return TOOL_CATEGORY_META[category]?.slug || String(category || "tools").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function categoryHref(category) {
  return `/tools/categories/${categorySlug(category)}`;
}

export function categoryFromSlug(slug) {
  return Object.entries(TOOL_CATEGORY_META).find(([, meta]) => meta.slug === slug)?.[0] || null;
}

export function groupToolsByCategory(tools) {
  return tools.reduce((groups, tool) => {
    const category = tool.category || "Other";
    groups[category] = groups[category] || [];
    groups[category].push(tool);
    return groups;
  }, {});
}

export function orderedToolCategories(tools) {
  const groups = groupToolsByCategory(tools);
  return [
    ...TOOL_CATEGORY_ORDER.filter((category) => groups[category]),
    ...Object.keys(groups).filter((category) => !TOOL_CATEGORY_ORDER.includes(category)),
  ];
}
