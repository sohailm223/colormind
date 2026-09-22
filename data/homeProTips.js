/* ------------------------------------------------------------------ *
 * The pro-tips hub content shown on the homepage.
 *
 * Lifted out of app/page.js so the second-edition homepage (/home-v2) can
 * print exactly the same tips, categories and code without copying them.
 * `/` renders this content unchanged.
 * ------------------------------------------------------------------ */

export const tipCategories = [
  ["Next.js", "10"],
  ["React", "12"],
  ["CSS", "16"],
  ["WordPress", "15"],
  ["Performance", "8"],
  ["HTML", "8"],
];

export const tipCategorySlugs = {
  "Next.js": "next-js",
  React: "react",
  CSS: "css",
  WordPress: "wordpress",
  Performance: "performance",
  HTML: "html",
  JavaScript: "javascript",
};

export const getTipCategoryHref = (category) =>
  `/pro-tips/${tipCategorySlugs[category] || category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const proTips = [
  {
    title: "Use generateStaticParams for dynamic routes",
    level: "Intermediate",
    dot: "bg-amber-400",
    description:
      "Pre-render dynamic pages at build time instead of on every request to dramatically cut TTFB.",
    code: `export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}`,
  },
  {
    title: "Let next/image do the heavy lifting",
    level: "Beginner",
    dot: "bg-emerald-400",
    description:
      "Automatic resizing, lazy loading and modern formats ship out of the box - stop hand-rolling <img>.",
  },
  {
    title: "Reach for Server Components first",
    level: "Advanced",
    dot: "bg-rose-500",
    description:
      "Keep components server-only by default and add 'use client' where interactivity is required.",
  },
  {
    title: "Cache fetches with revalidate",
    level: "Intermediate",
    dot: "bg-amber-400",
    description:
      "Use the fetch cache option to control ISR-style revalidation per request instead of rebuilding the whole site.",
  },
];

export const proTipsByCategory = {
  "Next.js": proTips,
  React: [
    {
      title: "Memoize expensive derived values",
      level: "Intermediate",
      dot: "bg-sky-400",
      description:
        "Use useMemo only around costly calculations or stable dependencies, not every small expression.",
      code: `const visibleItems = useMemo(() => {
  return items.filter((item) => item.active);
}, [items]);`,
    },
    {
      title: "Keep state close to where it changes",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Local state makes components easier to reason about and avoids unnecessary parent re-renders.",
    },
    {
      title: "Split interactive islands carefully",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Move only the interactive part into a client component so the rest can stay server-rendered.",
    },
    {
      title: "Prefer composition over prop tunnels",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Pass children or small render slots instead of threading many props through unrelated layers.",
    },
  ],
  CSS: [
    {
      title: "Use clamp for fluid spacing",
      level: "Intermediate",
      dot: "bg-indigo-400",
      description:
        "Clamp creates responsive spacing without fragile viewport math or breakpoint-heavy styles.",
      code: `.section {
  padding-block: clamp(4rem, 8vw, 8rem);
}`,
    },
    {
      title: "Define layout constraints first",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Start with max-width, grid tracks, and aspect ratios before polishing color or motion.",
    },
    {
      title: "Use container queries for components",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Let reusable components react to their container instead of the whole viewport.",
    },
    {
      title: "Keep motion transform-only",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Animate transform and opacity for smoother UI, especially in repeated cards and panels.",
    },
  ],
  WordPress: [
    {
      title: "Escape output at the template edge",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Sanitize on input, escape on output, and keep theme templates strict about user content.",
      code: `echo esc_html( get_the_title() );`,
    },
    {
      title: "Cache expensive queries",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Use transients for repeated custom queries that do not need to hit the database every request.",
    },
    {
      title: "Avoid query_posts in templates",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Use WP_Query or pre_get_posts instead so pagination and globals do not break unexpectedly.",
    },
    {
      title: "Load assets only where needed",
      level: "Intermediate",
      dot: "bg-sky-400",
      description:
        "Conditionally enqueue heavy scripts so every page does not pay for one feature.",
    },
  ],
  Performance: [
    {
      title: "Compress images before deploy",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "Oversized images are still the easiest way to lose LCP. Optimize them before they reach production.",
      code: `target: hero.jpg
before: 1.2MB
after: 156KB`,
    },
    {
      title: "Preload only the critical asset",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Preload the hero image or primary font, but do not turn preload into a second dependency graph.",
    },
    {
      title: "Measure route-level bundles",
      level: "Advanced",
      dot: "bg-rose-500",
      description:
        "Look for one heavy dependency imported into shared layout code before chasing tiny optimizations.",
    },
    {
      title: "Reserve media dimensions",
      level: "Beginner",
      dot: "bg-sky-400",
      description:
        "Use width, height, or aspect-ratio so images and embeds do not create layout shifts.",
    },
  ],
  HTML: [
    {
      title: "Use real buttons for actions",
      level: "Beginner",
      dot: "bg-emerald-400",
      description:
        "If it changes state, use button. If it navigates, use a link. Semantics keep UX predictable.",
      code: `<button type="button">
  Save preset
</button>`,
    },
    {
      title: "Label every form field",
      level: "Beginner",
      dot: "bg-sky-400",
      description:
        "Visible labels or sr-only labels make forms easier to use and easier to automate in tests.",
    },
    {
      title: "Keep heading order meaningful",
      level: "Intermediate",
      dot: "bg-amber-400",
      description:
        "Headings should describe the document structure, not just match a visual size.",
    },
    {
      title: "Prefer native disclosure",
      level: "Intermediate",
      dot: "bg-indigo-400",
      description:
        "details and summary are excellent for simple FAQs when you do not need custom state.",
    },
  ],
};
