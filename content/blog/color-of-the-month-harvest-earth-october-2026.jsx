import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const palette = [
  {
    id: "forest-olive",
    name: "Forest Olive",
    hex: "#596447",
    description:
      "A grounded green inspired by foliage, woodland landscapes, and natural textures. Its muted character feels considered rather than bright.",
    tryFor: "Brand identities, website sections, nature-led designs, and editorial layouts.",
  },
  {
    id: "burnt-terracotta",
    name: "Burnt Terracotta",
    hex: "#B65D3A",
    description:
      "A warm, reddish brown that recalls clay, natural pigments, and sunlit earth. Use it to create contrast or draw attention to a detail.",
    tryFor: "Call-to-action accents, product packaging, social graphics, and warm brand details.",
  },
  {
    id: "harvest-gold",
    name: "Harvest Gold",
    hex: "#D5A64A",
    description:
      "A soft golden tone that brings brightness without the sharpness of a saturated yellow. It balances the deeper shades.",
    tryFor: "Small highlights, illustrations, labels, and seasonal campaign details.",
  },
  {
    id: "warm-cream",
    name: "Warm Cream",
    hex: "#F4EFE5",
    description:
      "A breathable neutral that gives the stronger colors room. It is a warmer foundation than pure white.",
    tryFor: "Page backgrounds, cards, content sections, stationery, and negative space.",
  },
  {
    id: "deep-cocoa",
    name: "Deep Cocoa",
    hex: "#352923",
    description:
      "A rich, dark brown that adds structure without the starkness of pure black. It gives the composition a calm anchor.",
    tryFor: "Headlines, brand typography, premium packaging, and dark interface sections.",
  },
];

const colorRelationships = [
  {
    title: "Olive + cream",
    text: "A calm, natural foundation for websites and brand identities.",
  },
  {
    title: "Olive + terracotta",
    text: "A distinctive contrast for campaigns, packaging, and visual storytelling.",
  },
  {
    title: "Gold + cocoa",
    text: "A warm pairing for editorial details and premium design concepts.",
  },
  {
    title: "Cream + cocoa",
    text: "A simple, readable foundation for typography and content-heavy pages.",
  },
];

export const tableOfContents = [
  ["the-harvest-earth-color-palette", "The Harvest Earth color palette"],
  ["why-these-five-colors-work-together", "Why these five colors work together"],
  ["interior-design", "Use it in interior design"],
  ["brand-identity", "Use it in a brand identity"],
  ["web-design", "Use it in web design"],
  ["social-media-and-packaging", "Social media and packaging"],
  ["create-your-own-combinations", "Create your own combinations"],
  ["final-thoughts", "Final thoughts"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function HarvestEarthColorOfTheMonth() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        Some color combinations feel naturally balanced. They bring together warmth, depth, and
        softness without competing for attention. Harvest Earth is PixHolm&apos;s October 2026
        palette, inspired by autumn landscapes, golden sunlight, natural materials, and the rich
        tones of the changing season.
      </p>
      <p>
        This earthy color palette combines forest olive, burnt terracotta, harvest gold, warm
        cream, and deep cocoa. Together, the five shades offer a flexible starting point for web
        design, brand identity, social graphics, interiors, and product packaging.
      </p>
      <p>
        Whether you&apos;re building a visual identity or looking for a new creative direction,
        Harvest Earth can help a design feel warm, grounded, and timeless. Explore the palette,
        save the HEX codes, and adapt the proportions to your own project.
      </p>

      <figure className="my-10 overflow-hidden rounded-[2rem] border border-[#352923]/10 bg-[#F4EFE5]">
        <Image
          src="/harvest-earth-palette.svg"
          alt="An autumn landscape illustration with Forest Olive, Burnt Terracotta, Harvest Gold, Warm Cream, and Deep Cocoa palette swatches."
          width={1400}
          height={900}
          className="h-auto w-full"
        />
        <figcaption className="px-5 py-4 text-[15px] leading-6 text-slate-600 sm:px-6">
          Harvest Earth: five colors drawn from the landscape, from muted olive to deep cocoa.
        </figcaption>
      </figure>

      <h2 id="the-harvest-earth-color-palette">The Harvest Earth Color Palette</h2>
      <p>
        Each color has its own character, but the palette works best when the shades are used
        together with a clear visual hierarchy. Start with the swatches below, then choose one
        dominant color, a supporting shade, a neutral, and one or two accents.
      </p>

      <div className="my-9 grid gap-4 sm:grid-cols-2">
        {palette.map((color, index) => (
          <section
            key={color.id}
            className="overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white/70"
          >
            <div
              role="img"
              aria-label={`${color.name} color swatch, ${color.hex}`}
              className="h-24 sm:h-28"
              style={{ backgroundColor: color.hex }}
            />
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 id={color.id} className="m-0 font-heading text-2xl font-normal leading-tight text-slate-950">
                  <span className="mr-2 font-highlight text-[15px] text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {color.name}
                </h3>
                <code className="rounded-lg bg-[#f3f1eb] px-2.5 py-1 font-mono text-[15px] font-semibold text-slate-700">
                  {color.hex}
                </code>
              </div>
              <p className="mt-3 text-[15px] leading-7 text-slate-600">{color.description}</p>
              <p className="mt-3 text-[15px] leading-7 text-slate-600">
                <strong className="text-slate-900">Try it for:</strong> {color.tryFor}
              </p>
            </div>
          </section>
        ))}
      </div>

      <h2 id="why-these-five-colors-work-together">Why These Five Colors Work Together</h2>
      <p>
        Forest Olive establishes a natural foundation. Burnt Terracotta introduces warmth, while
        Harvest Gold adds a lighter accent. Warm Cream keeps the composition open and breathable,
        and Deep Cocoa creates contrast and structure.
      </p>
      <div className="my-8 grid gap-3 sm:grid-cols-2">
        {colorRelationships.map((pair) => (
          <div key={pair.title} className="rounded-[1.25rem] bg-[color-mix(in_srgb,var(--nk-primary)_9%,#fbfaf7)] p-5">
            <h3 className="m-0 font-heading text-xl font-normal text-slate-950">{pair.title}</h3>
            <p className="mt-2 text-[15px] leading-7 text-slate-600">{pair.text}</p>
          </div>
        ))}
      </div>
      <p>
        You don&apos;t need to use every color equally. A practical starting point is one dominant
        color, one supporting color, a neutral background, and one or two accents. For example,
        use Warm Cream for a page background, Deep Cocoa for headings, Forest Olive for navigation
        or a prominent section, and Burnt Terracotta for a selected button. Reserve Harvest Gold
        for smaller highlights.
      </p>

      <div className="article-stat-callout my-10 rounded-[1.75rem] bg-[color-mix(in_srgb,var(--nk-ink,#151310)_82%,var(--nk-primary,#6c7960))] px-6 py-8 text-[#f6f3ee] md:px-9 md:py-10">
        <span className="relative font-highlight text-[15px] uppercase tracking-[0.2em] text-[#d4dfc6]">
          A useful starting ratio
        </span>
        <p className="relative mt-4 max-w-3xl font-heading text-2xl leading-relaxed text-[#f6f3ee] md:text-3xl">
          Let one color lead. Give the neutral room to breathe. Use the strongest accents sparingly.
        </p>
      </div>

      <h2 id="interior-design">How to Use the Harvest Earth Palette in Interior Design</h2>
      <p>
        Earthy colors can help create a warm, cohesive interior. Consider Forest Olive on an accent
        wall, Warm Cream across larger surfaces, and Deep Cocoa in furniture details or frames.
        Burnt Terracotta can appear in cushions, throws, ceramics, or decorative accessories, while
        Harvest Gold adds a subtle highlight through lighting or smaller objects.
      </p>
      <p>
        The key is to balance darker shades with lighter surfaces. In smaller rooms, use Warm Cream
        as the dominant color and introduce olive and terracotta through accessories. In a larger
        space, Forest Olive can become a more prominent feature.
      </p>
      <blockquote>
        Treat the palette as inspiration, not a strict decorating formula. Lighting, materials,
        finishes, and the surrounding environment can all change how a color appears.
      </blockquote>

      <h2 id="brand-identity">How to Use Harvest Earth in a Brand Identity</h2>
      <p>
        A brand palette should do more than look attractive. It should help create a recognizable,
        consistent visual identity. Harvest Earth can suit concepts connected to natural products,
        sustainable living, handmade goods, home furnishings, food, lifestyle, and premium creative
        services.
      </p>
      <ul>
        <li><strong>Primary brand color:</strong> Forest Olive</li>
        <li><strong>Secondary brand color:</strong> Burnt Terracotta</li>
        <li><strong>Accent color:</strong> Harvest Gold</li>
        <li><strong>Background color:</strong> Warm Cream</li>
        <li><strong>Typography and dark details:</strong> Deep Cocoa</li>
      </ul>
      <p>
        These roles are a starting point, not a universal formula. The best assignments depend on
        the brand&apos;s audience, personality, and intended applications. Reuse the same roles
        across your website, packaging, social templates, and presentations to create a more
        consistent experience.
      </p>

      <h2 id="web-design">How to Use Harvest Earth in Web Design</h2>
      <p>
        The palette can provide a useful starting point for a website&apos;s visual system. One
        possible arrangement is Warm Cream for the page background, Deep Cocoa for headings,
        Forest Olive for primary sections, Burnt Terracotta for selected accents, and Harvest Gold
        for small highlights.
      </p>
      <p>
        For buttons and links, test foreground and background colors for sufficient contrast. A
        combination that looks attractive in a palette preview may not be readable when applied to
        small text. In particular, check accent colors against the exact text size and weight you
        plan to use.
      </p>
      <p>For a CSS project, define the colors as reusable custom properties:</p>
      <pre><code>{`:root {
  --color-forest-olive: #596447;
  --color-burnt-terracotta: #B65D3A;
  --color-harvest-gold: #D5A64A;
  --color-warm-cream: #F4EFE5;
  --color-deep-cocoa: #352923;
}

body {
  background-color: var(--color-warm-cream);
  color: var(--color-deep-cocoa);
}

.button-primary {
  background-color: var(--color-forest-olive);
  color: var(--color-warm-cream);
}

.button-accent {
  background-color: var(--color-burnt-terracotta);
  color: var(--color-warm-cream);
}`}</code></pre>
      <p>
        Named variables make the palette easier to reuse and adjust. Before shipping a site, verify
        contrast for every text-and-background pairing you plan to use.
      </p>

      <h2 id="social-media-and-packaging">Harvest Earth for Social Media and Product Packaging</h2>
      <p>
        The palette also adapts well to social campaigns, product labels, packaging, and promotional
        graphics. For social posts, use Warm Cream as a background, Deep Cocoa for headings, and
        the remaining shades for blocks, borders, and supporting graphics. Repeating the same color
        roles across a campaign helps the posts feel related.
      </p>
      <p>
        For packaging, Forest Olive and Burnt Terracotta can provide strong visual anchors, while
        Warm Cream creates room for product information. Harvest Gold can highlight a label or
        small detail. The palette can also guide choices for photo backgrounds, props, fabric,
        paper, and natural materials. Adapt it to the product rather than applying every color to
        every design.
      </p>

      <h2 id="create-your-own-combinations">Create Your Own Color Combinations with PixHolm</h2>
      <p>
        Found a color you love? Use it as the starting point for your next design. PixHolm&apos;s
        Color Palette Generator lets you browse curated combinations, while Palette Studio helps
        you build and export a palette for your own project.
      </p>
      <ul>
        <li>
          Browse curated combinations in the <Link href="/tools/color-palette">Color Palette Generator</Link>.
        </li>
        <li>
          Create, refine, and export your own system in <Link href="/tools/palette-studio">Palette Studio</Link>.
        </li>
        <li>
          Read more design and workflow notes in the <Link href="/blog">PixHolm Dispatch</Link>.
        </li>
        <li>
          Find more resources in <Link href="/tools">PixHolm&apos;s creative tools</Link>.
        </li>
      </ul>

      <h2 id="final-thoughts">Final Thoughts</h2>
      <p>
        Harvest Earth is a reminder that a strong color palette doesn&apos;t need to be complicated.
        Forest Olive provides a natural foundation, Burnt Terracotta brings warmth, Harvest Gold
        adds brightness, Warm Cream creates space, and Deep Cocoa gives the composition depth.
      </p>
      <p>
        Save the HEX codes, experiment with different proportions, and adapt the palette to your
        own creative direction. Explore more color inspiration with PixHolm and find the shades
        that bring your next project to life.
      </p>
      <p className="mt-8 font-highlight text-[15px] uppercase tracking-[0.12em] text-slate-500">
        Harvest Earth is PixHolm&apos;s featured Color of the Month palette for October 2026.
      </p>
      <Link
        href="/tools/color-palette"
        className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--nk-ink,#151310)] px-6 py-3 font-highlight text-[15px] font-semibold uppercase tracking-[0.12em] !text-[#f6f3ee] !no-underline transition hover:bg-[var(--nk-primary-ink,#56604c)]"
      >
        Explore color palettes
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
      <p className="mt-6 inline-flex items-center gap-2 text-[15px] text-slate-500">
        <CheckCircle2 className="h-4 w-4 text-[var(--nk-primary-ink,#56604c)]" aria-hidden="true" />
        Five HEX values, one flexible autumn palette.
      </p>
    </div>
  );
}
