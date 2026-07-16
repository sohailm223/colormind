export const FALLBACK_BLOG_POSTS = [
  {
    _id: "fallback-1",
    title: "Why Image Optimization Is Critical for Fast SEO Growth",
    slug: "why-image-optimization-is-critical-for-fast-seo-growth",
    excerpt:
      "Learn how optimized images improve page speed, rankings, and conversions without hurting design quality.",
    publishedAt: "2026-04-01T10:00:00.000Z",
    readingTime: 6,
    category: { title: "Performance", slug: "performance" },
    author: { name: "ColorMind Team" },
    featuredImage: {
      asset: { _ref: "fallback-image" },
      alt: "Laptop showing side-by-side optimized image result",
      url: "/optimizer-og.png",
    },
    toolPromo: {
      title: "Optimize Images",
      description: "Compress JPG, PNG, and WebP files in seconds.",
      buttonText: "Try Image Optimizer",
      buttonHref: "/tools/image-optimizer",
      image: { url: "/optimizer-og.png", alt: "Image optimizer preview" },
    },
    adSlot: {
      title: "Ad Space",
      description: "Use this slot for partner links, affiliate tools, or your own campaign card.",
      ctaText: "Add Campaign",
      ctaHref: "/tools",
    },
    body: [
      {
        _key: "b1",
        _type: "block",
        style: "h2",
        children: [{ _key: "b1c1", _type: "span", text: "Faster Website Speed" }],
      },
      {
        _key: "b2",
        _type: "block",
        style: "normal",
        children: [
          {
            _key: "b2c1",
            _type: "span",
            text: "Large images are one of the biggest causes of slow load time. Optimized assets reduce bytes transferred while preserving clarity for users.",
          },
        ],
      },
      {
        _key: "b3",
        _type: "block",
        style: "h2",
        children: [{ _key: "b3c1", _type: "span", text: "Better SEO Rankings" }],
      },
      {
        _key: "b4",
        _type: "block",
        style: "normal",
        children: [
          {
            _key: "b4c1",
            _type: "span",
            text: "Search engines prioritize fast pages. When your images are lighter, Core Web Vitals improve and rankings usually follow.",
          },
        ],
      },
      {
        _key: "b5",
        _type: "block",
        style: "h2",
        children: [{ _key: "b5c1", _type: "span", text: "Higher Conversions" }],
      },
      {
        _key: "b6",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "optimizerLink", _type: "link", href: "/tools/image-optimizer" },
          { _key: "performanceTipsLink", _type: "link", href: "/pro-tips/performance" },
        ],
        children: [
          {
            _key: "b6c1",
            _type: "span",
            text: "Fast pages reduce bounce and build trust. Start with the ",
          },
          {
            _key: "b6c2",
            _type: "span",
            text: "image optimizer",
            marks: ["optimizerLink"],
          },
          {
            _key: "b6c3",
            _type: "span",
            text: ", then review the ",
          },
          {
            _key: "b6c4",
            _type: "span",
            text: "performance pro tips",
            marks: ["performanceTipsLink"],
          },
          {
            _key: "b6c5",
            _type: "span",
            text: " for repeatable production checks.",
          },
        ],
      },
    ],
  },
  {
    _id: "fallback-2",
    title: "Best Image Formats for Web: JPG vs PNG vs WebP",
    slug: "best-image-formats-for-web-jpg-vs-png-vs-webp",
    excerpt:
      "Choose the right format for each use-case and avoid oversized assets that hurt UX and rankings.",
    publishedAt: "2026-03-25T09:00:00.000Z",
    readingTime: 5,
    category: { title: "Guides", slug: "guides" },
    author: { name: "ColorMind Team" },
    featuredImage: {
      asset: { _ref: "fallback-image" },
      alt: "Format comparison chart",
      url: "/og-main.png",
    },
    toolPromo: {
      title: "Convert Formats",
      description: "Batch convert images to JPG, PNG, or WebP in one click.",
      buttonText: "Open Optimizer",
      buttonHref: "/tools/image-optimizer",
      image: { url: "/og-main.png", alt: "Format conversion card" },
    },
    adSlot: {
      title: "Sponsored",
      description: "Promote a related product or service in this blog sidebar area.",
      ctaText: "Book This Spot",
      ctaHref: "/tools",
    },
    body: [
      {
        _key: "g1",
        _type: "block",
        style: "h2",
        children: [{ _key: "g1c1", _type: "span", text: "When to Use JPG" }],
      },
      {
        _key: "g2",
        _type: "block",
        style: "normal",
        children: [
          { _key: "g2c1", _type: "span", text: "JPG is ideal for photographs where file size matters most." },
        ],
      },
      {
        _key: "g3",
        _type: "block",
        style: "h2",
        children: [{ _key: "g3c1", _type: "span", text: "When to Use PNG" }],
      },
      {
        _key: "g4",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "converterLink", _type: "link", href: "/tools/image-converter/png-to-webp" },
          { _key: "resizerLink", _type: "link", href: "/tools/image-resizer" },
        ],
        children: [{ _key: "g4c1", _type: "span", text: "PNG is better for transparency and UI graphics." }],
      },
      {
        _key: "g5",
        _type: "block",
        style: "h2",
        children: [{ _key: "g5c1", _type: "span", text: "Build a Conversion Workflow" }],
      },
      {
        _key: "g6",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "converterLink", _type: "link", href: "/tools/image-converter/png-to-webp" },
          { _key: "resizerLink", _type: "link", href: "/tools/image-resizer" },
        ],
        children: [
          {
            _key: "g6c1",
            _type: "span",
            text: "Use the ",
          },
          {
            _key: "g6c2",
            _type: "span",
            text: "image converter",
            marks: ["converterLink"],
          },
          {
            _key: "g6c3",
            _type: "span",
            text: " when a source format is wrong for the web, then run the ",
          },
          {
            _key: "g6c4",
            _type: "span",
            text: "image resizer",
            marks: ["resizerLink"],
          },
          {
            _key: "g6c5",
            _type: "span",
            text: " when the layout needs exact dimensions.",
          },
        ],
      },
    ],
  },
  {
    _id: "fallback-3",
    title: "How to Build a Repeatable Creative Asset Pipeline",
    slug: "how-to-build-a-repeatable-creative-asset-pipeline",
    excerpt:
      "Standardize resizing, naming, and optimization so your design and dev teams ship faster.",
    publishedAt: "2026-03-20T09:00:00.000Z",
    readingTime: 7,
    category: { title: "Workflow", slug: "workflow" },
    author: { name: "ColorMind Team" },
    featuredImage: {
      asset: { _ref: "fallback-image" },
      alt: "Workflow dashboard mockup",
      url: "/body-bg.png",
    },
    toolPromo: {
      title: "Resize at Scale",
      description: "Generate social, ad, and website sizes from one source image.",
      buttonText: "Try Image Resizer",
      buttonHref: "/tools/image-resizer",
      image: { url: "/body-bg.png", alt: "Image resizer card" },
    },
    adSlot: {
      title: "Ad Space",
      description: "Keep this area for future monetization or in-house promotions.",
      ctaText: "Explore Tools",
      ctaHref: "/tools",
    },
    body: [
      {
        _key: "w1",
        _type: "block",
        style: "h2",
        children: [{ _key: "w1c1", _type: "span", text: "Define Output Standards" }],
      },
      {
        _key: "w2",
        _type: "block",
        style: "normal",
        children: [{ _key: "w2c1", _type: "span", text: "Create strict presets for every channel and campaign." }],
      },
      {
        _key: "w3",
        _type: "block",
        style: "h2",
        children: [{ _key: "w3c1", _type: "span", text: "Automate Compression" }],
      },
      {
        _key: "w4",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "filedropsLink", _type: "link", href: "/tools/filedrops" },
          { _key: "nextTipsLink", _type: "link", href: "/pro-tips/next-js" },
        ],
        children: [{ _key: "w4c1", _type: "span", text: "Run optimization before upload so teams publish faster." }],
      },
      {
        _key: "w5",
        _type: "block",
        style: "h2",
        children: [{ _key: "w5c1", _type: "span", text: "Share Final Assets Cleanly" }],
      },
      {
        _key: "w6",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "filedropsLink", _type: "link", href: "/tools/filedrops" },
          { _key: "nextTipsLink", _type: "link", href: "/pro-tips/next-js" },
        ],
        children: [
          {
            _key: "w6c1",
            _type: "span",
            text: "When assets are ready, use ",
          },
          {
            _key: "w6c2",
            _type: "span",
            text: "FileDrops",
            marks: ["filedropsLink"],
          },
          {
            _key: "w6c3",
            _type: "span",
            text: " for temporary client handoff and the ",
          },
          {
            _key: "w6c4",
            _type: "span",
            text: "Next.js pro tips",
            marks: ["nextTipsLink"],
          },
          {
            _key: "w6c5",
            _type: "span",
            text: " to keep delivery routes predictable.",
          },
        ],
      },
    ],
  },
  {
    _id: "fallback-4",
    title: "A Practical SEO Checklist for Tool Pages",
    slug: "practical-seo-checklist-for-tool-pages",
    excerpt:
      "Give utility pages clearer intent with focused metadata, schema, internal links, and crawlable supporting content.",
    publishedAt: "2026-04-08T10:00:00.000Z",
    readingTime: 6,
    category: { title: "SEO", slug: "seo" },
    author: { name: "ColorMind Team" },
    featuredImage: {
      asset: { _ref: "fallback-image" },
      alt: "SEO checklist beside a web tool dashboard",
      url: "/og-main.png",
    },
    toolPromo: {
      title: "Browse Tools",
      description: "Review live utility pages and compare their metadata patterns.",
      buttonText: "Open Tools",
      buttonHref: "/tools",
      image: { url: "/og-main.png", alt: "ColorMind tools directory" },
    },
    adSlot: {
      title: "SEO Workflow",
      description: "Use this space for audits, partner content, or internal product education.",
      ctaText: "View Tools",
      ctaHref: "/tools",
    },
    body: [
      {
        _key: "s1",
        _type: "block",
        style: "h2",
        children: [{ _key: "s1c1", _type: "span", text: "Start With Search Intent" }],
      },
      {
        _key: "s2",
        _type: "block",
        style: "normal",
        markDefs: [{ _key: "toolsLink", _type: "link", href: "/tools" }],
        children: [
          {
            _key: "s2c1",
            _type: "span",
            text: "Each tool page should answer one clear job: compress an image, resize an asset, convert a format, generate a password, or share a temporary file.",
          },
          {
            _key: "s2c2",
            _type: "span",
            text: " The tools directory helps crawlers understand that relationship.",
            marks: ["toolsLink"],
          },
        ],
      },
      {
        _key: "s3",
        _type: "block",
        style: "h2",
        children: [{ _key: "s3c1", _type: "span", text: "Add Helpful Supporting Links" }],
      },
      {
        _key: "s4",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "htmlTipsLink", _type: "link", href: "/pro-tips/html" },
          { _key: "optimizerLink", _type: "link", href: "/tools/image-optimizer" },
        ],
        children: [
          {
            _key: "s4c1",
            _type: "span",
            text: "Use contextual links from guides to tools and from tools back to relevant learning pages. The ",
          },
          {
            _key: "s4c2",
            _type: "span",
            text: "HTML pro tips",
            marks: ["htmlTipsLink"],
          },
          {
            _key: "s4c3",
            _type: "span",
            text: " and ",
          },
          {
            _key: "s4c4",
            _type: "span",
            text: "image optimizer",
            marks: ["optimizerLink"],
          },
          {
            _key: "s4c5",
            _type: "span",
            text: " are a good example pair.",
          },
        ],
      },
    ],
  },
  {
    _id: "fallback-5",
    title: "Best Free Developer Tools Online for Faster Websites",
    slug: "best-free-developer-tools-online-for-faster-websites",
    excerpt:
      "Compare an all-in-one web performance toolkit for compression, resizing, conversion, password generation, and temporary file sharing.",
    publishedAt: "2026-04-15T10:00:00.000Z",
    readingTime: 7,
    category: { title: "Tools", slug: "tools" },
    author: { name: "ColorMind Team" },
    featuredImage: {
      asset: { _ref: "fallback-image" },
      alt: "Grid of free developer tools for website speed optimization",
      url: "/og-main.png",
    },
    toolPromo: {
      title: "Free Developer Tools",
      description: "Open the ColorMind.space toolkit for image, security, and performance workflows.",
      buttonText: "Browse Tools",
      buttonHref: "/tools",
      image: { url: "/og-main.png", alt: "ColorMind.space tools directory" },
    },
    adSlot: {
      title: "Tool Roundup",
      description: "Use this article for comparison traffic and top-of-funnel discovery.",
      ctaText: "Explore Tools",
      ctaHref: "/tools",
    },
    body: [
      {
        _key: "r1",
        _type: "block",
        style: "h2",
        children: [{ _key: "r1c1", _type: "span", text: "What a Web Performance Toolkit Should Include" }],
      },
      {
        _key: "r2",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "toolsLink", _type: "link", href: "/tools" },
          { _key: "optimizerLink", _type: "link", href: "/tools/image-optimizer" },
        ],
        children: [
          { _key: "r2c1", _type: "span", text: "The best free developer tools online should cover image compression, resizing, conversion, secure password generation, and file handoff without forcing a signup. Start with the " },
          { _key: "r2c2", _type: "span", text: "tools directory", marks: ["toolsLink"] },
          { _key: "r2c3", _type: "span", text: " or jump straight into the " },
          { _key: "r2c4", _type: "span", text: "image optimizer", marks: ["optimizerLink"] },
          { _key: "r2c5", _type: "span", text: " when page weight is the problem." },
        ],
      },
      {
        _key: "r3",
        _type: "block",
        style: "h2",
        children: [{ _key: "r3c1", _type: "span", text: "No Signup Tools for Web Developers" }],
      },
      {
        _key: "r4",
        _type: "block",
        style: "normal",
        markDefs: [
          { _key: "resizerLink", _type: "link", href: "/tools/image-resizer" },
          { _key: "passwordLink", _type: "link", href: "/tools/password-generator" },
        ],
        children: [
          { _key: "r4c1", _type: "span", text: "For website speed optimization tools, pair the " },
          { _key: "r4c2", _type: "span", text: "image resizer", marks: ["resizerLink"] },
          { _key: "r4c3", _type: "span", text: " with compression so images are not larger than the layout needs. For account setup and API work, use the " },
          { _key: "r4c4", _type: "span", text: "secure password generator", marks: ["passwordLink"] },
          { _key: "r4c5", _type: "span", text: " instead of reusing weak passwords." },
        ],
      },
    ],
  },
  {
    _id: "fallback-6",
    title: "CSS Gradient Generator With Code Export: What to Build",
    slug: "css-gradient-generator-with-code-export",
    excerpt:
      "Plan a practical CSS gradient generator with live preview, color stop controls, readable contrast, and copy-ready CSS output.",
    publishedAt: "2026-04-18T10:00:00.000Z",
    readingTime: 5,
    category: { title: "CSS", slug: "css" },
    author: { name: "ColorMind Team" },
    featuredImage: {
      asset: { _ref: "fallback-image" },
      alt: "CSS gradient generator interface with color stops",
      url: "/body-bg.png",
    },
    toolPromo: {
      title: "CSS Pro Tips",
      description: "Learn the layout, color, and export rules behind better CSS tools.",
      buttonText: "Read CSS Tips",
      buttonHref: "/pro-tips/css",
      image: { url: "/body-bg.png", alt: "CSS gradient preview" },
    },
    adSlot: {
      title: "Design Tools",
      description: "Use this space for future generator launches or related design utilities.",
      ctaText: "View CSS Tips",
      ctaHref: "/pro-tips/css",
    },
    body: [
      {
        _key: "csg1",
        _type: "block",
        style: "h2",
        children: [{ _key: "csg1c1", _type: "span", text: "Start With a Real Preview" }],
      },
      {
        _key: "csg2",
        _type: "block",
        style: "normal",
        children: [
          {
            _key: "csg2c1",
            _type: "span",
            text: "A CSS gradient generator should show the actual background, direction, color stops, and contrast risks before a user copies anything.",
          },
        ],
      },
      {
        _key: "csg3",
        _type: "block",
        style: "h2",
        children: [{ _key: "csg3c1", _type: "span", text: "Export Clean CSS Code" }],
      },
      {
        _key: "csg4",
        _type: "block",
        style: "normal",
        markDefs: [{ _key: "cssTipLink", _type: "link", href: "/pro-tips/css/css-gradient-generator-code-export" }],
        children: [
          { _key: "csg4c1", _type: "span", text: "The export should be readable, portable, and easy to paste into a component or stylesheet. The " },
          { _key: "csg4c2", _type: "span", text: "CSS gradient generator pro tip", marks: ["cssTipLink"] },
          { _key: "csg4c3", _type: "span", text: " shows a compact code pattern." },
        ],
      },
    ],
  },
];
