import Link from "next/link";
import { ArticleCta, CompareTable, StatCallout, StepList } from "./parts";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { CODED_POST_META } from "./postMeta";

const SLUG = "why-image-optimization-is-critical-for-fast-seo-growth";

const faqs = CODED_POST_META[SLUG].faqs;

const steps = [
  {
    title: "Find the largest image above the fold",
    detail:
      "Open the page on a slow connection in DevTools, or read the page-speed report: the element flagged as the Largest Contentful Paint is usually an image, and usually the hero.",
  },
  {
    title: "Resize it to the size it renders at",
    detail:
      "Match the widest layout, then double it for high-density displays and stop. A 2400px file displayed at 720px is sending bytes no visitor can see.",
  },
  {
    title: "Compress it and compare",
    detail:
      "Look at the result at display size, not at 400%. If the difference is invisible there, the smaller file is the right file.",
  },
  {
    title: "Convert to a modern format",
    detail:
      "Publish WebP (or AVIF with a WebP fallback) instead of the PNG or JPEG master. Keep the master for editing; ship the conversion.",
  },
  {
    title: "Re-measure the same page",
    detail:
      "Same tool, same conditions. The number you are looking for is Largest Contentful Paint, and the target is under 2.5 seconds on a mobile profile.",
  },
];

export const tableOfContents = [
  ["the-short-answer", "The short answer"],
  ["how-weight-reaches-rankings", "How image weight reaches rankings"],
  ["the-numbers-google-publishes", "The three numbers Google publishes"],
  ["fix-the-hero-first", "Fix the hero first"],
  ["dimensions-before-compression", "Dimensions before compression"],
  ["measure-before-and-after", "Measure before and after"],
  ["what-not-to-do", "What not to do"],
  ["the-thirty-minute-plan", "A thirty-minute plan"],
  ["faq", "Questions, answered"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function WhyImageOptimizationMatters() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        Image optimization is not a design preference. It is the cheapest lever most sites have
        over the one metric Google names explicitly in its page-experience signals: how long the
        visitor waits before the page shows them something. And on most pages, the thing they are
        waiting for is a picture.
      </p>

      <h2 id="the-short-answer">The short answer</h2>
      <p>
        Images are usually the heaviest asset on a page and the easiest to reduce without changing
        the design, the copy or the code. Reduce them and three things happen at once: the largest
        element arrives sooner (Largest Contentful Paint improves), the page stops jumping around
        as media loads (Cumulative Layout Shift improves), and the visitor gets a page that feels
        immediate. Those are the same things a search engine measures when it decides how a page
        performs.
      </p>
      <p>
        What image optimization does <em>not</em> do is outrank a better answer. Speed is a
        threshold you have to clear, not a substitute for being useful.
      </p>

      <h2 id="how-weight-reaches-rankings">How image weight reaches rankings</h2>
      <p>
        The chain is short, and no step in it is mysterious:
      </p>
      <ol>
        <li>
          <strong>Bytes become time.</strong> On a mobile connection, every megabyte is seconds of
          waiting. A page carrying 4 MB of images cannot paint its hero as fast as a page carrying
          400 KB of the same picture.
        </li>
        <li>
          <strong>Time becomes experience.</strong> Visitors scroll, tap and leave. The window
          where a slow page still feels acceptable is a couple of seconds wide.
        </li>
        <li>
          <strong>Experience is measured.</strong> Google collects real field data — from actual
          visitors, on actual connections — and folds it into the page experience signals it uses
          for ranking.
        </li>
        <li>
          <strong>Rankings follow.</strong> Not as a punishment for one slow image, but as a
          tiebreaker between two pages that answer a query equally well.
        </li>
      </ol>

      <h2 id="the-numbers-google-publishes">The three numbers Google publishes</h2>
      <CompareTable
        head={["Metric", "What it measures", "Good", "Needs work"]}
        rows={[
          ["Largest Contentful Paint", "When the biggest element renders", "≤ 2.5 s", "> 4.0 s"],
          ["Cumulative Layout Shift", "How much the layout moves", "≤ 0.1", "> 0.25"],
          ["Interaction to Next Paint", "How quickly taps respond", "≤ 200 ms", "> 500 ms"],
        ]}
        highlightColumn={1}
      />
      <p>
        Image work touches the first two directly: it decides when the largest element arrives and
        whether the space for it was reserved. That is why an afternoon of file work moves numbers
        that a design review cannot.
      </p>

      <h2 id="fix-the-hero-first">Fix the hero first</h2>
      <p>
        Image optimization fails as a project because it is treated as a cleanup of everything at
        once. It succeeds as a habit because you fix the one image that matters first. That image
        is almost always:
      </p>
      <ul>
        <li>the largest element in the first screen — the LCP element;</li>
        <li>the heaviest file on the page in most cases; and</li>
        <li>
          frequently compressible by a large factor, because it was exported from a design tool at
          full resolution and never revisited.
        </li>
      </ul>
      <p>
        One correctly processed hero changes the measured experience more than twenty carefully
        tuned icons.
      </p>

      <StatCallout
        eyebrow="The order that matters"
        figure="Resize, then compress, then convert."
        note="Compressing first means optimizing pixels you then throw away — and re-encoding everything you keep."
      />

      <h2 id="dimensions-before-compression">Dimensions before compression</h2>
      <p>
        Two images can have identical quality settings and wildly different weights, purely
        because of pixel count. The browser only ever needs the pixels it paints:
      </p>
      <ul>
        <li>
          <strong>Find the render size.</strong> The largest width the image is displayed at,
          times two for high-density screens.
        </li>
        <li>
          <strong>Resize to that.</strong> <Link href="/tools/image-resizer">Image Resizer</Link>{" "}
          does it in the browser, so the file never leaves your device.
        </li>
        <li>
          <strong>Keep the aspect ratio the layout uses.</strong> Cropping later means repeating
          the encode on pixels you already paid for.
        </li>
      </ul>

      <h2 id="measure-before-and-after">Measure before and after</h2>
      <p>
        Optimization without measurement is guesswork, and the good news is that the measurement is
        free:
      </p>
      <ul>
        <li>
          <strong>PageSpeed Insights</strong> for the field and lab view. Read the audit list, not
          the headline score.
        </li>
        <li>
          <strong>DevTools → Network</strong> with throttling on, to see the actual weight of each
          image and the order it arrives in.
        </li>
        <li>
          <strong>DevTools → Performance</strong> to see which element is painting last — that is
          your LCP candidate.
        </li>
        <li>
          <strong><Link href="/tools/image-optimizer">Image Optimizer</Link></strong> for the
          per-file view: the before and after sizes, side by side, so you decide the trade with
          your own eyes rather than a promise.
        </li>
      </ul>

      <h2 id="what-not-to-do">What not to do</h2>
      <ul>
        <li>
          <strong>Do not over-compress to hit a number.</strong> A visibly degraded hero costs more
          than a few hundred milliseconds; quality at display size is the standard.
        </li>
        <li>
          <strong>Do not lazy-load the LCP image.</strong> Deferring the largest image delays
          exactly the thing you are trying to speed up.
        </li>
        <li>
          <strong>Do not ship a format the destination cannot handle.</strong> Check what the CMS,
          the email client or the marketplace accepts before converting the whole set.
        </li>
        <li>
          <strong>Do not re-encode from exports.</strong> Work from one master, always. Lossy
          formats lose a little every generation.
        </li>
        <li>
          <strong>Do not optimize before you know the render size.</strong> It is the cheapest fix
          you can make and the one most often skipped.
        </li>
      </ul>

      <h2 id="the-thirty-minute-plan">A thirty-minute plan</h2>
      <StepList steps={steps} />
      <p>
        Then set a reminder for a month&apos;s time. Field data updates slowly, and the second walk
        through the same page is faster because you already know where the weight is.
      </p>
      <p>
        Two follow-ups worth reading once the first pass is done:{" "}
        <Link href="/blog/best-image-formats-for-web-jpg-vs-png-vs-webp">
          choosing between JPEG, PNG and WebP
        </Link>{" "}
        and{" "}
        <Link href="/blog/how-to-build-a-repeatable-creative-asset-pipeline">
          building a pipeline so the next batch is optimized by default
        </Link>
        .
      </p>

      <ArticleCta
        eyebrow="Compress the hero you just measured"
        title="See the before and after before you commit."
        body="Ten megabytes per file, twenty files at once, no account and no stored copy — the result comes straight back to you."
        href="/tools/image-optimizer"
        label="Open the Image Optimizer"
      />

      <div id="faq">
        <ToolFaqAccordion faqs={faqs} title="Image optimization and SEO, answered." layout="article" />
      </div>
    </div>
  );
}
