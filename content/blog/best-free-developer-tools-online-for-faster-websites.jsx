import Link from "next/link";
import { ArticleCta, CompareTable, StatCallout, StepList, ToolCard } from "./parts";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { CODED_POST_META } from "./postMeta";

const SLUG = "best-free-developer-tools-online-for-faster-websites";

/*
 * The FAQ answers live next to the article's metadata so the page can print
 * them and Google can read the same text from the FAQPage schema. One source,
 * two renderings.
 */
const faqs = CODED_POST_META[SLUG].faqs;

const jobs = [
  {
    name: "Image Optimizer",
    href: "/tools/image-optimizer",
    what: "Compress, resize or convert an image without an account.",
    detail:
      "Takes PNG, JPG, JPEG and WebP, up to 10 MB per file and 20 files at once, and shows the result against the original so you can judge the trade before you ship it.",
  },
  {
    name: "Image Resizer",
    href: "/tools/image-resizer",
    what: "Cut an image down to the size the page actually renders.",
    detail:
      "The single most effective speed fix that has nothing to do with compression: a 2400px hero displayed at 720px is wasted bytes that no encoder setting can recover.",
  },
  {
    name: "Image Converter",
    href: "/tools/image-converter/png-to-jpg",
    what: "Move between PNG, JPG, WebP, AVIF and GIF.",
    detail:
      "Useful when a design system or a CMS dictates a format, or when you want the same picture in two formats for a picture element. 24 MB per file.",
  },
  {
    name: "Image Downloader",
    href: "/tools/image-downloader",
    what: "Collect the originals from a page you are rebuilding.",
    detail:
      "Part of the audit, not the fix: knowing what the current page ships, and at what size, is how you know which assets are worth the work.",
  },
  {
    name: "Code Diff Checker",
    href: "/tools/code-diff-checker",
    what: "See exactly what changed between two versions of a file.",
    detail:
      "Every speed pass touches templates, so a diff keeps the change small and reviewable, and keeps the last two comparisons for when you need to explain it.",
  },
  {
    name: "ColorLens",
    href: "/tools/colorlens",
    what: "Name a colour from a picker, a hex code or an image.",
    detail:
      "The quiet workhorse behind a consistent UI: naming what you already use stops the slow drift of near-identical greys that nobody can maintain later.",
  },
  {
    name: "Palette Studio",
    href: "/tools/palette-studio",
    what: "Build a palette and export it as CSS, Tailwind or SCSS.",
    detail:
      "Lock the colours that must not move, reroll the rest, check contrast where it matters, then paste the tokens into the project instead of hand-copying hex codes.",
  },
  {
    name: "Color Palette Generator",
    href: "/tools/color-palette",
    what: "Start from a curated palette instead of a blank page.",
    detail:
      "Curated sets by category for brands, campaigns and social work, so the starting point is already a decision you can defend.",
  },
  {
    name: "Password Generator",
    href: "/tools/password-generator",
    what: "Generate strong passwords, optionally in the Vault.",
    detail:
      "Speed work usually means new staging URLs, new dashboards and new API keys. Strong passphrases belong in that checklist too; the Vault is the only part of the toolkit that asks you to sign in.",
  },
  {
    name: "FileDrops",
    href: "/tools/filedrops",
    what: "Hand a file over on a link that expires on its own.",
    detail:
      "For the moment a project ends and the assets have to reach someone else. A drop link expires by itself, so nothing sits in a shared folder for the next two years.",
  },
];

const steps = [
  {
    title: "Measure one page",
    detail:
      "Run PageSpeed Insights on the page you care about most, then read the audit list rather than the score. You are looking for image weight, render-blocking assets and layout shift.",
  },
  {
    title: "Fix the largest image first",
    detail:
      "Usually the hero. Resize it to the largest size it is displayed at, then compress it. One asset often carries more weight than the rest of the page combined.",
  },
  {
    title: "Go down the list",
    detail:
      "Work through the remaining images in weight order. Twenty images is a worse problem than one, and doing them in order means the page gets faster after every step instead of only at the end.",
  },
  {
    title: "Re-measure the same page",
    detail:
      "Same tool, same conditions, ideally the same time of day. A before/after pair you can point at is worth more than any claim about what optimization usually does.",
  },
];

export const tableOfContents = [
  ["the-short-answer", "What actually makes a website faster"],
  ["the-toolkit", "The ten tools, by the job they do"],
  ["the-order-that-works", "A twenty-minute pass, in order"],
  ["what-these-tools-cannot-do", "What free browser tools cannot do"],
  ["how-to-judge-a-tool", "How to judge any free tool"],
  ["faq", "Questions, answered"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function BestFreeDeveloperTools() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        A faster website is almost never the result of one clever trick. It is a handful of
        ordinary jobs done in the right order: ship the pixels you actually display, spend fewer
        bytes on each one, keep the first paint free of work the visitor cannot use yet, and stop
        once the numbers stop moving.
      </p>
      <p>
        The ten tools below are the ones on this site. Each covers one of those jobs, they all run
        in a tab, and none of them need an account. Here is what each one is for, and the order
        that gets a page measurably faster in an afternoon.
      </p>

      <h2 id="the-short-answer">What actually makes a website faster</h2>
      <p>
        Four things, in this order of impact for a typical content or marketing page:
      </p>
      <ul>
        <li>
          <strong>Image weight.</strong> Pictures are usually the heaviest thing on the page and
          the easiest to cut without changing a line of code.
        </li>
        <li>
          <strong>Image dimensions.</strong> An image has to be the size it is displayed at. This
          is independent of compression, and it is the fix people skip.
        </li>
        <li>
          <strong>What loads first.</strong> Fonts, third-party scripts and hero media decide when
          the visitor sees something useful, which is what Largest Contentful Paint measures.
        </li>
        <li>
          <strong>Stability.</strong> A layout that jumps as images arrive feels slow even when
          the bytes were cheap, and it is what Cumulative Layout Shift measures.
        </li>
      </ul>
      <p>
        Notice what is not on the list: a server upgrade. Caching, a CDN and a faster host are
        real wins, but they are decisions about infrastructure. The four items above are decisions
        about files, and you can make all of them yourself today.
      </p>

      <h2 id="the-toolkit">The ten tools, by the job they do</h2>
      <p>
        Each tool is free, works in the browser, and does one job. The four image tools carry most
        of the speed work; the rest earn their place in the same afternoon.
      </p>
      <ul className="!list-none !pl-0 mt-8 grid gap-4">
        {jobs.map((job) => (
          <ToolCard key={job.name} {...job} />
        ))}
      </ul>
      <p>
        Prefer a single entry point? The <Link href="/tools">tools index</Link> lists all ten with
        the numbers that define them, and every tool page links on to the others in its discipline.
      </p>

      <h2 id="the-order-that-works">A twenty-minute pass, in order</h2>
      <p>
        This is the sequence that works on a real page. It is deliberately boring: each step makes
        the next one easier to judge.
      </p>
      <StepList steps={steps} />

      <StatCallout
        eyebrow="The one number worth knowing"
        figure="The largest image on most pages is also the largest opportunity on most pages."
        note="Fix it before anything else and you will usually see the difference in a single re-measure."
      />

      <h2 id="what-these-tools-cannot-do">What free browser tools cannot do</h2>
      <p>
        Being honest about the limits is part of using them well. None of these tools will:
      </p>
      <ul>
        <li>
          <strong>Resize on the fly at request time.</strong> Optimizing a file is not the same as
          serving the right size to each device; that is a job for your framework or CDN.
        </li>
        <li>
          <strong>Fix your JavaScript.</strong> If the page spends two seconds on scripts, smaller
          images will not save it. Code splitting and third-party audits are a different
          conversation.
        </li>
        <li>
          <strong>Improve your hosting.</strong> Time to first byte is decided by the server, its
          cache and its distance from your visitor.
        </li>
        <li>
          <strong>Guarantee a score.</strong> A Lighthouse score is a snapshot of a page on a
          simulated device. It is a useful audit list and a poor trophy.
        </li>
      </ul>

      <h2 id="how-to-judge-a-tool">How to judge any free tool, including these</h2>
      <p>Five questions that separate a tool you can build a workflow on from one you cannot:</p>
      <ol>
        <li>
          <strong>Where does my file go?</strong> The colour tools, the resizer, the diff checker
          and password generation work in your browser — nothing is uploaded. The encoder tools
          (optimizer, converter, downloader) run on the server, in memory, and hand the result
          straight back rather than storing it. Know which one you are using, especially with
          client work.
        </li>
        <li>
          <strong>Does it need an account?</strong> None of these do. Only the Vault and the
          FileDrops dashboard ask you to sign in, and only when you want something kept.
        </li>
        <li>
          <strong>Will it watermark or downgrade the output?</strong> If a tool changes your image
          beyond the setting you chose, that is a defect, not a feature.
        </li>
        <li>
          <strong>Are the limits stated?</strong> A tool that hides its file-size ceiling wastes
          your time at the worst moment.
        </li>
        <li>
          <strong>Can you verify the result?</strong> Side-by-side before and after, and numbers
          you can read, are how you decide — not a badge that says “optimized”.
        </li>
      </ol>

      <ArticleCta
        eyebrow="Start with the heaviest file you have"
        title="Compress, resize or convert an image — and compare the result."
        body="No signup, no watermark, no stored copy. Ten megabytes per file, twenty files at once."
        href="/tools/image-optimizer"
        label="Open the Image Optimizer"
      />

      <div id="faq">
        <ToolFaqAccordion faqs={faqs} title="Free tools and faster sites, answered." layout="article" />
      </div>

      <CompareTable
        head={["If your page is slow because…", "Start here", "Then"]}
        rows={[
          ["Images are heavy", "Image Optimizer", "Re-measure the same page"],
          ["Images are far larger than they render", "Image Resizer", "Compress the resized file"],
          ["A template or CMS fixes the format", "Image Converter", "Check the output visually"],
          ["You inherited the site and don't know what it ships", "Image Downloader", "Work down the weight list"],
          ["Every change feels risky", "Code Diff Checker", "Keep the change small"],
        ]}
      />
    </div>
  );
}
