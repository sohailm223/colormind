export const proTipCategories = [
  { name: "Next.js", slug: "next-js", summary: "Next.js image optimization, generateStaticParams examples, ISR revalidation, caching, and Server Components." },
  { name: "React", slug: "react", summary: "Component design, state, memoization, and client islands." },
  { name: "JavaScript", slug: "javascript", summary: "Browser APIs, async work, modules, and everyday language patterns." },
  { name: "CSS", slug: "css", summary: "CSS gradient generator patterns, responsive layout, motion, spacing, and maintainable styling." },
  { name: "WordPress", slug: "wordpress", summary: "Fix WordPress SEO issues, H1 problems, image uploads, theme safety, queries, and caching." },
  { name: "Performance", slug: "performance", summary: "Reduce LCP with image optimization, tune bundles, manage assets, and measure speed wins." },
  { name: "HTML", slug: "html", summary: "Semantic structure, forms, buttons, and accessible defaults." },
];

export const proTips = {
  "next-js": [
    {
      slug: "next-image-optimization",
      title: "Use next/image for image optimization",
      level: "Beginner",
      summary: "Next.js image optimization starts with next/image sizing, lazy loading, modern formats, and predictable dimensions.",
      code: `import Image from "next/image";

export default function Hero() {
  return (
    <Image
      src="/hero.webp"
      alt="Product dashboard"
      width={1400}
      height={900}
      priority
    />
  );
}`,
    },
    {
      slug: "generatestaticparams-dynamic-routes",
      title: "Use generateStaticParams for dynamic routes",
      level: "Intermediate",
      summary: "Pre-render dynamic pages at build time instead of on every request to cut TTFB.",
      code: `export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}`,
    },
    {
      slug: "next-image-heavy-lifting",
      title: "Let next/image do the heavy lifting",
      level: "Beginner",
      summary: "Automatic resizing, lazy loading, and modern formats ship out of the box.",
    },
    {
      slug: "server-components-first",
      title: "Reach for Server Components first",
      level: "Advanced",
      summary: "Keep components server-only by default and add 'use client' only where interaction starts.",
    },
    {
      slug: "fetch-revalidate-cache",
      title: "Cache fetches with revalidate",
      level: "Intermediate",
      summary: "Use the fetch cache option to control ISR-style revalidation per request.",
    },
    {
      slug: "keep-route-segments-small",
      title: "Keep route segments small",
      level: "Intermediate",
      summary: "Split route-specific UI into local files so layout code does not become a shared dumping ground.",
    },
    {
      slug: "use-loading-error-boundaries",
      title: "Add loading and error boundaries",
      level: "Beginner",
      summary: "Use loading.jsx and error.jsx so slow data and failed requests have designed states.",
    },
    {
      slug: "move-secrets-to-server-code",
      title: "Keep secrets in server code",
      level: "Beginner",
      summary: "Read private tokens only in server components, route handlers, or server actions.",
    },
    {
      slug: "use-metadata-per-route",
      title: "Write metadata per route",
      level: "Intermediate",
      summary: "Give every important page a focused title, description, canonical URL, and social preview.",
    },
    {
      slug: "dynamic-import-heavy-widgets",
      title: "Dynamically import heavy widgets",
      level: "Advanced",
      summary: "Load charts, editors, maps, and visualizers only on routes that actually need them.",
    },
    {
      slug: "prefer-server-actions-for-small-mutations",
      title: "Use server actions for small mutations",
      level: "Intermediate",
      summary: "Keep simple form writes close to the UI without creating extra client-side API plumbing.",
    },
  ],
  react: [
    {
      slug: "state-close-to-interaction",
      title: "Keep state close to the interaction",
      level: "Beginner",
      summary: "Local state avoids unnecessary parent renders and keeps component intent obvious.",
      code: `function Toggle() {
  const [open, setOpen] = useState(false);
  return <button onClick={() => setOpen(!open)} />;
}`,
    },
    {
      slug: "memoize-expensive-work",
      title: "Memoize only expensive work",
      level: "Intermediate",
      summary: "Use memoization for costly derived values, not as decoration around every expression.",
    },
    {
      slug: "split-client-islands",
      title: "Split client islands carefully",
      level: "Advanced",
      summary: "Move the smallest interactive piece into a client component and keep the shell server-rendered.",
    },
    {
      slug: "composition-over-prop-tunnels",
      title: "Prefer composition over prop tunnels",
      level: "Intermediate",
      summary: "Use children and small slots instead of pushing many props through unrelated layers.",
    },
    {
      slug: "derive-state-instead-of-syncing",
      title: "Derive state instead of syncing it",
      level: "Intermediate",
      summary: "Avoid duplicate state when a value can be calculated from props or existing state.",
    },
    {
      slug: "use-stable-keys",
      title: "Use stable keys for lists",
      level: "Beginner",
      summary: "Use real IDs for list keys so inputs, animations, and focus do not jump between rows.",
    },
    {
      slug: "handle-empty-loading-error",
      title: "Design empty, loading, and error states",
      level: "Beginner",
      summary: "Every async component should say what is happening before, during, and after failure.",
    },
    {
      slug: "avoid-effect-for-pure-derivations",
      title: "Avoid effects for pure derivations",
      level: "Intermediate",
      summary: "If a value can be calculated during render, do not put it in useEffect and setState.",
    },
    {
      slug: "use-refs-for-non-render-values",
      title: "Use refs for non-render values",
      level: "Intermediate",
      summary: "Store timers, DOM nodes, and previous values in refs when changing them should not rerender.",
    },
    {
      slug: "keep-context-narrow",
      title: "Keep context narrow",
      level: "Advanced",
      summary: "Split context by responsibility so one tiny update does not rerender the whole app shell.",
    },
    {
      slug: "prefer-controlled-forms-intentionally",
      title: "Control forms intentionally",
      level: "Intermediate",
      summary: "Use controlled inputs when live validation matters, and native form data when submit-time values are enough.",
    },
    {
      slug: "test-user-behavior-not-implementation",
      title: "Test user behavior, not internals",
      level: "Intermediate",
      summary: "Assert what users can see and do instead of testing component state names or private helpers.",
    },
  ],
  javascript: [
    {
      slug: "abort-stale-fetch-requests",
      title: "Abort stale fetch requests",
      level: "Intermediate",
      summary: "Cancel outdated browser requests so fast UI changes do not render old data.",
    },
    {
      slug: "use-urlsearchparams-for-query-strings",
      title: "Use URLSearchParams for query strings",
      level: "Beginner",
      summary: "Build and read query strings with the platform API instead of fragile string joins.",
    },
    {
      slug: "prefer-delegated-events",
      title: "Prefer delegated events for repeated UI",
      level: "Intermediate",
      summary: "Attach one listener to a parent when many repeated children share the same behavior.",
    },
    {
      slug: "keep-modules-side-effect-light",
      title: "Keep modules side-effect light",
      level: "Advanced",
      summary: "Make imports predictable by moving startup work into explicit functions.",
    },
    {
      slug: "prefer-nullish-coalescing",
      title: "Prefer nullish coalescing for defaults",
      level: "Beginner",
      summary: "Use ?? when empty strings, zero, or false are valid values that should not be replaced.",
    },
    {
      slug: "parse-numbers-explicitly",
      title: "Parse numbers explicitly",
      level: "Beginner",
      summary: "Convert and validate user input before math so empty strings and NaN do not leak into UI.",
    },
    {
      slug: "use-promise-allsettled-for-batches",
      title: "Use Promise.allSettled for batches",
      level: "Intermediate",
      summary: "Let batch work report partial success instead of failing everything on the first rejection.",
    },
    {
      slug: "keep-date-formatting-centralized",
      title: "Centralize date formatting",
      level: "Intermediate",
      summary: "Wrap Intl.DateTimeFormat once so dates stay consistent across dashboards and content pages.",
    },
  ],
  css: [
    {
      slug: "css-gradient-generator-code-export",
      title: "Build a CSS gradient generator with code export",
      level: "Intermediate",
      summary: "A CSS gradient generator should preview color stops, preserve accessible contrast, and export clean CSS code.",
      code: `.hero {
  background:
    linear-gradient(135deg, #0f766e 0%, #2563eb 52%, #f59e0b 100%);
}`,
    },
    {
      slug: "clamp-fluid-spacing",
      title: "Use clamp for fluid spacing",
      level: "Intermediate",
      summary: "Fluid spacing keeps layouts responsive without a forest of breakpoint overrides.",
      code: `.section {
  padding-block: clamp(4rem, 8vw, 8rem);
}`,
    },
    {
      slug: "reserve-dimensions-before-polish",
      title: "Reserve dimensions before polish",
      level: "Beginner",
      summary: "Aspect ratios and grid constraints prevent layout shifts before shadows and colors arrive.",
    },
    {
      slug: "container-queries-for-cards",
      title: "Use container queries for cards",
      level: "Advanced",
      summary: "Let components adapt to their own space instead of depending on the whole viewport.",
    },
    {
      slug: "animate-transform-opacity",
      title: "Animate transform and opacity",
      level: "Intermediate",
      summary: "These properties keep motion smoother on repeated UI elements and dense dashboards.",
    },
    {
      slug: "use-logical-properties",
      title: "Use logical properties",
      level: "Intermediate",
      summary: "Prefer margin-inline and padding-block so layouts adapt better to writing modes and direction.",
    },
    {
      slug: "set-min-width-zero-in-grids",
      title: "Set min-width zero in grids",
      level: "Beginner",
      summary: "Add min-width: 0 to grid and flex children so long text can shrink instead of overflowing.",
    },
    {
      slug: "prefer-gap-over-margins",
      title: "Prefer gap for component spacing",
      level: "Beginner",
      summary: "Use gap in flex and grid layouts to avoid fragile first-child and last-child margin rules.",
    },
    {
      slug: "create-fluid-type-scale",
      title: "Create a fluid type scale",
      level: "Intermediate",
      summary: "Use a small set of responsive type tokens instead of one-off font sizes on every section.",
    },
    {
      slug: "use-focus-visible",
      title: "Use focus-visible styles",
      level: "Beginner",
      summary: "Show keyboard focus clearly without forcing mouse users to see focus rings on every click.",
    },
    {
      slug: "avoid-100vw-layout-widths",
      title: "Avoid 100vw layout widths",
      level: "Intermediate",
      summary: "Use width: 100% for normal sections because 100vw can include scrollbar width and cause horizontal scroll.",
    },
    {
      slug: "layer-z-index-with-tokens",
      title: "Layer z-index with tokens",
      level: "Intermediate",
      summary: "Define a small z-index scale for headers, overlays, menus, and toasts instead of random huge values.",
    },
    {
      slug: "prefer-object-fit-for-media",
      title: "Use object-fit for media crops",
      level: "Beginner",
      summary: "Crop images with object-fit and a stable wrapper instead of distorting image dimensions.",
    },
    {
      slug: "use-scroll-margin-for-anchors",
      title: "Use scroll-margin for anchors",
      level: "Beginner",
      summary: "Add scroll-margin-top so anchor links land below sticky headers instead of hiding headings.",
    },
    {
      slug: "scope-theme-with-css-variables",
      title: "Scope themes with CSS variables",
      level: "Advanced",
      summary: "Use variables for colors, spacing, and radii so dark modes and brand themes do not duplicate components.",
    },
    {
      slug: "keep-specificity-low",
      title: "Keep specificity low",
      level: "Intermediate",
      summary: "Use simple selectors and utility classes so future changes do not need !important to win.",
    },
    {
      slug: "style-reduced-motion",
      title: "Respect reduced motion",
      level: "Beginner",
      summary: "Turn off or simplify large animations for users who request reduced motion.",
    },
  ],
  wordpress: [
    {
      slug: "fix-wordpress-h1-seo-issues",
      title: "Fix WordPress H1 SEO issues",
      level: "Beginner",
      summary: "Fix WordPress SEO issues by keeping one clear H1, escaping template output, and compressing images before WordPress upload.",
      code: `<h1><?php echo esc_html( get_the_title() ); ?></h1>`,
    },
    {
      slug: "escape-template-output",
      title: "Escape output at the template edge",
      level: "Beginner",
      summary: "Sanitize on input, escape on output, and keep theme templates strict about user content.",
      code: `echo esc_html( get_the_title() );`,
    },
    {
      slug: "cache-expensive-queries",
      title: "Cache expensive queries",
      level: "Intermediate",
      summary: "Use transients for custom queries that do not need to hit the database every request.",
    },
    {
      slug: "avoid-query-posts",
      title: "Avoid query_posts in templates",
      level: "Advanced",
      summary: "Use WP_Query or pre_get_posts so pagination and globals do not break unexpectedly.",
    },
    {
      slug: "load-assets-where-needed",
      title: "Load assets only where needed",
      level: "Intermediate",
      summary: "Conditionally enqueue heavy scripts so every page does not pay for one feature.",
    },
    {
      slug: "use-nonces-for-actions",
      title: "Use nonces for actions",
      level: "Beginner",
      summary: "Protect form submissions and AJAX actions with WordPress nonces and capability checks.",
    },
    {
      slug: "register-custom-post-types-early",
      title: "Register custom post types early",
      level: "Intermediate",
      summary: "Register CPTs on init with stable slugs so rewrite rules, archives, and permissions stay predictable.",
    },
    {
      slug: "avoid-hardcoded-urls",
      title: "Avoid hardcoded site URLs",
      level: "Beginner",
      summary: "Use WordPress URL helpers so staging, production, and migrations do not break links.",
    },
    {
      slug: "use-template-parts",
      title: "Use template parts for repeated UI",
      level: "Beginner",
      summary: "Move repeated cards, headers, and loops into template parts so changes happen in one place.",
    },
    {
      slug: "optimize-autoload-options",
      title: "Audit autoloaded options",
      level: "Advanced",
      summary: "Large autoloaded options slow every request because WordPress loads them globally.",
    },
    {
      slug: "prefer-wp-cron-for-background-work",
      title: "Use scheduled events for background work",
      level: "Intermediate",
      summary: "Move slow cleanup, sync, and email jobs out of the page request with scheduled events.",
    },
    {
      slug: "limit-rest-api-fields",
      title: "Limit REST API fields",
      level: "Intermediate",
      summary: "Request only the fields your frontend needs so headless pages do not move oversized JSON.",
    },
    {
      slug: "sanitize-acf-fields",
      title: "Sanitize ACF fields by context",
      level: "Intermediate",
      summary: "Treat ACF values as content that still needs escaping based on where it appears.",
    },
    {
      slug: "use-image-sizes-deliberately",
      title: "Use image sizes deliberately",
      level: "Beginner",
      summary: "Register and use the right image sizes so templates do not load full-resolution uploads.",
    },
    {
      slug: "keep-plugins-out-of-theme-logic",
      title: "Keep plugin logic out of themes",
      level: "Advanced",
      summary: "Put business logic in plugins so redesigning the theme does not remove core features.",
    },
    {
      slug: "flush-rewrites-only-on-activation",
      title: "Flush rewrites only on activation",
      level: "Intermediate",
      summary: "Do not flush rewrite rules on every request; do it when plugins or route structures change.",
    },
  ],
  performance: [
    {
      slug: "compress-images-before-deploy",
      title: "Reduce LCP with image optimization",
      level: "Beginner",
      summary: "Reduce LCP with image optimization by resizing, converting, and compressing images before they reach production.",
      code: `hero.jpg
before: 1.2MB
after: 156KB`,
    },
    {
      slug: "preload-critical-asset",
      title: "Preload only the critical asset",
      level: "Intermediate",
      summary: "Preload the hero image or primary font, but avoid turning preload into another bottleneck.",
    },
    {
      slug: "measure-route-bundles",
      title: "Measure route-level bundles",
      level: "Advanced",
      summary: "Find heavy dependencies imported into shared layout code before chasing tiny wins.",
    },
    {
      slug: "reserve-media-dimensions",
      title: "Reserve media dimensions",
      level: "Beginner",
      summary: "Use width, height, or aspect-ratio so images and embeds do not create layout shifts.",
    },
    {
      slug: "lazy-load-below-fold-media",
      title: "Lazy-load below-fold media",
      level: "Beginner",
      summary: "Load non-critical images and embeds only when users are likely to see them.",
    },
    {
      slug: "reduce-third-party-scripts",
      title: "Reduce third-party scripts",
      level: "Advanced",
      summary: "Audit tags, widgets, and trackers because third-party JavaScript often dominates real-user slowness.",
    },
    {
      slug: "cache-static-assets-long",
      title: "Cache static assets long",
      level: "Intermediate",
      summary: "Use hashed filenames and long cache headers so repeat visits avoid downloading unchanged assets.",
    },
    {
      slug: "measure-real-user-vitals",
      title: "Measure real-user vitals",
      level: "Intermediate",
      summary: "Use field data to catch slow devices, network conditions, and pages lab tests miss.",
    },
  ],
  html: [
    {
      slug: "real-buttons-for-actions",
      title: "Use real buttons for actions",
      level: "Beginner",
      summary: "If it changes state, use button. If it navigates, use a link.",
      metaDescription:
        "Use a real button for anything that changes state and a link for anything that navigates, so keyboard and screen reader users get the behaviour they expect.",
      code: `<button type="button">
  Save preset
</button>`,
    },
    {
      slug: "label-every-form-field",
      title: "Label every form field",
      level: "Beginner",
      summary: "Visible or screen-reader labels make forms better for users and automated tests.",
    },
    {
      slug: "meaningful-heading-order",
      title: "Keep heading order meaningful",
      level: "Intermediate",
      summary: "Headings should describe document structure, not only match a visual size.",
    },
    {
      slug: "native-disclosure",
      title: "Prefer native disclosure",
      level: "Intermediate",
      summary: "details and summary are excellent for simple FAQ and help interfaces.",
      metaDescription:
        "details and summary give you an accessible FAQ or help panel with no JavaScript, no ARIA wiring and working keyboard support out of the box.",
    },
    {
      slug: "use-landmarks",
      title: "Use landmark elements",
      level: "Beginner",
      summary: "Use header, nav, main, aside, and footer so users and assistive tech can jump around quickly.",
    },
    {
      slug: "write-alt-text-by-purpose",
      title: "Write alt text by purpose",
      level: "Beginner",
      summary: "Describe useful images and leave decorative images empty so screen readers get the right signal.",
    },
    {
      slug: "connect-errors-to-fields",
      title: "Connect errors to fields",
      level: "Intermediate",
      summary: "Use aria-describedby so validation messages are announced with the input they explain.",
    },
    {
      slug: "use-native-input-types",
      title: "Use native input types",
      level: "Beginner",
      summary: "Use email, url, number, date, and search inputs to get better keyboards and validation for free.",
    },
  ],
};

const proTipDetails = {
  "lazy-load-below-fold-media": {
    why: [
      "Images and embeds below the first screen compete with visible content for bandwidth. Deferring them lets the browser prioritize the hero, text, and styles needed for the initial view.",
      "Native loading=\"lazy\" works without a JavaScript observer and starts fetching media as it approaches the viewport. Set width and height or an aspect ratio so the reserved space prevents layout shifts.",
      "Do not lazy-load the LCP image or other content visible immediately on arrival. Keep that asset eager, and use fetchPriority=\"high\" only when it is truly the page's main image.",
    ],
    code: `// Below-the-fold image: defer the request and reserve its space.
<img
  src="/images/gallery-detail.webp"
  alt="Close-up of the product stitching"
  width="1200"
  height="800"
  loading="lazy"
  decoding="async"
/>

// Keep the visible hero image eager instead:
<img src="/images/hero.webp" alt="Product on a desk" width="1600" height="900" fetchPriority="high" />`,
    mistake: {
      wrong: `<img src="/images/hero.webp" alt="Product" loading="lazy" />`,
      right: `<img src="/images/hero.webp" alt="Product" width="1600" height="900" fetchPriority="high" />`,
    },
    platformTips: [
      "Next.js: next/image is lazy-loaded by default when it is below the fold; use priority or preload only for the actual LCP image, according to your installed Next.js version.",
      "HTML embeds: Add loading=\"lazy\" to offscreen iframes, and give the iframe a title plus explicit dimensions.",
      "Performance checks: Confirm the hero request starts promptly and below-fold assets wait until near the viewport in the Network panel; compare LCP and layout shift in field data.",
    ],
  },
  "use-promise-allsettled-for-batches": {
    why: [
      "Promise.all rejects as soon as one operation fails, which can hide the outcomes of the rest of a batch. Promise.allSettled waits for every operation and returns an outcome for each input.",
      "That makes it useful for independent work such as uploading several files: show successful results while identifying the specific files that need another attempt.",
      "All operations still start together. For large batches, add a concurrency limit, cancellation, and an explicit retry policy rather than creating an unbounded number of requests.",
    ],
    code: `const results = await Promise.allSettled(
  files.map((file) => uploadFile(file)),
);

const uploaded = [];
const failed = [];

results.forEach((result, index) => {
  if (result.status === "fulfilled") {
    uploaded.push(result.value);
  } else {
    failed.push({ file: files[index], error: result.reason });
  }
});

showUploadedFiles(uploaded);
showRetryOptions(failed);`,
    mistake: {
      wrong: `const uploaded = await Promise.all(files.map(uploadFile));`,
      right: `const outcomes = await Promise.allSettled(files.map(uploadFile));
const uploaded = outcomes.filter((item) => item.status === "fulfilled");
const failed = outcomes.filter((item) => item.status === "rejected");`,
    },
    platformTips: [
      "Browser uploads: Keep each result associated with its original file so error and retry messages identify the right item.",
      "Node.js jobs: Log rejected reasons with a safe job or file identifier; avoid logging sensitive payloads or credentials.",
      "Large batches: Combine allSettled with a worker pool or queue to cap concurrency, and retry only transient failures with backoff.",
    ],
  },
  "layer-z-index-with-tokens": {
    why: [
      "Arbitrary z-index values accumulate as components are added, making it hard to predict which header, menu, or dialog should appear on top.",
      "A short named scale documents the intended order once and lets components share the same layering rules across the application.",
      "A large z-index cannot escape its stacking context. Properties such as transform, opacity, filter, and isolation can create one, so place global overlays in a root-level portal when they must cover the whole page.",
    ],
    code: `:root {
  --z-base: 0;
  --z-sticky: 10;
  --z-dropdown: 20;
  --z-overlay: 30;
  --z-modal: 40;
  --z-toast: 50;
}

.site-header { z-index: var(--z-sticky); }
.menu { z-index: var(--z-dropdown); }
.backdrop { z-index: var(--z-overlay); }
.dialog { z-index: var(--z-modal); }
.toast-region { z-index: var(--z-toast); }`,
    mistake: {
      wrong: `.menu { z-index: 999999; }`,
      right: `.menu { z-index: var(--z-dropdown); }`,
    },
    platformTips: [
      "CSS: Keep the tokens in a global layer or design-system file and use the same names in every component.",
      "React dialogs: Render app-wide modals and toast regions through a portal near document.body to avoid nested stacking contexts.",
      "Debugging: Inspect the element and its ancestors for transform, opacity, filter, or isolation when the expected z-index order does not work.",
    ],
  },
  "generatestaticparams-dynamic-routes": {
    why: [
      "Dynamic routes are flexible, but if every slug waits for a server request before rendering, your first byte gets slower and crawlers see less stable output.",
      "Use generateStaticParams when you already know the important slugs at build time: blog posts, product pages, docs, landing pages, and category archives.",
      "Keep this paired with a sensible fallback strategy for content that changes often, so new pages can still appear without a full rebuild when your app needs that behavior.",
    ],
    code: `// app/blog/[slug]/page.jsx
export async function generateStaticParams() {
  const posts = await getPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogPost({ params }) {
  const post = await getPostBySlug(params.slug);
  return <Article post={post} />;
}`,
    platformTips: [
      "Next.js: Use this in App Router dynamic segments like app/blog/[slug]/page.jsx.",
      "Sanity or CMS: Query only slug fields here, not the full document body.",
      "Vercel: Pair with revalidate or webhook-triggered deploys for fresh editorial content.",
    ],
  },
  "next-image-heavy-lifting": {
    why: [
      "Manual image tags usually miss a detail: responsive sizes, lazy loading, width and height, or modern format delivery.",
      "next/image gives the browser predictable dimensions and lets the framework generate smaller assets for the device actually viewing the page.",
      "The biggest win comes from writing accurate sizes, because that tells the browser which generated image is worth downloading.",
    ],
    code: `import Image from "next/image";

export function ProductHero({ product }) {
  return (
    <Image
      src={product.image}
      alt={product.name}
      width={1200}
      height={800}
      priority
      sizes="(max-width: 768px) 100vw, 50vw"
      className="h-auto w-full object-cover"
    />
  );
}`,
    platformTips: [
      "Next.js: Use priority only for above-the-fold hero images.",
      "Shopify or CMS: Store clear alt text with the asset, not inside the component.",
      "WordPress: Prefer optimized source uploads before Next.js generates variants.",
    ],
  },
  "server-components-first": {
    why: [
      "Client components ship JavaScript to the browser. Server Components do not, which makes them a better default for layouts, lists, article pages, and fetched content.",
      "The clean pattern is to keep the page shell server-rendered and isolate only the interactive controls into small client islands.",
      "This reduces bundle size and prevents stateful code from spreading across areas that only need markup.",
    ],
    code: `// app/products/page.jsx
import FilterControls from "./FilterControls";

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <>
      <FilterControls />
      <ProductGrid products={products} />
    </>
  );
}`,
    platformTips: [
      "Next.js: Add 'use client' only in the file that owns browser interaction.",
      "React: Pass plain serializable props from server to client components.",
      "Analytics: Keep tracking buttons client-side, but keep article/product content server-side.",
    ],
  },
  "fetch-revalidate-cache": {
    why: [
      "Not every page needs live data on every request. Revalidation lets content stay fast while still updating on a predictable interval.",
      "Use short windows for pricing or dashboards, longer windows for blog posts, docs, and tool landing pages.",
      "This avoids rebuilding the entire site just because one data source changes.",
    ],
    code: `async function getPosts() {
  const res = await fetch("https://cms.example.com/posts", {
    next: { revalidate: 900 },
  });

  if (!res.ok) throw new Error("Unable to load posts");
  return res.json();
}`,
    platformTips: [
      "Next.js: Use revalidate on fetch calls, or export revalidate from the route.",
      "CMS: Use webhooks for urgent updates and timed revalidation for normal changes.",
      "SEO: Stable cached pages are usually better than slow fully dynamic pages.",
    ],
  },
  "state-close-to-interaction": {
    why: [
      "State that lives too high in the tree forces unrelated UI to rerender and makes components harder to reason about.",
      "Place state beside the button, input, modal, or tab that actually changes it. Lift it only when another component truly needs the value.",
      "This makes refactors easier because the behavior travels with the component.",
    ],
    code: `function FilterPanel() {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Filters
      </button>
      {open ? <FilterOptions /> : null}
    </section>
  );
}`,
    platformTips: [
      "React: Start local, then lift state when a sibling needs it.",
      "Next.js: Keep this inside small client components instead of making the whole page client-side.",
      "Forms: Use native form state or server actions when the state is only needed on submit.",
    ],
  },
  "memoize-expensive-work": {
    why: [
      "Memoization is useful when a calculation is expensive or when a stable reference prevents a costly child render.",
      "Using useMemo everywhere adds dependency noise and can hide simpler data-flow problems.",
      "Measure or at least identify the expensive operation before adding memoization.",
    ],
    code: `const visibleRows = useMemo(() => {
  return rows
    .filter((row) => row.status === activeStatus)
    .sort((a, b) => b.score - a.score);
}, [rows, activeStatus]);`,
    platformTips: [
      "React: Memoize filtered, sorted, or grouped lists when they are large.",
      "TanStack Table: Memoize column definitions so the table does not rebuild constantly.",
      "Next.js: Do heavy data shaping on the server when the browser does not need to own it.",
    ],
  },
  "split-client-islands": {
    why: [
      "A full page often becomes client-side because one dropdown or copy button needs JavaScript.",
      "Split that interactive part into a small island and leave the surrounding content as static server-rendered markup.",
      "You keep the UX interactive without paying a bundle cost for the whole page.",
    ],
    code: `// Server component
export default async function ArticlePage() {
  const article = await getArticle();

  return (
    <article>
      <ArticleBody article={article} />
      <ShareButton title={article.title} />
    </article>
  );
}`,
    platformTips: [
      "Next.js: Put 'use client' in ShareButton.jsx, not ArticlePage.jsx.",
      "Astro: This is the same idea as hydrating only the component that needs interaction.",
      "Marketing pages: Keep hero copy and sections static; hydrate calculators or forms only.",
    ],
  },
  "composition-over-prop-tunnels": {
    why: [
      "Long prop tunnels make parent components know too much about deeply nested UI.",
      "Composition lets the parent provide structure while children own their own details.",
      "This is cleaner for dashboards, modals, cards, and reusable page sections.",
    ],
    code: `function SettingsLayout({ sidebar, children }) {
  return (
    <div className="settings-grid">
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}`,
    platformTips: [
      "React: Use children and named slots before reaching for context.",
      "Design systems: Slots keep components flexible without dozens of boolean props.",
      "Next.js layouts: Compose route sections with layout.jsx instead of forwarding page props everywhere.",
    ],
  },
  "abort-stale-fetch-requests": {
    why: [
      "Search boxes, filters, and tabs can fire several requests quickly. Without cancellation, an older response can arrive last and overwrite newer UI.",
      "AbortController lets you tell the browser that the previous request no longer matters.",
      "This keeps fast interfaces honest: the rendered result matches the latest user intent, not whichever network request finished last.",
    ],
    code: `let activeController;

async function loadResults(query) {
  activeController?.abort();
  activeController = new AbortController();

  const response = await fetch(\`/api/search?q=\${encodeURIComponent(query)}\`, {
    signal: activeController.signal,
  });

  return response.json();
}`,
    platformTips: [
      "JavaScript: Use AbortController with fetch for cancellable requests.",
      "React: Create a controller inside useEffect and abort it in the cleanup.",
      "Next.js: Use this in client components for live search, filters, and dashboards.",
    ],
  },
  "use-urlsearchparams-for-query-strings": {
    why: [
      "Manual query strings break easily when values contain spaces, ampersands, or optional filters.",
      "URLSearchParams handles encoding, appending, replacing, and reading values with a native API.",
      "It also makes shared URLs clearer for search pages, filters, and analytics links.",
    ],
    code: `const params = new URLSearchParams();
params.set("topic", "JavaScript");
params.set("level", "Intermediate");

const href = \`/pro-tips?\${params.toString()}\`;`,
    platformTips: [
      "JavaScript: Use URLSearchParams instead of hand-built '?a=' strings.",
      "Next.js: Pair it with useSearchParams for client-side filter UI.",
      "SEO: Keep important filtered pages on clean routes when they deserve indexing.",
    ],
  },
  "prefer-delegated-events": {
    why: [
      "A grid with hundreds of buttons does not need hundreds of event listeners when the behavior is shared.",
      "Event delegation lets a parent listen once and inspect which child triggered the event.",
      "This is useful for tables, menus, generated lists, and CMS-rendered content.",
    ],
    code: `document.querySelector("[data-actions]").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  runAction(button.dataset.action);
});`,
    platformTips: [
      "JavaScript: Use closest() to find the actionable child.",
      "WordPress: Helpful when markup comes from blocks or shortcodes.",
      "React: Usually use component handlers, but delegation still helps for raw HTML islands.",
    ],
  },
  "keep-modules-side-effect-light": {
    why: [
      "Imports should be boring. If importing a module starts timers, reads the DOM, or sends analytics, it becomes harder to test and split.",
      "Keep modules focused on exported values and functions. Run startup work explicitly from the place that owns it.",
      "This makes bundling, lazy loading, and server/client boundaries easier to reason about.",
    ],
    code: `// analytics.js
export function initAnalytics() {
  window.analytics?.load();
}

// app.js
import { initAnalytics } from "./analytics";

initAnalytics();`,
    platformTips: [
      "JavaScript: Avoid top-level DOM reads in shared modules.",
      "Next.js: Keep browser-only startup code inside client components or effects.",
      "Testing: Side-effect-light modules are easier to import in unit tests.",
    ],
  },
  "clamp-fluid-spacing": {
    why: [
      "Fixed spacing often feels cramped on mobile and oversized on desktop. clamp gives you a minimum, a preferred fluid value, and a maximum.",
      "Use it for section padding, hero headings, and gaps where the space should breathe with the viewport.",
      "Keep the bounds intentional so the design does not balloon on very large screens.",
    ],
    code: `.hero {
  padding-block: clamp(4rem, 8vw, 8rem);
}

.hero-title {
  font-size: clamp(3rem, 8vw, 7rem);
  line-height: 0.92;
}`,
    platformTips: [
      "Tailwind: Use arbitrary values like py-[clamp(4rem,8vw,8rem)].",
      "Webflow: Add clamp values in custom CSS for hero and section wrappers.",
      "WordPress themes: Use clamp in theme.json custom properties for consistent spacing.",
    ],
  },
  "reserve-dimensions-before-polish": {
    why: [
      "Layout shift usually starts before visual polish: images without dimensions, grids without stable tracks, and embeds without aspect ratios.",
      "Reserve the space first, then make it beautiful. Users should not lose their reading position because an image finally loaded.",
      "This is especially important for product cards, blog thumbnails, ad slots, and dashboards.",
    ],
    code: `.media-frame {
  aspect-ratio: 16 / 9;
  overflow: hidden;
}

.media-frame > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}`,
    platformTips: [
      "Next.js: Always provide width and height to Image.",
      "Shopify: Reserve product image ratios so collection grids do not jump.",
      "WordPress: Add width/height attributes or aspect-ratio wrappers for custom blocks.",
    ],
  },
  "container-queries-for-cards": {
    why: [
      "Viewport breakpoints are not enough when the same card appears in a sidebar, grid, modal, and dashboard.",
      "Container queries let the component respond to its own available space.",
      "This keeps reusable components from needing one-off parent classes everywhere.",
    ],
    code: `.product-card {
  container-type: inline-size;
}

@container (min-width: 420px) {
  .product-card__body {
    display: grid;
    grid-template-columns: 120px 1fr;
  }
}`,
    platformTips: [
      "CSS: Use container-type on the component wrapper.",
      "React: Great for reusable cards in multiple layouts.",
      "No-code builders: Use custom CSS when built-in breakpoints cannot handle nested layouts.",
    ],
  },
  "animate-transform-opacity": {
    why: [
      "Animating width, height, top, or left can force layout recalculation on every frame. That gets rough in lists, dashboards, and repeated UI.",
      "Transform and opacity are easier for browsers to composite smoothly, so hover states, menus, sheets, and notification stacks feel cleaner.",
      "For production UI, animate the layer, not the document flow. Reserve the final space first, then move or fade the element inside it.",
    ],
    code: `.menu {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
  transition: opacity 180ms ease, transform 180ms ease;
}

.menu[data-open="true"] {
  opacity: 1;
  transform: translateY(0) scale(1);
}`,
    platformTips: [
      "Tailwind: Prefer transition-transform, translate-y, scale, and opacity classes.",
      "Framer Motion: Animate x/y/scale/opacity instead of layout dimensions when possible.",
      "Shopify or WordPress menus: Avoid animating max-height for large dropdowns; use opacity plus transform on a reserved panel.",
    ],
  },
  "escape-template-output": {
    why: [
      "WordPress themes often mix trusted admin content with user-generated content. Escaping at the template edge prevents unsafe HTML from leaking into the page.",
      "Sanitize when saving data, but still escape when printing it because templates are the final security boundary.",
      "Use the escaping function that matches the output context: HTML text, attribute, URL, or textarea.",
    ],
    code: `<h1><?php echo esc_html( get_the_title() ); ?></h1>
<a href="<?php echo esc_url( get_permalink() ); ?>">
  <?php echo esc_html__( 'Read more', 'theme' ); ?>
</a>`,
    platformTips: [
      "WordPress: esc_html, esc_attr, and esc_url solve different contexts.",
      "WooCommerce: Escape custom product meta before rendering it in templates.",
      "ACF: Treat field values as untrusted unless the field is intentionally rich text.",
    ],
  },
  "cache-expensive-queries": {
    why: [
      "Repeated custom queries can hit the database on every page view, even when the result changes only a few times per day.",
      "Transients let you cache the computed result and refresh it on a schedule or when content changes.",
      "Use this for popular posts, related products, taxonomy-heavy lists, and dashboard summaries.",
    ],
    code: `$cache_key = 'theme_popular_posts';
$posts = get_transient( $cache_key );

if ( false === $posts ) {
  $posts = new WP_Query([
    'posts_per_page' => 6,
    'meta_key' => 'views',
    'orderby' => 'meta_value_num',
  ]);

  set_transient( $cache_key, $posts, HOUR_IN_SECONDS );
}`,
    platformTips: [
      "WordPress: Clear transients when the related content is updated.",
      "WooCommerce: Cache product lookups, but avoid caching user-specific cart data.",
      "Managed hosting: Pair transients with object cache when Redis is available.",
    ],
  },
  "avoid-query-posts": {
    why: [
      "query_posts mutates the main query and can break pagination, conditional tags, and global post state.",
      "Use WP_Query for secondary loops or pre_get_posts when you need to adjust the main archive query.",
      "Reset post data after custom loops so template globals return to the expected post.",
    ],
    code: `$featured = new WP_Query([
  'posts_per_page' => 3,
  'category_name' => 'featured',
]);

while ( $featured->have_posts() ) {
  $featured->the_post();
  get_template_part( 'template-parts/card' );
}

wp_reset_postdata();`,
    platformTips: [
      "WordPress: Use pre_get_posts for archive-level changes.",
      "Themes: Use WP_Query for sidebars and featured sections.",
      "Plugins: Avoid changing the main query unless your plugin clearly owns the route.",
    ],
  },
  "load-assets-where-needed": {
    why: [
      "A script needed on one landing page should not slow down the entire site.",
      "Conditionally enqueue assets by page template, block presence, shortcode, or route.",
      "This keeps Core Web Vitals healthier and reduces conflicts between unrelated scripts.",
    ],
    code: `add_action( 'wp_enqueue_scripts', function () {
  if ( is_page_template( 'templates/calculator.php' ) ) {
    wp_enqueue_script(
      'calculator',
      get_theme_file_uri( 'assets/calculator.js' ),
      [],
      '1.0',
      true
    );
  }
});`,
    platformTips: [
      "WordPress: Use is_page, is_singular, or has_block checks before enqueueing.",
      "WooCommerce: Load checkout helpers only on checkout routes.",
      "Elementor: Disable unused widget assets where possible.",
    ],
  },
  "compress-images-before-deploy": {
    why: [
      "A visually small image can still be a huge file. The browser downloads bytes, not design intent.",
      "Compressing before deploy reduces LCP, bandwidth, CDN cost, and mobile wait time.",
      "The best workflow is repeatable: resize to display dimensions, convert to the right format, then compress.",
    ],
    code: `# Example target for a website hero
source: hero-export.png
resize: 1920px wide
convert: WebP
quality: 78-84
result: 1.2MB -> 156KB`,
    platformTips: [
      "Next.js: Optimize source images before handing them to next/image.",
      "WordPress: Do not upload 6000px camera exports for 1200px content slots.",
      "Shopify: Keep product images sharp, but compress lifestyle banners aggressively.",
    ],
  },
  "preload-critical-asset": {
    why: [
      "Preload tells the browser an asset is important before normal discovery would find it.",
      "Use it for one true critical asset, such as a hero image or primary font file. Too many preloads compete with each other.",
      "Wrong preloads can make performance worse by stealing bandwidth from CSS or route JavaScript.",
    ],
    code: `<link
  rel="preload"
  as="image"
  href="/images/home-hero.webp"
  imagesrcset="/images/home-hero.webp 1x, /images/home-hero@2x.webp 2x"
  imagesizes="100vw"
/>`,
    platformTips: [
      "Next.js: Use priority on the hero Image instead of manual preload in most cases.",
      "Fonts: Preload only the primary above-the-fold font weight.",
      "Performance audits: Remove preloads that are not used immediately.",
    ],
  },
  "measure-route-bundles": {
    why: [
      "A heavy dependency imported into a shared layout can silently affect every page.",
      "Measure bundles per route before optimizing tiny components. One charting library or editor can outweigh dozens of small UI files.",
      "Move heavy code into dynamic imports or route-specific components when it is not needed globally.",
    ],
    code: `import dynamic from "next/dynamic";

const ChartPanel = dynamic(() => import("./ChartPanel"), {
  ssr: false,
  loading: () => <p>Loading chart...</p>,
});`,
    platformTips: [
      "Next.js: Use @next/bundle-analyzer for route-level visibility.",
      "React dashboards: Dynamically import charts, editors, and maps.",
      "Marketing sites: Keep animation libraries out of the global layout if only one page needs them.",
    ],
  },
  "reserve-media-dimensions": {
    why: [
      "Images and embeds without reserved dimensions cause content to jump after loading.",
      "That layout shift hurts reading comfort and can affect Core Web Vitals.",
      "Reserve dimensions with width and height attributes, aspect-ratio CSS, or framework image components.",
    ],
    code: `<img
  src="/case-study.jpg"
  alt="Dashboard case study"
  width="1200"
  height="675"
  loading="lazy"
/>`,
    platformTips: [
      "HTML: Width and height attributes let browsers calculate aspect ratio early.",
      "Next.js: Image enforces dimensions unless using fill, where the parent must reserve space.",
      "Embeds: Wrap videos and maps in an aspect-ratio container.",
    ],
  },
  "real-buttons-for-actions": {
    why: [
      "Links and buttons have different jobs. Links navigate; buttons change state or submit actions.",
      "Using the right element improves keyboard behavior, screen reader expectations, and browser defaults.",
      "This also makes automated tests easier because the role matches the user intent.",
    ],
    code: `<button type="button" aria-expanded={open} onClick={toggleMenu}>
  Toggle filters
</button>

<a href="/pricing">
  View pricing
</a>`,
    platformTips: [
      "React: Use button for modal open, dropdown toggle, copy, save, and delete actions.",
      "Next.js: Use Link for route navigation, not for opening menus.",
      "Forms: Set type='button' for non-submit buttons inside forms.",
    ],
  },
  "label-every-form-field": {
    why: [
      "A placeholder is not a label. It disappears when users type and is often skipped by assistive technology.",
      "Labels improve accessibility, click targets, autofill, and test selectors.",
      "Use visible labels when possible, and sr-only labels only when the visual design truly needs it.",
    ],
    code: `<label htmlFor="email">Email address</label>
<input
  id="email"
  name="email"
  type="email"
  autoComplete="email"
/>`,
    platformTips: [
      "React: Use htmlFor, not for, because JSX reserves for as a keyword.",
      "Shopify forms: Keep labels even when theme placeholders are styled heavily.",
      "WordPress plugins: Audit generated forms for missing label relationships.",
    ],
  },
  "meaningful-heading-order": {
    why: [
      "Headings are document structure, not just font sizes.",
      "Skipping levels or using headings for visual emphasis makes pages harder to scan for users and search engines.",
      "Choose the heading level based on the section hierarchy, then style it however the design needs.",
    ],
    code: `<main>
  <h1>Image Optimization Guide</h1>
  <section>
    <h2>Compression Settings</h2>
    <h3>Quality Range</h3>
  </section>
</main>`,
    platformTips: [
      "HTML: One clear h1 per page is still a strong practical default.",
      "CMS editors: Do not choose h3 because it looks smaller; style the h2 instead.",
      "SEO: Headings should match search intent and page sections.",
    ],
  },
  "native-disclosure": {
    why: [
      "The details and summary elements give you accessible expand/collapse behavior without custom JavaScript.",
      "They are perfect for FAQs, documentation notes, settings help, and small support sections.",
      "Use custom state only when you need complex animation, analytics, or synchronized panels.",
    ],
    code: `<details>
  <summary>Can I upload multiple images?</summary>
  <p>Yes. Select multiple files and process them in one batch.</p>
</details>`,
    platformTips: [
      "HTML: details works without JavaScript and supports keyboard interaction.",
      "React: Use it for simple FAQs before building an accordion component.",
      "WordPress: Great for custom FAQ blocks when the design does not require complex state.",
    ],
  },
};

const enrichTip = (tip) => ({
  ...tip,
  ...(proTipDetails[tip.slug] || {}),
  why: proTipDetails[tip.slug]?.why || tip.why || [
    `${tip.summary} This matters because small implementation habits compound across every page, component, and handoff in a production codebase.`,
    "Use the pattern where the behavior is owned, keep the API small, and make the result easy for another developer to verify later.",
    "The goal is not clever code. The goal is predictable code that survives new content, new teammates, and real user traffic.",
  ],
  code: proTipDetails[tip.slug]?.code || tip.code || `// ${tip.title}
// Apply this pattern in the smallest file that owns the behavior.
const beforeShipping = [
  "Name the intent clearly",
  "Handle the empty or error state",
  "Keep the change easy to test",
];`,
  platformTips: proTipDetails[tip.slug]?.platformTips || tip.platformTips || [
    "Frameworks: Keep the pattern close to the route, component, or module that owns the behavior.",
    "CMS or builders: Make the rule reusable so editors do not need to remember implementation details.",
    "Production: Add a small check, test, or review note so the pattern does not regress quietly.",
  ],
});

export const getProTipCategory = (slug = "next-js") =>
  proTipCategories.find((category) => category.slug === slug) || proTipCategories[0];

export const getProTipsForCategory = (slug = "next-js") =>
  (proTips[getProTipCategory(slug).slug] || proTips["next-js"]).map(enrichTip);

export const getProTip = (topicSlug, tipSlug) =>
  getProTipsForCategory(topicSlug).find((tip) => tip.slug === tipSlug);
