import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  Clock3,
  Code2,
  Copy,
  Rocket,
  Search,
  Triangle,
  Zap,
} from "lucide-react";
import { COMING_SOON_TOOLS, LIVE_TOOLS } from "@/data/tools";
import HomeTestimonialsSlider from "@/components/HomeTestimonialsSlider";
import Lightfall from "@/components/Lightfall";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import { getBlogPosts } from "@/lib/blog/service";
import { urlForImage } from "@/lib/sanity/image";
import { getToolTestimonials } from "@/data/toolTestimonials";

export const metadata = {
  title: "ColorMind.space Developer Tools",
  description:
    "ColorMind.space developer tools help you optimize images, resize assets, convert files, generate secure passwords, and use ColorMind.space apart from colormind.io.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ColorMind.space | One-Stop Developer Tools and Pro Guides",
    description: SITE_DESCRIPTION,
    url: "/",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "ColorMind.space homepage",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ColorMind.space | One-Stop Developer Tools",
    description: SITE_DESCRIPTION,
    images: ["/og-main.png"],
  },
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const isLocalImageUrl = (url) => typeof url === "string" && url.startsWith("/");

const resolveBlogImage = (image) =>
  (isLocalImageUrl(image?.url) && image.url) ||
  urlForImage(image)?.width(900).height(640).quality(90).url() ||
  image?.asset?.url ||
  image?.url ||
  image?._upload?.previewImage ||
  "/optimizer-og.png";

const tipCategories = [
  ["Next.js", "10", "bg-white text-slate-950", "border-white"],
  ["React", "12", "bg-[#0b3f32] text-white", "border-emerald-200/10"],
  ["CSS", "16", "bg-[#0b3f32] text-white", "border-emerald-200/10"],
  ["WordPress", "15", "bg-[#0b3f32] text-white", "border-emerald-200/10"],
  ["Performance", "8", "bg-[#0b3f32] text-white", "border-emerald-200/10"],
  ["HTML", "8", "bg-[#0b3f32] text-white", "border-emerald-200/10"],
];

const marqueeItems = [
  "Optimize Images",
  "Generate Colors",
  "Create CSS",
  "Improve SEO",
  "Convert Files",
  "Build Faster",
  "Save Time",
];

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

const proTipsByCategory = {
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
        "Start with max-width, grid tracks, and aspect ratios before polishing shadows or colors.",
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

const testimonials = [
  {
    quote:
      "The Pro Tips on Next.js caching finally made ISR click for me. Explained better than the official docs.",
    name: "Priya Nair",
    role: "Frontend Engineer",
    initials: "P",
  },
  {
    quote:
      "I use the image optimizer before every deploy. Cut our LCP by almost half without touching build config.",
    name: "Marco Silva",
    role: "Indie Hacker",
    initials: "M",
  },
  {
    quote:
      "The color palette tool with lock/reroll is genuinely faster than anything else I have tried. My new default.",
    name: "Ade Okafor",
    role: "Product Designer",
    initials: "A",
  },
  {
    quote:
      "WordPress pro tips saved me from a nasty H1 query bug in production. Practical, not theoretical.",
    name: "Lena Fischer",
    role: "WordPress Developer",
    initials: "L",
  },
  {
    quote:
      "Password generator, file tools, JSON formatter. I closed four other bookmarked tabs after finding this.",
    name: "Tom Reyes",
    role: "Full-stack Developer",
    initials: "T",
  },
  {
    quote:
      "Finally a site that respects my time. Tools that work, tips that actually teach.",
    name: "Hana Yamamoto",
    role: "Engineering Lead",
    initials: "H",
  },
];

const homeFaqs = [
  {
    question: "What is ColorMind.space?",
    answer:
      "ColorMind.space is a collection of practical browser tools and developer tips for image workflows, generators, code utilities, SEO, and performance work.",
  },
  {
    question: "Are the tools free to use?",
    answer:
      "Yes. The live tools are available for free, including image optimization, image resizing, image conversion, password generation, image downloading, and FileDrops.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No account is required for the current tools. Login is reserved for future features like saved presets, upload history, and team workflows.",
  },
  {
    question: "Are uploaded files private?",
    answer:
      "Image tools that run in the browser keep processing local when possible. FileDrops creates expiring sharing links, so use it only for files you intentionally want to share.",
  },
  {
    question: "What kind of Pro Tips are included?",
    answer:
      "The Pro Tips focus on practical development topics across Next.js, React, CSS, WordPress, HTML, and performance optimization.",
  },
  {
    question: "What tools are coming next?",
    answer:
      "The roadmap includes more generators, text utilities, color tools, and workflow helpers that fit the same fast, focused design as the current toolkit.",
  },
  {
    question: "How do I reduce image file size for a website?",
    answer:
      "Start by resizing images to the dimensions your layout actually needs, then compress JPG, PNG, JPEG, or WebP files with the image optimizer before publishing.",
  },
  {
    question: "How do I generate a secure password?",
    answer:
      "Use a random password generator with custom rules for length, uppercase letters, numbers, and symbols, then store the result in a password manager.",
  },
  {
    question: "How does Next.js caching work?",
    answer:
      "Next.js caching can reuse rendered pages and fetched data through static rendering, revalidation, and fetch cache options so repeated visits do less server work.",
  },
  {
    question: "What is a good Lighthouse performance score?",
    answer:
      "A Lighthouse performance score above 90 is generally strong, but real-user Core Web Vitals such as LCP, CLS, and INP matter more than one lab score.",
  },
];

const whyBenefits = [
  {
    title: "Save Hours",
    description: "Solve everyday dev tasks in seconds, not searches.",
    icon: Clock3,
  },
  {
    title: "Better Performance",
    description: "Optimize assets, reduce load times, improve UX.",
    icon: BarChart3,
  },
  {
    title: "Built for Developers",
    description: "Clean, fast, and free tools you will actually use.",
    icon: Code2,
  },
  {
    title: "Always Improving",
    description: "New tools and smarter features based on real workflows.",
    icon: Rocket,
  },
];

export default async function Home({ searchParams }) {
  const recentPosts = await getBlogPosts(3);
  const requestedTipCategory =
    typeof searchParams?.tip === "string" ? searchParams.tip : "Next.js";
  const activeTipCategory = proTipsByCategory[requestedTipCategory]
    ? requestedTipCategory
    : "Next.js";
  const activeProTips = proTipsByCategory[activeTipCategory];
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ColorMind.space Live Tools",
    itemListElement: LIVE_TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        "@id": `${SITE_URL}${tool.href}#product`,
        name: tool.name,
        description: tool.summary,
        url: `${SITE_URL}${tool.href}`,
        image: `${SITE_URL}/og-main.png`,
        brand: {
          "@type": "Brand",
          name: "ColorMind.space",
        },
        category: `${tool.category} tool`,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}${tool.href}`,
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: "6",
          bestRating: "5",
          worstRating: "1",
        },
        review: getToolTestimonials({ testimonialKey: tool.slug })
          .slice(0, 2)
          .map((review) => ({
            "@type": "Review",
            reviewBody: review.quote,
            author: {
              "@type": "Person",
              name: review.name,
            },
            reviewRating: {
              "@type": "Rating",
              ratingValue: "5",
              bestRating: "5",
              worstRating: "1",
            },
          })),
      },
    })),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: homeFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
  const homeArticleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}/#homepage-article`,
    headline: "ColorMind.space developer tools and pro tips",
    description: SITE_DESCRIPTION,
    image: `${SITE_URL}/og-main.png`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/`,
    },
    author: { "@id": `${SITE_URL}/#person-sohail` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: LIVE_TOOLS.map((tool) => ({
      "@type": "Thing",
      name: tool.name,
      url: `${SITE_URL}${tool.href}`,
    })),
  };

  return (
    <main className="relative overflow-hidden text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeArticleSchema) }}
      />

      <section className="premium-flow-section relative min-h-[900px] overflow-hidden border-b border-slate-200 bg-[#fbfaf7] px-4 pb-28 pt-28 text-center md:px-6">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-100">
          <Lightfall
            colors={["#67775A", "#67775A", "#67775A"]}
            backgroundColor="#67775A"
            speed={0.28}
            streakCount={4}
            streakWidth={0.72}
            streakLength={1}
            glow={0.45}
            density={0.42}
            twinkle={0.35}
            zoom={3.6}
            backgroundGlow={0.9}
            opacity={0.1}
            mouseInteraction={true}
            dpr={1}
            mixBlendMode={"normal"}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white/85 px-4 py-2 text-xs font-medium text-slate-600 shadow-sm backdrop-blur transition hover:border-primary/30 hover:text-primary"
          >
            <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-950">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-800" />
              New
            </span>
            Pro Tips library for 6 languages
            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
          </Link>

          <h1 className="mx-auto mt-7 max-w-4xl font-heading text-[3.35rem] leading-[0.95] tracking-[-0.01em] text-[#1b1b1f] md:text-[5.2rem]">
            Build{" "}
            <span className="font-heading italic font-normal text-[#323238]">faster</span>{" "}
            websites with
            <span className="relative mx-auto mt-1 block w-fit">
              practical{" "}
              <span className="font-heading italic font-normal text-slate-500">dev tools.</span>
              <span className="absolute -bottom-1 left-0 h-px w-[45%] bg-emerald-950/70" />
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
            ColorMind gives creators and developers a full toolkit -{" "}
            <strong className="font-semibold text-slate-950">image tools, generators, code utilities</strong>{" "}
            - plus a hand-written Pro Tips library for CSS, JavaScript, HTML, React, Next.js, WordPress and performance optimization.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
            {["CSS", "JavaScript", "HTML", "React", "WordPress", "SEO", "Performance"].map((topic, index) => (
              <span key={topic} className="inline-flex items-center gap-5">
                {topic}
                {index < 6 && <span className="h-0.5 w-0.5 rounded-full bg-slate-400" />}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/tools/image-optimizer"
              className="inline-flex h-[54px] w-[250px] items-center justify-center gap-2 rounded-2xl bg-[var(--brand-primary-ink)] px-6 text-sm font-bold text-white shadow-[0_16px_35px_rgba(6,78,59,0.2)] transition hover:-translate-y-0.5 hover:bg-emerald-700"
            >
              Get Started - it&apos;s free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex h-[54px] w-[250px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-6 text-sm font-semibold text-slate-950 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary"
            >
              Explore all {LIVE_TOOLS.length} tools
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://www.producthunt.com/products/colormind-space?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-colormind-space"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex transition hover:-translate-y-0.5"
            >
              <img
                alt="ColorMind Space - The dev toolkit that skips the tab-hunting | Product Hunt"
                width="250"
                height="54"
                src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1198108&theme=light&t=1784282123125"
              />
            </a>
          </div>

          <div className="mx-auto mt-10 h-px w-24 bg-slate-300" />

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-700">
            <span className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 font-bold text-amber-600 shadow-sm">
              No signup needed
            </span>
            <span>Built for public web, image, and developer workflows</span>
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-16 grid max-w-5xl gap-4 text-left md:grid-cols-[1fr_0.9fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.1)]">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <div className="ml-3 flex h-6 flex-1 items-center rounded-full border border-slate-200 px-3 text-[10px] text-slate-500">
                colormind.space / tools / palette-studio
              </div>
            </div>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Palette Studio</p>
            <div className="mt-1 flex items-center justify-between gap-3">
              <h2 className="font-heading text-2xl text-slate-950">Sunset Ember</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">AA</span>
            </div>
            <div className="mt-5 grid grid-cols-5 gap-2">
              {["#4F46E5", "#7C3AED", "#EC4899", "#F59E0B", "#10B981"].map((color) => (
                <div key={color}>
                  <div className="h-20 rounded-lg" style={{ backgroundColor: color }} />
                  <p className="mt-2 text-[9px] font-medium text-slate-500">{color}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-4 font-default text-[11px] leading-5 text-primary">
              .button {"{"}
              <br />
              &nbsp;&nbsp;background: linear-gradient(#4F46E5, #EC4899);
              <br />
              {"}"}
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary-ink)] text-white">
                    <Search className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] text-slate-500">hero-banner.jpg</p>
                    <h3 className="text-sm font-semibold text-slate-950">Image Optimizer</h3>
                  </div>
                </div>
                <span className="font-heading text-4xl text-slate-950">-87<span className="text-xl">%</span></span>
              </div>
              <div className="mt-5 h-px bg-emerald-950" />
              <div className="mt-3 flex justify-between gap-3 text-[10px] text-slate-500">
                <span>Example result</span>
                <span>1.2MB - 156KB</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_130px]">
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">Example Audit</p>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border-[5px] border-emerald-950 text-lg font-semibold">98</div>
                  <ul className="space-y-1 text-xs text-slate-600">
                    <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Illustrative LCP</li>
                    <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Illustrative CLS</li>
                    <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Illustrative a11y</li>
                  </ul>
                </div>
              </div>
              <div className="rounded-3xl bg-[var(--brand-primary-ink)] p-5 text-white shadow-[0_20px_60px_rgba(6,78,59,0.18)]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15">
                  <Search className="h-4 w-4" />
                </div>
                <p className="mt-8 text-2xl font-semibold text-amber-200">A+</p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.22em] text-white/55">SEO Score</p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 overflow-hidden border-y border-emerald-950/10 bg-[#f6f3ee]/95 py-5 backdrop-blur">
          <div className="homepage-marquee-track flex items-center gap-8 whitespace-nowrap px-4 font-heading italic text-2xl text-emerald-950/55 md:text-3xl">
            {[...marqueeItems, ...marqueeItems].map((item, index) => (
              <span key={`${item}-${index}`} className="inline-flex items-center gap-8">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="premium-flow-section bg-[#fbfaf7] px-4 py-24 md:px-6 md:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
                Live toolkit
              </p>
              <h2 className="mt-5 max-w-xl text-4xl font-medium leading-[0.98] text-slate-950 md:text-6xl">
                Pick a task.
                <span className="block italic text-slate-500">Finish it cleanly.</span>
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["Live tools", LIVE_TOOLS.length],
                ["Image workflows", LIVE_TOOLS.filter((tool) => tool.category === "Image").length],
                ["No account", "0"],
              ].map(([label, value]) => (
                <div key={label} className="border-t border-slate-300 pt-4">
                  <p className="font-heading text-5xl text-slate-950">{value}</p>
                  <p className="mt-2 text-sm text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 grid gap-4 lg:grid-cols-12">
            {LIVE_TOOLS.map((tool, index) => (
              <Link
                key={tool.slug}
                href={tool.href}
                className={`group relative overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white p-6 shadow-[0_18px_55px_rgba(15,23,42,0.04)] transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_24px_70px_rgba(15,23,42,0.1)] ${
                  index === 0 || index === 5 ? "lg:col-span-6" : "lg:col-span-3"
                }`}
              >
                <div className="absolute right-5 top-5 font-heading text-6xl text-slate-100 transition group-hover:text-emerald-100">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="relative">
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {tool.category}
                  </span>
                  <h3 className="mt-8 max-w-xs text-2xl font-semibold leading-tight text-slate-950">
                    {tool.name}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">{tool.summary}</p>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                    Open tool
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="premium-flow-section bg-white px-4 py-24 md:px-6 md:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="relative">
              <div className="absolute -left-6 top-10 hidden h-40 w-40 rounded-full bg-amber-100 blur-3xl lg:block" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-[#0d1210] p-4 shadow-[0_30px_90px_rgba(15,23,42,0.18)]">
                <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-3 text-[10px] text-white/40">daily-flow.json</span>
                </div>

                <div className="grid gap-4 pt-4 md:grid-cols-[1fr_0.8fr]">
                  <div className="rounded-2xl bg-white p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">
                      Asset pass
                    </p>
                    <div className="mt-5 space-y-4">
                      {[
                        ["Compress hero", "1.2MB", "156KB"],
                        ["Resize thumbnails", "1080px", "640px"],
                        ["Convert exports", "PNG", "WebP"],
                      ].map(([label, before, after]) => (
                        <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-slate-950">{label}</span>
                            <span className="text-xs text-emerald-700">done</span>
                          </div>
                          <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                            <span>{before}</span>
                            <span className="h-px flex-1 bg-slate-300" />
                            <span className="font-semibold text-slate-950">{after}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4">
                    <div className="rounded-2xl bg-[#f6f3ee] p-5">
                      <BarChart3 className="h-5 w-5 text-emerald-700" />
                      <p className="mt-10 font-heading text-5xl text-slate-950">98</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">Example score</p>
                    </div>
                    <div className="rounded-2xl bg-[var(--brand-primary-ink)] p-5 text-white">
                      <Code2 className="h-5 w-5 text-white/70" />
                      <p className="mt-10 text-sm leading-6 text-white/75">
                        Practical guidance beside the tools, so the next decision is obvious.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-emerald-700">
                Designed for flow
              </p>
              <h2 className="mt-5 max-w-xl text-4xl font-medium leading-[0.98] text-slate-950 md:text-6xl">
                Less jumping.
                <span className="block italic text-slate-500">More shipping.</span>
              </h2>
              <p className="mt-6 max-w-lg text-sm leading-7 text-slate-600 md:text-base">
                The homepage now points users into complete workflows: prepare assets, generate secure helpers,
                learn the right implementation detail, and move on without hunting through a dozen tabs.
              </p>

              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {whyBenefits.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={benefit.title} className="border-t border-slate-300 pt-5">
                      <Icon className="h-5 w-5 text-emerald-700" />
                      <h3 className="mt-5 text-lg font-semibold text-slate-950">{benefit.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{benefit.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pro-tips" className="premium-flow-section scroll-mt-24 bg-[#08090b] px-4 py-24 text-white md:px-6 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-white/85 shadow-[0_10px_35px_rgba(255,255,255,0.04)]">
              <Code2 className="h-3.5 w-3.5 text-amber-400" />
              Handwritten by senior developers
            </div>

            <h2 className="mx-auto mt-7 max-w-3xl text-4xl leading-[0.96] text-white md:text-6xl">
              Pro Tips to actually{" "}
              <span className="relative inline-block italic text-emerald-300">
                understand
                <span className="absolute -bottom-2 left-1/2 h-8 w-44 -translate-x-1/2 rounded-full bg-fuchsia-500/20 blur-2xl" />
              </span>{" "}
              the language
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
              Curated, practical tips for the stacks developers use every day - from fundamentals
              to the details that separate good code from great.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {tipCategories.map(([name, count]) => {
                const isActive = activeTipCategory === name;
                return (
                <Link
                  key={name}
                  href={name === "Next.js" ? "/#pro-tips" : `/?tip=${encodeURIComponent(name)}#pro-tips`}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 ${
                    isActive
                      ? "border-white bg-white text-slate-950"
                      : "border-white/10 bg-[#17181c] text-white hover:border-white/25"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-primary text-white">
                    <Code2 className="h-3 w-3" />
                  </span>
                  {name}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] text-current opacity-75 ${isActive ? "bg-slate-100" : "bg-white/10"}`}>
                    {count}
                  </span>
                </Link>
                );
              })}
            </div>
          </div>

          <div className="relative mt-14 grid gap-8 lg:grid-cols-[1fr_0.7fr]">
            <div className="absolute -left-7 top-4 hidden h-3 w-3 rounded-full bg-amber-400 lg:block" />
            <div className="absolute -left-7 top-[252px] hidden h-3 w-3 rounded-full bg-emerald-400 lg:block" />
            <div className="absolute -left-7 top-[420px] hidden h-3 w-3 rounded-full bg-rose-500 lg:block" />
            <div className="absolute -left-7 top-[592px] hidden h-3 w-3 rounded-full bg-amber-400 lg:block" />

            <div className="space-y-4">
              {activeProTips.map((tip, index) => (
                <article
                  key={tip.title}
                  className={`rounded-2xl border border-white/10 bg-[#121316] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.22)] ${
                    index === 0 ? "ring-1 ring-indigo-400/20" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-default text-base font-black text-white">
                      {tip.title}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] ${
                        tip.level === "Beginner"
                          ? "bg-emerald-400/15 text-emerald-300"
                          : tip.level === "Advanced"
                            ? "bg-rose-400/15 text-rose-300"
                            : "bg-amber-400/15 text-amber-300"
                      }`}
                    >
                      {tip.level}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{tip.description}</p>

                  {tip.code ? (
                    <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#090a0c]">
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-rose-500" />
                          <span className="h-2 w-2 rounded-full bg-amber-400" />
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          <span className="ml-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Code</span>
                        </div>
                        <button className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[10px] font-semibold text-slate-400">
                          <Copy className="h-3 w-3" />
                          Copy
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 text-xs leading-6 text-emerald-300">
                        <code>{tip.code}</code>
                      </pre>
                    </div>
                  ) : (
                    <p className="mt-4 text-[11px] text-slate-500">Click to view code example</p>
                  )}
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-white/10 bg-[#121316] shadow-[0_18px_55px_rgba(0,0,0,0.22)] lg:sticky lg:top-24">
              <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="ml-3 text-[11px] text-slate-500">{activeTipCategory} - {activeProTips.length} pro tips</span>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                      <Triangle className="h-4 w-4 text-white" />
                    </span>
                    <div>
                      <h3 className="font-default text-sm font-black text-white">{activeTipCategory}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{activeProTips.length} curated practical tips</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {activeProTips.map((tip, index) => (
                    <div
                      key={tip.title}
                      className={`flex items-center justify-between rounded-xl px-3 py-3 text-xs ${
                        index === 0
                          ? "border border-indigo-400/20 bg-indigo-500/10 text-white"
                          : "text-slate-400"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${tip.dot}`} />
                        <span className="truncate font-semibold">{tip.title}</span>
                      </span>
                      <Code2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-white/[0.04] px-4 py-3 text-xs text-slate-500">
                  <Code2 className="h-4 w-4 text-indigo-300" />
                  {activeProTips.length} tips - Click tabs to switch topics
                </div>
              </div>
            </aside>
          </div>

          <div className="mx-auto mt-20 h-10 max-w-2xl border-t border-white/10 opacity-60" />
        </div>
      </section>

      <section className="premium-flow-section bg-[#fbfaf7] px-4 py-24 md:px-6 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.82fr_1.18fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
              Roadmap
            </p>
              <h2 className="mt-5 max-w-xl text-4xl font-medium leading-[0.98] text-slate-950 md:text-6xl">
              Next up:
              <span className="block italic text-slate-500">small tools, big relief.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-slate-600">
              Upcoming utilities are shaped around the same idea: fast inputs, clear output,
              and no heavy interface between you and the result.
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-5 top-0 hidden h-full w-px bg-slate-200 md:block" />
            <div className="space-y-4">
              {COMING_SOON_TOOLS.map((tool, index) => (
                <article
                  key={tool.slug}
                  className="relative rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-[0_18px_55px_rgba(15,23,42,0.04)] md:ml-12"
                >
                  <span className="absolute -left-[3.25rem] top-6 hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-[#fbfaf7] text-xs font-semibold text-slate-500 md:flex">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-slate-950">{tool.name}</h3>
                      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">{tool.summary}</p>
                    </div>
                    <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700">
                      Upcoming
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {recentPosts.length > 0 && (
        <section className="premium-flow-section bg-[#fbfaf7] px-4 py-24 md:px-6 md:py-32">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-primary">
                  Recent dispatches
                </p>
                <h2 className="mt-5 max-w-2xl text-4xl font-medium leading-[0.98] text-slate-950 md:text-6xl">
                  Fresh notes for
                  <span className="block italic text-slate-500">better builds.</span>
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:opacity-90"
              >
                View all posts
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {recentPosts.map((post, index) => (
                <Link
                  key={post._id || post.slug}
                  href={`/blog/${post.slug}`}
                  className={`group overflow-hidden rounded-[1.5rem] bg-white transition hover:-translate-y-1 ${
                    index === 0 ? "lg:translate-y-8" : index === 2 ? "lg:-translate-y-6" : ""
                  }`}
                >
                  <div className="relative h-64 overflow-hidden bg-[#f6f3ee]">
                    <Image
                      src={resolveBlogImage(post.featuredImage)}
                      alt={post.featuredImage?.alt || post.title}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-primary backdrop-blur">
                      {post.category?.title || "Field Note"}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                      <span>{formatDate(post.publishedAt)}</span>
                      <span>{post.readingTime} min read</span>
                    </div>
                    <h3 className="mt-5 font-heading text-3xl leading-[0.95] text-slate-950 transition group-hover:text-primary">
                      {post.title}
                    </h3>
                    <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-600">
                      {post.excerpt}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary">
                      Read article
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="premium-flow-section bg-white px-4 py-24 md:px-6 md:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
                Kind words
              </p>
              <h2 className="mt-5 max-w-2xl text-4xl font-medium leading-[0.98] text-slate-950 md:text-6xl">
                Useful enough to become{" "}
                <span className="block italic text-slate-500">a daily tab.</span>
              </h2>
            </div>
            <Link
              href="/tools"
              className="inline-flex w-fit items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:text-emerald-700"
            >
              Browse tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <HomeTestimonialsSlider testimonials={testimonials} fullBleed />
      </section>

      <section id="faq" className="premium-flow-section bg-[#f6f3ee] px-4 py-24 md:px-6 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-slate-500">
              Questions
            </p>
            <h2 className="mt-5 max-w-xl text-4xl font-medium leading-[0.98] text-slate-950 md:text-6xl">
              Frequently asked{" "}
              <span className="block italic text-slate-500">before you start.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-slate-600">
              Clear answers about the tools, accounts, privacy, and what is planned next.
            </p>
          </div>

          <div className="border-t border-slate-300/80">
            {homeFaqs.map((faq) => (
              <details
                key={faq.question}
                className="group border-b border-slate-300/80 py-6"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-left">
                  <span className="text-xl font-semibold leading-snug text-slate-950 md:text-2xl">
                    {faq.question}
                  </span>
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 text-slate-500 transition group-open:rotate-180 group-open:border-emerald-950 group-open:text-emerald-950">
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
