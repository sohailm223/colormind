/*
 * Metadata for articles whose body lives in this repo as a React component
 * (see content/blog/index.js) rather than in Sanity.
 *
 * Kept free of JSX so server code — the blog service, the sitemap — can read it
 * without importing article components. When Sanity returns nothing for one of
 * these slugs, the blog falls back to this record, so a coded article is
 * reachable even on a deployment where the CMS is not configured.
 *
 * Each record also carries the article's `faqs`, which the article component
 * imports: the page prints them in the accordion and the same text is emitted as
 * FAQPage structured data, from one source.
 */

export const CODED_POST_META = {
  "color-of-the-month-harvest-earth-october-2026": {
    title: "Color of the Month: Harvest Earth — October 2026",
    slug: "color-of-the-month-harvest-earth-october-2026",
    excerpt:
      "An autumn-inspired palette of Forest Olive, Burnt Terracotta, Harvest Gold, Warm Cream, and Deep Cocoa—with practical ideas for using each HEX value in web, brand, interior, and packaging design.",
    publishedAt: "2026-10-30T09:00:00.000Z",
    readingTime: 8,
    selectedTool: "color-palette",
    featuredImage: {
      url: "/harvest-earth-palette.svg",
      alt: "Harvest Earth autumn palette illustration with five color swatches.",
    },
    category: { title: "Color & Design", slug: "color-design" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "autumn color palette",
      metaDescription:
        "Explore Harvest Earth, PixHolm’s October 2026 color palette. Get five HEX codes and practical ways to use earthy autumn colors in web, brand, interior, and packaging design.",
      tags: ["Harvest Earth palette", "autumn color palette", "earthy colors", "color combinations"],
    },
  },

  "best-free-developer-tools-online-for-faster-websites": {
    title: "The Best Free Developer Tools Online for Faster Websites",
    slug: "best-free-developer-tools-online-for-faster-websites",
    excerpt:
      "Ten free tools that cover the four things that actually make a site faster — image weight, dimensions, first paint and stability — and the order to run them in.",
    publishedAt: "2026-09-16T09:00:00.000Z",
    readingTime: 7,
    selectedTool: "image-optimizer",
    featuredImage: { url: "/1.webp", alt: "Image optimization workflow illustration" },
    category: { title: "Website Performance", slug: "website-performance" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "best free developer tools online",
      metaDescription:
        "A practical set of free browser tools for faster websites, what each one does, its limits, and a 20-minute workflow for measurable page improvements.",
      tags: ["free developer tools", "website speed", "image optimization", "web performance"],
    },
    faqs: [
      {
        question: "Are these tools really free, or is there a paid tier?",
        answer:
          "All ten are free to use, with no account, no watermark and no export limit. Only the Vault and the FileDrops dashboard ask you to sign in, and only when you want something kept between visits.",
      },
      {
        question: "Do my files get uploaded?",
        answer:
          "It depends on the tool. Colour tools, the resizer, the diff checker and password generation run entirely in your browser — nothing is uploaded. The encoder tools (optimizer, converter and downloader) process the file on the server, in memory, and return the result without storing it.",
      },
      {
        question: "Which tool should I open first?",
        answer:
          "The Image Optimizer, on the heaviest image on your slowest page. Images are usually the largest asset on a page and the easiest to reduce without touching the design or the copy.",
      },
      {
        question: "Will optimizing images improve my ranking?",
        answer:
          "It improves what Google measures — how fast the largest element arrives and how stable the layout is — which is part of its page-experience signals. It is a threshold you clear, not a substitute for a better answer.",
      },
      {
        question: "What can these tools not fix?",
        answer:
          "JavaScript weight, server response time and hosting. They optimize the files you ship; caching, code splitting and a CDN are separate decisions.",
      },
    ],
  },

  "best-image-formats-for-web-jpg-vs-png-vs-webp": {
    title: "The Best Image Formats for the Web: JPG vs PNG vs WebP",
    slug: "best-image-formats-for-web-jpg-vs-png-vs-webp",
    excerpt:
      "Which format to publish for photographs, screenshots, logos and animation — plus the rules for WebP, AVIF, GIF and SVG, and the one decision that matters more than the format.",
    publishedAt: "2026-09-09T09:00:00.000Z",
    readingTime: 7,
    selectedTool: "image-converter",
    featuredImage: { url: "/4.webp", alt: "Image format conversion illustration" },
    category: { title: "Image Optimization", slug: "image-optimization" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "best image formats for web",
      metaDescription:
        "JPG, PNG, WebP, AVIF, GIF or SVG? Learn when transparency and animation matter, which format suits each asset, and how to convert and compare a file.",
      tags: ["image formats", "webp", "avif", "png vs jpg"],
    },
    faqs: [
      {
        question: "Is WebP better than JPG and PNG?",
        answer:
          "For most web images, yes. WebP has both lossy and lossless modes, supports transparency, and is supported by every current browser. Keep your PNG or JPEG as the editing master and publish the WebP.",
      },
      {
        question: "When should I still use PNG?",
        answer:
          "When you need exact pixels or transparency in a format something else insists on — screenshots, UI captures, print workflows, or a platform that refuses WebP. For browser-rendered images, WebP is the better output.",
      },
      {
        question: "Does WebP keep transparency?",
        answer:
          "Yes, including soft and partially transparent edges. It is a direct replacement for most transparent PNG logos and icons.",
      },
      {
        question: "Should I use AVIF instead?",
        answer:
          "AVIF can be smaller than WebP at the same quality, especially on large photographs, but encoding is slower and support is narrower. Serving AVIF with a WebP or JPEG fallback in a picture element is the usual compromise.",
      },
      {
        question: "What about GIF?",
        answer:
          "GIF survives because it animates everywhere, but it is limited to 256 colours per frame and gets large quickly. A short video file, or an animated WebP, is almost always smaller and better looking.",
      },
      {
        question: "Can I convert images without uploading them?",
        answer:
          "The converter on this site processes files on the server in memory and returns the result without storing it — up to 24 MB per file and 10 files at a time. The resizer, which only changes dimensions, runs entirely in your browser.",
      },
    ],
  },

  "how-to-build-a-repeatable-creative-asset-pipeline": {
    title: "How to Build a Repeatable Creative Asset Pipeline",
    slug: "how-to-build-a-repeatable-creative-asset-pipeline",
    excerpt:
      "The seven steps that turn a pile of exports into a process anyone on the team can run: masters, naming, resize before compress, convert last, deliver on a link that expires.",
    publishedAt: "2026-09-02T09:00:00.000Z",
    readingTime: 8,
    selectedTool: "image-resizer",
    featuredImage: { url: "/2.webp", alt: "Image resizing workflow illustration" },
    category: { title: "Image Optimization", slug: "image-optimization" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "creative asset pipeline",
      metaDescription:
        "Seven steps for a repeatable creative asset pipeline: plan, keep a master, name files, resize, compress, convert and deliver through expiring links.",
      tags: ["asset pipeline", "workflow", "image resizing", "file sharing"],
    },
    faqs: [
      {
        question: "What is a creative asset pipeline?",
        answer:
          "The written order of decisions for an asset batch — what size it renders at, what format it publishes in, how it is named, how it is compressed and how it is delivered — so the same inputs produce the same outputs whoever runs it.",
      },
      {
        question: "Why resize before compressing?",
        answer:
          "Compression reduces the cost of each pixel; resizing removes pixels that would never be displayed. Compressing first means encoding pixels you then discard, and re-encoding everything that stays.",
      },
      {
        question: "Should I keep the original master files?",
        answer:
          "Always. Keep one master per asset — the camera file, the design export, the vector — and generate every published size from it. Never export from a previous export; lossy formats degrade a little on every save.",
      },
      {
        question: "What is the best way to hand off a finished batch?",
        answer:
          "A drop link that expires on its own, with a six-digit key for the recipient, rather than a permanent shared folder that quietly becomes the archive. FileDrops issues both the link and the key.",
      },
      {
        question: "Does resizing upload my images?",
        answer:
          "No. The Image Resizer works on your device with the Canvas API, so nothing leaves the tab. The encoder tools run on the server in memory and return the result without storing it.",
      },
    ],
  },

  "practical-seo-checklist-for-tool-pages": {
    title: "A Practical SEO Checklist for Tool Pages",
    slug: "practical-seo-checklist-for-tool-pages",
    excerpt:
      "Tool pages are short, they overlap with each other, and the interesting part produces no text. Here is the checklist that fixes all three, in the order worth doing it.",
    publishedAt: "2026-08-19T09:00:00.000Z",
    readingTime: 8,
    selectedTool: "code-diff-checker",
    featuredImage: { url: "/7.webp", alt: "Code diff review illustration" },
    category: { title: "SEO & AI Search", slug: "seo-and-ai-search" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "seo checklist for tool pages",
      metaDescription:
        "A 12-point SEO checklist for tool pages: target one search intent, write useful copy, add internal links, validate schema and keep the sitemap accurate.",
      tags: ["technical seo", "tool pages", "internal linking", "structured data"],
    },
    faqs: [
      {
        question: "How long should a tool page be?",
        answer:
          "Long enough to answer what the tool does, what its limits are, how to use it, what to watch out for and what to do next. That is usually a few hundred useful words, not a keyword-filled thousand.",
      },
      {
        question: "Should two similar tools have separate pages?",
        answer:
          "Yes, if the intent is genuinely different — png-to-jpg and png-to-webp are two searches and deserve two pages. If the pages end up saying the same thing, merge them instead of letting them compete.",
      },
      {
        question: "Does structured data improve rankings?",
        answer:
          "Not directly. It helps search engines understand the page and can change how a result is presented, which is worth having. Only mark up questions and answers that are visible on the page.",
      },
      {
        question: "How many internal links should a tool page have?",
        answer:
          "Enough that a visitor never has to go back to the menu: the next step in the same job, the guide about that job, and one or two siblings in the same family.",
      },
      {
        question: "How do I know whether my pages got indexed?",
        answer:
          "Check a fortnight after launch rather than the day after, and look at whether established pages link to the new ones. New tool pages often need one internal link before they are crawled.",
      },
    ],
  },

  "why-image-optimization-is-critical-for-fast-seo-growth": {
    title: "Why Image Optimization Is Critical for Fast SEO Growth",
    slug: "why-image-optimization-is-critical-for-fast-seo-growth",
    excerpt:
      "Images are usually the heaviest asset on a page and the easiest to reduce. Here is how that weight reaches the numbers Google measures, and the order to fix it in.",
    publishedAt: "2026-08-11T09:00:00.000Z",
    readingTime: 7,
    selectedTool: "image-optimizer",
    featuredImage: { url: "/1.webp", alt: "Image optimization performance illustration" },
    category: { title: "Website Performance", slug: "website-performance" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "image optimization seo",
      metaDescription:
        "How image weight affects Largest Contentful Paint and layout stability, the order to resize, compress and convert, and common mistakes that undo the gains.",
      tags: ["image optimization", "core web vitals", "lcp", "page speed"],
    },
    faqs: [
      {
        question: "Is image optimization really an SEO issue?",
        answer:
          "It is a page-experience issue that search engines measure. Image weight decides when the largest element renders and whether the layout moves as media loads, which are two of the three Core Web Vitals.",
      },
      {
        question: "What is a good Largest Contentful Paint?",
        answer:
          "2.5 seconds or less as measured in the field. Above 4 seconds is considered poor. The largest image on the page is very often the LCP element.",
      },
      {
        question: "Should I convert everything to WebP?",
        answer:
          "For browser-rendered images, usually yes — keep the PNG or JPEG as your editing master and publish the WebP. Check what the destination accepts before converting a whole set.",
      },
      {
        question: "Does compressing images hurt quality?",
        answer:
          "Only if you overdo it. Judge the result at the size the image is displayed at, not zoomed in: if the difference is invisible there, the smaller file is the right one.",
      },
      {
        question: "Should the hero image be lazy-loaded?",
        answer:
          "No. Lazy-loading the element you want to paint first delays exactly the thing you are trying to speed up. Lazy-load images below the fold instead.",
      },
    ],
  },

  "png-to-webp-how-much-smaller": {
    title: "PNG to WebP: How Much Smaller Are the Files, Really?",
    slug: "png-to-webp-how-much-smaller",
    excerpt:
      "A practical look at the size difference between PNG and WebP, when the swap is worth it, and how to convert without losing the transparency you need.",
    publishedAt: "2026-01-18T09:00:00.000Z",
    readingTime: 6,
    selectedTool: "image-converter",
    category: { title: "Image Optimization", slug: "image-optimization" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "png to webp",
      metaDescription:
        "See how much smaller WebP files are than PNG, when converting helps, and how to convert PNG to WebP in three steps.",
      tags: ["image optimization", "webp", "core web vitals"],
    },
  },

  "send-large-files-online-free": {
    title: "How to Send Large Files Online for Free Without Email Attachments",
    slug: "send-large-files-online-free",
    excerpt:
      "Email rejecting a video, photo batch, or ZIP? Compare easy ways to send large files online for free and learn when a temporary FileDrops link is a good fit.",
    publishedAt: "2026-11-23T09:00:00.000Z",
    readingTime: 7,
    selectedTool: "filedrops",
    category: { title: "File Sharing", slug: "file-sharing" },
    author: { name: "PixHolm Team" },
    seo: {
      focusKeyword: "send large files online for free",
      metaDescription:
        "Learn how to send large files online for free when email attachments are too big. Compare temporary transfer links with cloud storage, then share a FileDrops link in minutes.",
      tags: ["send large files online for free", "large file transfer", "file sharing", "email attachment limit", "temporary download link"],
    },
    faqs: [
      {
        question: "How can I send large files online for free?",
        answer:
          "Use a file transfer service that creates a temporary download link. With PixHolm FileDrops, you can add files, choose an expiry, upload them, then share the link or six-digit receive key. The current limit is 5 GB per file and 10 GB per drop.",
      },
      {
        question: "How do I send a 5 GB file without email?",
        answer:
          "Email the recipient a download link instead of attaching the file. FileDrops supports files up to 5 GB each and uploads large files in 4 MB parts. Upload time still depends on your connection and the file size.",
      },
      {
        question: "Does the recipient need an account?",
        answer:
          "No account is required to create or download a FileDrops transfer. The recipient can open the shared link or enter its six-digit receive key.",
      },
      {
        question: "How long does a FileDrops download link work?",
        answer:
          "You can choose an expiry of one, five, or seven days. A drop also stops working after three downloads, whichever happens first.",
      },
      {
        question: "Is a temporary file transfer link safe for sensitive files?",
        answer:
          "Treat a link as accessible to anyone you share it with, and share it only with the intended recipient. Avoid sending passwords, private keys, or highly sensitive personal information through a temporary link. Keep a separate backup of important files.",
      },
      {
        question: "Is FileDrops cloud storage?",
        answer:
          "No. FileDrops is for temporary file transfers, not long-term storage or backup. Use cloud storage when collaborators need ongoing access, shared editing, or version history.",
      },
    ],
  },
};

export const getCodedPostMeta = (slug) => CODED_POST_META[slug] || null;

/*
 * Slugs this repo used to publish, mapped to where the article lives now.
 * The blog route checks the CMS first and only follows one of these when the
 * CMS has nothing for the old slug, so a published record always wins.
 */
export const CODED_SLUG_REDIRECTS = {
  "why-image-optimization-is-critical-for-modern-websites":
    "why-image-optimization-is-critical-for-fast-seo-growth",
};

export const getCodedSlugRedirect = (slug) => CODED_SLUG_REDIRECTS[slug] || null;
