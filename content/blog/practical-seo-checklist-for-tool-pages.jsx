import Link from "next/link";
import { ArticleCta, CompareTable, StatCallout } from "./parts";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { CODED_POST_META } from "./postMeta";

const SLUG = "practical-seo-checklist-for-tool-pages";

const faqs = CODED_POST_META[SLUG].faqs;

export const tableOfContents = [
  ["one-page-one-intent", "One page, one intent"],
  ["the-head", "The head: title, description, canonical"],
  ["the-body", "The body: answer the question on the page"],
  ["internal-links", "Internal links, the lever most sites leave alone"],
  ["structured-data", "Structured data that earns something"],
  ["speed", "Speed is part of the page, not a separate project"],
  ["sitemaps-and-indexing", "Sitemaps, canonicals and what gets indexed"],
  ["the-checklist", "The checklist"],
  ["faq", "Questions, answered"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function SeoChecklistForToolPages() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        Tool pages are a specific SEO problem. They are often short, they overlap with each other
        (“PNG to JPG” sits right next to “PNG to WebP”), and the interesting part — the tool —
        produces almost no text for a search engine to read. Everything below is a fix for one of
        those three facts, in the order worth doing them.
      </p>

      <h2 id="one-page-one-intent">One page, one intent</h2>
      <p>
        Before titles and schema, settle what the page is for. A page that tries to serve
        “compress an image” and “convert an image” and “resize an image” will rank for none of
        them as well as three pages that each serve one.
      </p>
      <p>Two tests that catch most of the problem:</p>
      <ul>
        <li>
          <strong>Could you hand this page to someone with one sentence?</strong> If the sentence
          needs an “and”, the page is probably two pages.
        </li>
        <li>
          <strong>Does the page have a competitor on your own site?</strong> Two pages targeting
          the same phrase split their own signals. Merge or differentiate — but do not leave both
          as they are.
        </li>
      </ul>
      <p>
        On this site that rule shows up as conversion-specific paths: the converter lives at{" "}
        <Link href="/tools/image-converter/png-to-jpg">/tools/image-converter/png-to-jpg</Link>,
        not on one page with a format dropdown in the title. The dropdown is still there — the URL
        and the intent are just narrower than the tool.
      </p>

      <h2 id="the-head">The head: title, description, canonical</h2>
      <CompareTable
        head={["Element", "What it has to do", "Common mistake"]}
        rows={[
          [
            "Title",
            "Name the task, then the brand",
            "Keyword stuffing: “Free PNG JPG WebP Convert Tool Online 2026”",
          ],
          [
            "Meta description",
            "Say what the page does, in a sentence a person would read",
            "Leaving it to the search engine, so every tool shows the same snippet",
          ],
          [
            "Canonical",
            "Name the one URL you want indexed",
            "Self-referencing a variant, or omitting it on a page with tracking parameters",
          ],
          ["H1", "One, matching the intent of the page", "Repeating the logo tagline as the H1"],
        ]}
        highlightColumn={1}
      />
      <p>
        On a Next.js or App Router site each of these belongs in the route&apos;s own metadata export —
        a shared layout that sets one title for everything is the single most common way tool pages
        end up invisible. A per-page canonical is also what keeps query-string variants and
        trailing-slash duplicates from splitting your signals.
      </p>

      <h2 id="the-body">The body: answer the question on the page</h2>
      <p>
        A tool page does not need to be 2,000 words. It needs the answers that make a visit
        successful, in the order someone would ask them:
      </p>
      <ol>
        <li><strong>What does this do?</strong> One sentence, above the fold.</li>
        <li><strong>What are the limits?</strong> File size, number of files, what happens to the data. State them; people search for them.</li>
        <li><strong>How do I use it?</strong> The steps, short, in the order they happen.</li>
        <li><strong>What should I know before I trust the result?</strong> The real caveats of the transformation.</li>
        <li><strong>What next?</strong> The related tool or the guide that continues the job.</li>
      </ol>
      <p>
        Point four is the one people skip, and it is the one that earns links and return visits: a
        page that says “lossy mode with quality below 70 becomes visible on text” is more useful
        than one that says “best quality” five times.
      </p>

      <h2 id="internal-links">Internal links, the lever most sites leave alone</h2>
      <p>
        Search engines discover pages by following links, and they judge a page partly by what
        links to it. On a tool site the internal link graph is usually the weakest asset on the
        whole property: every tool is linked from the navigation, and nothing links between tools.
      </p>
      <p>Four links worth adding to every tool page, in order of value:</p>
      <ul>
        <li>
          <strong>The next step in the same job.</strong> Optimizer → Resizer → Converter. Each
          one answers the question the previous one just created.
        </li>
        <li>
          <strong>The guide, from the tool.</strong> A conversion page should link to the article
          about that conversion — that is how a reader becomes a returning reader.
        </li>
        <li>
          <strong>The tool, from the guide.</strong> And back. Articles are where a search engine
          finds the vocabulary; tools are where the visitor stays.
        </li>
        <li>
          <strong>The sibling page in the same family.</strong> If you have png-to-jpg, the
          jpg-to-webp page should be one click away, and both should be listed in a hub page.
        </li>
      </ul>

      <h2 id="structured-data">Structured data that earns something</h2>
      <p>
        Schema is not a ranking factor; it is a way to be understood and, sometimes, to be
        presented differently. Three types are worth the markup on a tool site:
      </p>
      <ul>
        <li>
          <strong>SoftwareApplication</strong> with <code>applicationCategory</code>,{" "}
          <code>operatingSystem</code>, <code>offers</code> at price 0 and a{" "}
          <code>featureList</code>. It describes what the tool is, in a vocabulary the crawler
          already knows.
        </li>
        <li>
          <strong>FAQPage</strong> on pages with genuine questions and answers. Only mark up what
          is visibly on the page — duplicated invisible Q&amp;A is exactly what the guidelines
          warn about.
        </li>
        <li>
          <strong>BreadcrumbList</strong> so the path (Tools → Image → Converter) is explicit
          rather than guessed.
        </li>
      </ul>
      <p>
        Validate with the Rich Results Test after every change. A malformed block is worse than no
        block, because it tells the crawler something untrue.
      </p>

      <StatCallout
        eyebrow="The one that compounds"
        figure="Every tool page should link to at least two others."
        note="A site where each page links to two siblings is a site a crawler can walk in one pass — and a visitor can walk without going back to the menu."
      />

      <h2 id="speed">Speed is part of the page, not a separate project</h2>
      <p>
        A tool page is judged by the same Core Web Vitals as anything else, and tool pages tend to
        carry extra weight: screenshots, before/after examples, diagrams, sometimes a video. The
        fixes are the usual ones, which is why they are easy to put off:
      </p>
      <ul>
        <li>Resize every illustration to the size it renders at, then compress it.</li>
        <li>Set <code>width</code> and <code>height</code> so the layout does not shift as images arrive.</li>
        <li>Do not lazy-load the largest image in the first screen; that is usually the LCP element.</li>
        <li>Keep the interactive tool off the critical path — a heavy workspace should load when it is used, not before the heading is readable.</li>
      </ul>
      <p>
        <Link href="/tools/image-optimizer">Image Optimizer</Link> and{" "}
        <Link href="/tools/image-resizer">Image Resizer</Link> are the two tools that do this work
        for the screenshots you are about to add.{" "}
        <Link href="/blog/why-image-optimization-is-critical-for-fast-seo-growth">
          Why image optimization is critical for fast SEO growth
        </Link>{" "}
        covers the measurement side.
      </p>

      <h2 id="sitemaps-and-indexing">Sitemaps, canonicals and what gets indexed</h2>
      <ul>
        <li>
          <strong>Generate the sitemap from the routes, not by hand.</strong> A hand-written
          sitemap goes stale the day the next page ships.
        </li>
        <li>
          <strong>Include every indexable page, exclude the rest.</strong> Account pages, saved
          vaults and result URLs should not be in it.
        </li>
        <li>
          <strong>Check what actually got indexed</strong> a fortnight after launch, not the day
          after. New tool pages often need one internal link from an established page before they
          are crawled.
        </li>
        <li>
          <strong>Watch for near-duplicates.</strong> Ten conversion pages with identical copy and
          one changed word will compete with each other; give each one its own real content.
        </li>
      </ul>

      <h2 id="the-checklist">The checklist</h2>
      <ol>
        <li>One intent per page, stated in a single sentence.</li>
        <li>Title names the task; brand comes second.</li>
        <li>A meta description written for a person, unique to the page.</li>
        <li>One H1, matching the intent, with real subheadings below it.</li>
        <li>Limits, steps and caveats on the page — the things people search for.</li>
        <li>Two to four internal links to the next step, the guide and the family.</li>
        <li>Canonical on the page, pointing at the one URL you want indexed.</li>
        <li>SoftwareApplication, FAQPage and BreadcrumbList markup, validated.</li>
        <li>Every image resized, compressed and given width and height.</li>
        <li>Interactive workspace out of the critical rendering path.</li>
        <li>Sitemap generated from routes, with private pages excluded.</li>
        <li>A fortnightly index check, not a launch-day guess.</li>
      </ol>

      <ArticleCta
        eyebrow="Start with the pages that already get traffic"
        title="See exactly what changed before you publish it."
        body="Compare two versions of a template in the browser, keep the change small, and keep the last two comparisons for reference."
        href="/tools/code-diff-checker"
        label="Open the Code Diff Checker"
      />

      <div id="faq">
        <ToolFaqAccordion faqs={faqs} title="Tool page SEO, answered." layout="article" />
      </div>
    </div>
  );
}
