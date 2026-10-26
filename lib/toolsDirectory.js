export const TOOL_CATEGORY_ORDER = ["Image", "Color", "Design", "Security", "Developer"];

export const TOOL_CATEGORY_META = {
  Image: {
    slug: "image-studio",
    title: "Image studio",
    eyebrow: "Compress, resize, convert",
    description: "Tools for practical image workflows: optimize, resize, convert, download, and prepare assets for the web.",
    accent: "from-sky-500 to-emerald-500",
  },
  Color: {
    slug: "colour-design",
    title: "Colour & design",
    eyebrow: "Palettes, names, contrast",
    description: "Discover real colour names, explore palettes, check accessibility, and shape visual systems faster.",
    accent: "from-violet-500 to-emerald-500",
  },
  Design: {
    slug: "design",
    title: "Design tools",
    eyebrow: "CSS gradients and visual details",
    description: "Build, animate and export CSS gradients for polished web backgrounds and creative projects.",
    accent: "from-violet-500 to-rose-500",
  },
  Security: {
    slug: "security-productivity",
    title: "Security & productivity",
    eyebrow: "Passwords and handoffs",
    description: "Create strong passwords and share temporary files with cleaner, safer browser-based workflows.",
    accent: "from-amber-500 to-lime-600",
  },
  Developer: {
    slug: "developer",
    title: "Developer",
    eyebrow: "Review and debug",
    description: "Compare code, inspect changes, and keep development review work focused and local-first.",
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
