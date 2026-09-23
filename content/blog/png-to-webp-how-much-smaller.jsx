import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";

const comparisons = [
  ["Photo-heavy hero banner", "1.2 MB", "150–300 KB", "~80%"],
  ["Screenshot with text", "400 KB", "120–180 KB", "~60%"],
  ["Logo with transparency", "80 KB", "25–40 KB", "~55%"],
  ["Icon set / simple graphics", "20 KB", "12–16 KB", "~30%"],
];

const conversionSteps = [
  { title: "Open the converter", detail: "Launch the PNG to WebP workspace—no account or setup required." },
  { title: "Choose your PNG", detail: "Drag and drop the image or browse for it from your device." },
  { title: "Convert locally", detail: "Your browser processes the image without sending it to a server." },
  { title: "Download and replace", detail: "Save the smaller WebP and use it in the same place as the original PNG." },
];

const faqs = [
  {
    question: "Does converting PNG to WebP reduce image quality?",
    answer: "At lossless settings, no. WebP produces a pixel-for-pixel equivalent at a smaller size. At 80–90% lossy quality, the difference is typically invisible while the size reduction remains substantial.",
  },
  {
    question: "Will WebP break my transparent logo?",
    answer: "No. WebP preserves alpha-channel transparency, including soft and partially transparent edges.",
  },
  {
    question: "Do I need a fallback for old browsers?",
    answer: "Most sites do not. If your analytics show meaningful legacy-browser traffic, use a picture element with a PNG fallback.",
  },
  {
    question: "Is there a size limit on the converter?",
    answer: "The conversion runs in your browser, so the practical limit depends on your device's available memory instead of a server upload cap.",
  },
];

export const tableOfContents = [
  ["the-short-answer", "The short answer"],
  ["why-webp-is-smaller", "Why WebP is smaller"],
  ["real-compression-numbers", "Real compression numbers"],
  ["webp-transparency", "Does WebP keep transparency?"],
  ["when-to-use-png", "When you should still use PNG"],
  ["browser-support", "Browser support in 2026"],
  ["seo-core-web-vitals", "SEO and Core Web Vitals"],
  ["convert-png-to-webp", "How to convert PNG to WebP"],
  ["faq", "FAQ"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function PngToWebpHowMuchSmaller() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        If your site is still shipping PNGs, you&apos;re probably serving images two to four times
        larger than they need to be. WebP was built specifically to fix this—and the size
        difference is easy to see and measure for yourself.
      </p>
      <p>
        Here&apos;s what actually changes when you convert, when it doesn&apos;t matter, and when you
        should leave a PNG exactly as it is.
      </p>

      <h2 id="the-short-answer">The short answer</h2>
      <p>
        Converting a lossless PNG to lossless WebP typically saves 25–35% in file size with zero
        visible quality loss. Switch to WebP&apos;s lossy mode and you&apos;re looking at 50–80% smaller,
        often with quality that remains indistinguishable at normal viewing sizes.
      </p>
      <div className="article-stat-callout relative my-10 overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] px-6 py-8 text-[#f6f3ee] md:px-9 md:py-10">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
        />
        <span className="relative font-highlight text-xs uppercase tracking-[0.24em] text-[#b6c5a4]">
          Typical result
        </span>
        <p className="relative mt-4 max-w-xl font-highlight text-xl leading-relaxed text-[#f6f3ee] md:text-2xl">
          A 1.2 MB PNG hero image can commonly become a 150–300 KB WebP.
        </p>
        <p className="relative mt-3 max-w-xl text-sm leading-6 text-[#f6f3ee]/70">
          That can be the difference between a page that feels immediate and one that makes a
          visitor wait.
        </p>
      </div>

      <h2 id="why-webp-is-smaller">Why WebP is smaller in the first place</h2>
      <p>
        PNG was designed in 1996 for lossless compression of web graphics. It is dependable and
        widely supported, but it was never the smallest option. WebP supports lossless and lossy
        compression in one format, along with:
      </p>
      <ul>
        <li><strong>Alpha transparency:</strong> logos and icons retain transparent and soft edges.</li>
        <li><strong>Better lossless compression:</strong> WebP removes more redundant image data.</li>
        <li><strong>Optional lossy mode:</strong> trade a small amount of quality for much larger savings.</li>
        <li><strong>Animation:</strong> frame timing and transparency can be preserved.</li>
      </ul>
      <p>
        WebP takes marginally more CPU power to decode than PNG, but this is not noticeable on a
        typical device from the last decade.
      </p>

      <h2 id="real-compression-numbers">Real numbers: what to expect by image type</h2>
      <div className="my-8 overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left text-sm">
          <thead>
            <tr className="font-highlight text-xs uppercase tracking-wide text-slate-950">
              <th className="py-4 pr-5">Image type</th>
              <th className="px-5 py-4">Typical PNG</th>
              <th className="px-5 py-4">Typical WebP</th>
              <th className="py-4 pl-5">Savings</th>
            </tr>
          </thead>
          <tbody>
            {comparisons.map(([type, png, webp, saving]) => (
              <tr key={type}>
                <td className="py-4 pr-5 font-semibold text-slate-950">{type}</td>
                <td className="px-5 py-4 text-slate-500">{png}</td>
                <td className="px-5 py-4 text-slate-700">{webp}</td>
                <td className="py-4 pl-5 font-highlight text-primary">{saving}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Photo-like images with gradients and fine detail see the largest gains because PNG is not
        efficient at compressing them. Flat graphics with few colours start smaller, so their
        percentage savings are usually lower.
      </p>

      <h2 id="webp-transparency">Does WebP keep transparency?</h2>
      <p>
        Yes. WebP supports alpha-channel transparency, so semi-transparent pixels, soft shadow
        edges, and fully transparent backgrounds carry over from the source PNG. It is a direct
        replacement for most transparent logos, icons, and interface graphics.
      </p>

      <h2 id="when-to-use-png">When you should still use PNG</h2>
      <p>WebP is a strong default, but PNG still makes sense when:</p>
      <ul>
        <li>You need compatibility with legacy software, editors, or CMS platforms.</li>
        <li>You are preserving a source-of-truth master file for future editing.</li>
        <li>A print workflow, email client, or API explicitly requires PNG.</li>
      </ul>
      <p>For browser-rendered website images and application assets, WebP usually wins.</p>

      <h2 id="browser-support">Browser support in 2026</h2>
      <p>
        Chrome, Firefox, Safari, and Edge support WebP. If your audience still needs a PNG
        fallback, use the HTML <code>&lt;picture&gt;</code> element:
      </p>
      <pre><code>{`<picture>
  <source srcSet="logo.webp" type="image/webp" />
  <img src="logo.png" alt="Logo" />
</picture>`}</code></pre>

      <h2 id="seo-core-web-vitals">Why this matters for SEO and Core Web Vitals</h2>
      <p>
        Image weight directly affects page speed. Largest Contentful Paint is frequently a hero
        image, so reducing that asset from 1.2 MB to 200 KB can materially improve the experience
        before you change anything else.
      </p>
      <p>
        PageSpeed Insights and Lighthouse also identify opportunities to serve images in modern
        formats. Converting suitable PNG files addresses that recommendation directly.
      </p>

      <h2 id="convert-png-to-webp">How to convert PNG to WebP</h2>
      <p>Go from a heavy PNG to a production-ready WebP in four simple steps.</p>
      <ol className="mt-10 grid !list-none gap-8 !pl-0 sm:grid-cols-2">
        {conversionSteps.map((step, index) => (
          <li key={step.title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
            <span className="font-heading text-2xl leading-none text-[var(--nk-primary-ink,#56604c)]">
              0{index + 1}
            </span>
            <span className="min-w-0">
              <span className="block font-heading text-[25px] font-normal leading-tight text-slate-950">
                {step.title}
              </span>
              <span className="mt-3 block text-base leading-7 text-slate-600">{step.detail}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="relative my-14 overflow-hidden rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] text-[#f6f3ee]">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl" />
        <div className="relative px-6 py-9 md:px-10 md:py-11">
          <span className="inline-flex items-center gap-2 font-highlight text-xs uppercase tracking-[0.2em] text-[#b6c5a4]">
            <CheckCircle2 className="h-4 w-4" /> Browser-only conversion
          </span>
          <h3 className="mt-5 max-w-xl font-heading text-[clamp(2rem,5vw,3rem)] font-normal leading-[1.02] text-[#f6f3ee]">
            See the size difference on your own image.
          </h3>
          <p className="mt-4 max-w-lg text-base leading-7 text-[#f6f3ee]/70">
            No signup, no watermark, and no server upload. Convert and compare the result in seconds.
          </p>
          <Link
            href="/tools/image-converter/png-to-webp"
            className="group mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#f6f3ee] px-6 py-3 text-sm font-bold !text-[#151310] !no-underline transition hover:bg-[#b6c5a4]"
          >
            Convert PNG to WebP free
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      <div id="faq">
        <ToolFaqAccordion faqs={faqs} title="PNG to WebP questions, answered." layout="article" />
      </div>
    </div>
  );
}
