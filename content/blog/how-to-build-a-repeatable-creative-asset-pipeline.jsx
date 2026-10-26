import Link from "next/link";
import { ArticleCta, StatCallout, StepList } from "./parts";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { CODED_POST_META } from "./postMeta";

const SLUG = "how-to-build-a-repeatable-creative-asset-pipeline";

const faqs = CODED_POST_META[SLUG].faqs;

const steps = [
  {
    title: "Write the asset list first",
    detail:
      "One line per deliverable: what it is, where it appears, the pixel size it renders at, and the format the destination accepts. This is the document that stops the fifth round of “can you also send it square?”.",
  },
  {
    title: "Keep one master per asset",
    detail:
      "The master is the biggest, least processed version you own — the camera file, the design export, the vector. Every published size comes from it. Never re-export from a previous export.",
  },
  {
    title: "Name files so the list sorts itself",
    detail:
      "A convention like project-purpose-size.extension means a folder can be read without opening anything, and it survives being zipped, emailed or handed to someone else.",
  },
  {
    title: "Resize before you compress",
    detail:
      "Cut each asset to the largest size it is displayed at, in the aspect ratio the layout actually uses. Compression is cheap to redo; sending the wrong dimensions is the expensive mistake.",
  },
  {
    title: "Compress and compare",
    detail:
      "Compress, then look at the result against the original at the size it will be seen. If the difference is invisible at that size, keep the smaller file and move on.",
  },
  {
    title: "Convert as the last step",
    detail:
      "Convert the finished, correctly sized file into the format the destination serves. The conversion is the output, not the working copy.",
  },
  {
    title: "Hand off on a link that expires",
    detail:
      "Send the batch through a drop link with a six-digit key instead of a permanent shared folder. The recipient downloads it once, and the files stop existing on their own.",
  },
];

export const tableOfContents = [
  ["what-repeatable-means", "What “repeatable” actually means"],
  ["the-seven-steps", "The seven steps"],
  ["naming-that-survives", "A naming convention that survives a handover"],
  ["the-tools-in-order", "The tools, in the order you use them"],
  ["what-breaks-a-pipeline", "What breaks a pipeline"],
  ["the-checklist", "The checklist to run today"],
  ["faq", "Questions, answered"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function RepeatableAssetPipeline() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        Most teams do not have an asset problem, they have a repetition problem. The same five
        decisions — what size, what format, what name, what quality, who gets it — get made again
        for every campaign, by whoever happens to be free, from memory. A pipeline is just those
        decisions written down once, then followed in an order that does not undo itself.
      </p>

      <h2 id="what-repeatable-means">What “repeatable” actually means</h2>
      <p>
        A pipeline is repeatable when a second person can run it without asking you anything, and
        when the output is the same whoever runs it. That has three consequences worth stating
        plainly:
      </p>
      <ul>
        <li>
          <strong>It has an order.</strong> Steps that undo each other (compress, then resize,
          then re-compress) are not a pipeline, they are a loop.
        </li>
        <li>
          <strong>It has names.</strong> If a file cannot be identified without being opened, the
          pipeline leaks time at every handoff.
        </li>
        <li>
          <strong>It has an end.</strong> A batch is finished when it is delivered and verified —
          not when the last export lands in a folder somewhere.
        </li>
      </ul>

      <h2 id="the-seven-steps">The seven steps</h2>
      <StepList steps={steps} />

      <h2 id="naming-that-survives">A naming convention that survives a handover</h2>
      <p>
        You do not need a taxonomy. You need a pattern that encodes the four things people ask
        about: what it is, what it is for, how big it is, and what it is.
      </p>
      <pre><code>{`project-purpose-size.ext

acme-hero-2400.webp
acme-hero-1200.webp
acme-hero-600.webp
acme-product-shot-1200x900.webp
acme-logo-mark.svg`}</code></pre>
      <p>
        Lowercase, hyphens rather than spaces, and the size as it renders. Two useful rules follow
        from it: a folder listing becomes a manifest, and “which file is live?” is answered by the
        name rather than by whoever remembers.
      </p>

      <h2 id="the-tools-in-order">The tools, in the order you use them</h2>
      <p>
        The pipeline above maps onto four tools on this site, used in a specific order. Each one is
        free, needs no account, and takes the output of the previous step.
      </p>
      <ol>
        <li>
          <strong><Link href="/tools/image-resizer">Image Resizer</Link> — dimensions.</strong>
          Produce every size on the asset list in the aspect ratio the layout uses. Do this first:
          compressing a file you are about to resize wastes the pass.
        </li>
        <li>
          <strong><Link href="/tools/image-optimizer">Image Optimizer</Link> — weight.</strong>
          Compress the resized files, up to 10 MB each and 20 at a time, and compare each result
          against its original before accepting it.
        </li>
        <li>
          <strong><Link href="/tools/image-converter/png-to-jpg">Image Converter</Link> —
          format.</strong> Convert the finished files into what the destination serves, or produce
          two formats where a fallback is needed.
        </li>
        <li>
          <strong><Link href="/tools/filedrops">FileDrops</Link> — delivery.</strong> Upload the
          batch, share the link, and read out the six-digit key for the person receiving it. The
          drop expires on its own, so nothing is left sitting in a shared drive afterwards.
        </li>
      </ol>
      <p>
        One more tool earns a place if you edit templates as part of the work:{" "}
        <Link href="/tools/code-diff-checker">Code Diff Checker</Link> shows exactly what changed
        between two versions of a file, which is how you keep an image-swap change small enough to
        review.
      </p>

      <StatCallout
        eyebrow="The rule that saves the most time"
        figure="Decide once per batch, not once per file."
        note="Sizes, quality and format are batch decisions. Making them per file is how an afternoon of exports turns into three days of “which version did we send?”."
      />

      <h2 id="what-breaks-a-pipeline">What breaks a pipeline</h2>
      <ul>
        <li>
          <strong>Re-exporting from exports.</strong> Each save of an already-compressed file
          degrades it a little more, and nobody notices until the third generation.
        </li>
        <li>
          <strong>Wrong aspect ratio at the last step.</strong> Cropping after compression means
          compressing pixels you then throw away — and re-encoding everything you kept.
        </li>
        <li>
          <strong>Permanent handoff folders.</strong> A shared drive never expires, so the folder
          becomes the archive by accident, with five generations of the same logo in it.
        </li>
        <li>
          <strong>No verification step.</strong> If nobody opens the delivered batch and checks a
          file end to end, the first person to find the mistake is the client.
        </li>
        <li>
          <strong>Undocumented settings.</strong> “Quality 80-ish” is not a specification. Write
          the number down, and the next person can reproduce your output without you.
        </li>
      </ul>

      <h2 id="the-checklist">The checklist to run today</h2>
      <ol>
        <li>Asset list written, with a render size and a destination format for each line.</li>
        <li>One master per asset, stored where it will not be overwritten by an export.</li>
        <li>Filenames follow one pattern, lowercase, with the size in the name.</li>
        <li>Every asset resized to the largest size it displays at.</li>
        <li>Every asset compressed, and compared against its original at display size.</li>
        <li>Formats converted as the final step; fallbacks produced where needed.</li>
        <li>Delivery link created, key noted, expiry length chosen deliberately.</li>
        <li>One delivered file opened and checked end to end before anyone is told it is ready.</li>
      </ol>

      <ArticleCta
        eyebrow="Start the pipeline at step four"
        title="Resize a batch to the sizes you actually publish."
        body="Preset social, ad and web sizes, or set your own. Everything is processed on your device — nothing is uploaded to resize it."
        href="/tools/image-resizer"
        label="Open the Image Resizer"
      />

      <div id="faq">
        <ToolFaqAccordion faqs={faqs} title="Asset pipeline questions, answered." layout="article" />
      </div>
    </div>
  );
}
