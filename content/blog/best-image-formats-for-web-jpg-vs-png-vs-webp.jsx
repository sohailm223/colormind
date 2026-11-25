import Link from "next/link";
import { ArticleCta, CompareTable, StatCallout } from "./parts";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { CODED_POST_META } from "./postMeta";

const SLUG = "best-image-formats-for-web-jpg-vs-png-vs-webp";

const faqs = CODED_POST_META[SLUG].faqs;

const formats = [
  [
    "JPEG",
    "Photographs and anything with gradients",
    "Lossy by design; re-saving wears it down",
  ],
  ["PNG", "Screenshots, UI, logos that need transparency", "Large files for photographic content"],
  ["WebP", "The default for almost everything on the web", "Older workflows that demand PNG or JPEG"],
  ["AVIF", "Small files at equal quality, where support allows", "Encoding time and tooling gaps"],
  ["GIF", "Almost nothing new — animation has better options", "Photographs, gradients, long clips"],
  ["SVG", "Logos, icons and diagrams that stay crisp", "Anything a camera made"],
];

export const tableOfContents = [
  ["the-short-answer", "The short answer"],
  ["jpeg", "JPEG: the photograph format"],
  ["png", "PNG: the exact-pixels format"],
  ["webp", "WebP: the web default"],
  ["avif-gif-and-svg", "AVIF, GIF and SVG in one paragraph each"],
  ["how-to-choose", "How to choose without overthinking it"],
  ["dimensions-before-compression", "Dimensions before compression"],
  ["convert-and-compare", "Convert and compare on your own file"],
  ["faq", "Questions, answered"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function BestImageFormatsForWeb() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        The format question is usually asked backwards. People want to know which format is best
        before they have decided what the image is for — and the answer changes completely between
        a photograph, a screenshot and a logo. Decide the job first, and the format picks itself.
      </p>

      <h2 id="the-short-answer">The short answer</h2>
      <CompareTable
        head={["Format", "Use it for", "Watch out for"]}
        rows={formats}
        highlightColumn={1}
      />
      <p>
        If you remember one line: <strong>photographs want a photographic codec, graphics want an
        exact one, and everything you can convert to WebP should probably be WebP.</strong>
      </p>

      <h2 id="jpeg">JPEG: still the safe photograph format</h2>
      <p>
        JPEG compresses by throwing away detail your eye is unlikely to miss — fine gradients and
        high-frequency noise are simplified, which is why a photograph survives the treatment and
        a screenshot does not. Text, thin lines and hard edges pick up visible ringing and blur,
        which is why a JPEG of a screenshot always looks slightly wrong.
      </p>
      <p>
        JPEG is lossy and <em>generational</em>: every time you open a JPEG, edit it and save it
        again, you compress an already-compressed image. Keep one untouched master and export from
        that, never from the last export.
      </p>
      <p>
        JPEG also has no alpha channel. If you need a transparent background, it is the wrong
        format before you start.
      </p>

      <h2 id="png">PNG: exact pixels, and the price that comes with them</h2>
      <p>
        PNG is lossless. Every pixel you save comes back identical, transparency is fully
        supported, and hard edges stay hard. That makes it the right choice for screenshots, UI
        captures, diagrams and logos with transparency.
      </p>
      <p>
        The cost is size: PNG was built for exactness, not for photographs. A PNG of a hero photo
        is often several times heavier than the same picture as a JPEG or WebP, and no amount of
        optimization settings will close that gap, because the format is doing exactly what you
        asked of it.
      </p>

      <h2 id="webp">WebP: the format the web actually settled on</h2>
      <p>
        WebP does both jobs. It has a lossy mode for photographs and a lossless mode for graphics,
        it supports transparency and animation, and every current browser can render it. Google’s
        own documentation for the format puts lossless WebP around a quarter smaller than the
        equivalent PNG, with lossy mode going considerably further on photographic content.
      </p>
      <p>
        For most sites the practical rule is simple: if it is an image that renders in a browser,
        try WebP first. Keep the PNG or JPEG as the master you edit, and treat the WebP as the
        build output.
      </p>

      <h2 id="avif-gif-and-svg">AVIF, GIF and SVG in one paragraph each</h2>
      <p>
        <strong>AVIF</strong> is the newest of the three general-purpose formats and it can beat
        WebP on file size at equal quality, particularly on large photographic images. The trade
        is tooling: encoding takes longer, some editors still cannot open it, and very old browsers
        cannot display it. Serving it alongside WebP in a <code>&lt;picture&gt;</code> element is
        the usual compromise.
      </p>
      <p>
        <strong>GIF</strong> survives for one reason: it animates everywhere. It is also limited to
        256 colours per frame and produces surprisingly large files for anything with gradients.
        A short video file, or an animated WebP, is almost always smaller and better looking.
      </p>
      <p>
        <strong>SVG</strong> is not an image format in the same sense at all — it is markup that
        describes shapes. For logos, icons and diagrams it is unbeatable: it scales to any size,
        stays sharp on every display, and is usually a fraction of the weight of a bitmap. It is
        the wrong tool for photographs, and it needs care with accessibility and with
        optimization, but for interface graphics there is nothing close.
      </p>

      <StatCallout
        eyebrow="The decision that matters more than the format"
        figure="Ship the pixels you display — no more."
        note="A perfectly compressed 2400px image shown at 720px is still wasting two thirds of its bytes before quality even enters the conversation."
      />

      <h2 id="how-to-choose">How to choose without overthinking it</h2>
      <ol>
        <li><strong>Is it a logo, icon or diagram?</strong> Use SVG. Stop here.</li>
        <li><strong>Is it a screenshot, interface capture or a graphic that needs transparency?</strong> Start from PNG for the master, publish WebP.</li>
        <li><strong>Is it a photograph or a rendered illustration?</strong> Publish WebP, or AVIF with a WebP fallback if you are chasing the last few kilobytes.</li>
        <li><strong>Is it animated?</strong> Prefer a video format; if it must be an image, animated WebP beats GIF.</li>
        <li><strong>Is a platform refusing anything but JPEG or PNG?</strong> Send the required format, as small as you can make it, and know you have left something on the table.</li>
      </ol>
      <p>
        Two formats of the same picture are cheap to keep and easy to serve — a{" "}
        <code>&lt;picture&gt;</code> element with a WebP source and a JPEG fallback costs a few
        lines and covers the whole audience:
      </p>
      <pre><code>{`<picture>
  <source srcSet="hero.webp" type="image/webp" />
  <img src="hero.jpg" alt="Describe the image" width="1200" height="675" />
</picture>`}</code></pre>
      <p>
        Note the <code>width</code> and <code>height</code> attributes. They let the browser
        reserve the space before the image arrives, which is how you avoid the layout shift that
        makes a fast page feel unstable.
      </p>

      <h2 id="dimensions-before-compression">Dimensions before compression</h2>
      <p>
        This is the part that gets skipped. Compression reduces the cost of each pixel; resizing
        removes pixels that were never going to be displayed. If a hero image renders at 720 CSS
        pixels on a 2× display, it needs about 1440 real pixels across. Serving 2400 costs you
        roughly two and a half times the bytes before the encoder has done anything.
      </p>
      <p>
        So the order is: decide the largest size it renders at, resize to that, then compress, then
        convert. Doing it the other way round means optimizing bytes you should not be sending at
        all.
      </p>

      <h2 id="convert-and-compare">Convert and compare on your own file</h2>
      <p>
        Every figure above is a generalisation. Your image is the only benchmark that matters, and
        the honest way to settle the question is to convert it and look at both versions.
      </p>
      <ul>
        <li>
          <Link href="/tools/image-converter/png-to-jpg">Image Converter</Link> moves a file
          between PNG, JPG, WebP, AVIF and GIF — 24 MB per file, up to 10 files at a time.
        </li>
        <li>
          <Link href="/tools/image-optimizer">Image Optimizer</Link> shows the result next to the
          original with the before and after sizes, so you can judge the trade at a glance.
        </li>
        <li>
          <Link href="/tools/image-resizer">Image Resizer</Link> fixes the dimensions, which is
          the change worth making first.
        </li>
        <li>
          <Link href="/blog/png-to-webp-how-much-smaller">PNG to WebP: how much smaller are the
          files, really?</Link> walks through one conversion in detail, numbers included.
        </li>
      </ul>

      <section className="my-12 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h2>Convert a specific format</h2>
        <p>
          These focused converter pages keep the intended output selected while you upload and compare your own files.
        </p>
        <ul>
          <li><Link href="/tools/image-converter/gif-to-jpg">Convert GIF to JPG</Link> for a still image.</li>
          <li><Link href="/tools/image-converter/gif-to-webp">Convert GIF to WebP</Link> for modern web animation and transparency.</li>
          <li><Link href="/tools/image-converter/gif-to-avif">Convert GIF to AVIF</Link> for modern browser delivery.</li>
          <li><Link href="/tools/image-converter/avif-to-png">Convert AVIF to PNG</Link> for lossless editing workflows.</li>
          <li><Link href="/tools/image-converter/heic-to-png">Convert HEIC to PNG</Link> for compatible iPhone-photo exports.</li>
        </ul>
      </section>

      <ArticleCta
        eyebrow="Try it on the image in front of you"
        title="Convert an image between PNG, JPG, WebP, AVIF and GIF."
        body="No account, no watermark, no stored copy. Compare the two versions before you ship either."
        href="/tools/image-converter/png-to-jpg"
        label="Open the Image Converter"
      />

      <div id="faq">
        <ToolFaqAccordion faqs={faqs} title="Image format questions, answered." layout="article" />
      </div>
    </div>
  );
}
