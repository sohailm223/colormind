import Link from "next/link";
import { LIVE_TOOLS } from "@/data/tools";
import { getProTipCategory, getProTipsForCategory } from "@/data/proTips";
import { getBlogPosts } from "@/lib/blog/service";
import { TOOL_CATEGORY_META, categoryHref } from "@/lib/toolsDirectory";
import Masthead from "@/components/home-v2/Masthead";
import ToolIndexTable from "@/components/home-v2/ToolIndexTable";
import InlineContrastCheck from "@/components/home-v2/InlineContrastCheck";
import WorkflowSteps from "@/components/home-v2/WorkflowSteps";
import Faq from "@/components/home-v2/Faq";
import Reveal from "@/components/home-v2/Reveal";
import {
  DoubleRule,
  EditorialLink,
  InkButton,
  Kicker,
  Numeral,
  OutlineButton,
  Rule,
  SHELL,
  SectionMark,
} from "@/components/home-v2/EditorialPrimitives";

export const revalidate = 900;

/* ------------------------------------------------------------------ *
 * Second-edition homepage.
 *
 * Additive by design: the live homepage at `/` is untouched and still the
 * canonical front page. This route is a private preview — self-canonical,
 * noindex, and deliberately absent from sitemap.js. To promote it later:
 * add it to the sitemap, flip `robots` below to index, and repoint `/`.
 * ------------------------------------------------------------------ */

export const metadata = {
  title: {
    absolute: "ColorMind — The Second Edition (Home V2)",
  },
  description:
    "A preview of the next ColorMind.space home page: an editorial index of ten free browser tools for image, colour, security and developer work.",
  alternates: {
    canonical: "/home-v2",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  openGraph: {
    title: "ColorMind — The Second Edition",
    description:
      "An editorial index of ten free browser tools: image optimiser, resizer, converter, palette studio, colorlens, password generator, FileDrops and more.",
    url: "/home-v2",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorMind.space second edition" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ColorMind — The Second Edition",
    description: "A preview of the next ColorMind.space home page.",
    images: ["/og-main.png"],
  },
};

const FAQ_ITEMS = [
  {
    question: "Is anything uploaded to a server?",
    answer:
      "For the image optimiser, resizer, converter, palette and diff tools, no. Files are read into your browser and processed there, which is why they stay fast regardless of file size. FileDrops is the deliberate exception: it exists to move a file to somebody else, so it uploads to storage and returns an expiring link.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. Every live tool works without signing in. An account exists only if you want to keep something: saved palettes, a password vault, or the list of FileDrops you have sent.",
  },
  {
    question: "What does it cost?",
    answer:
      "Nothing, and there are no tiers, credits or export paywalls. The tools are single-purpose utilities rather than a product with a sales funnel, so there is no upsell waiting for you at the download button.",
  },
  {
    question: "Will image quality suffer?",
    answer:
      "The optimiser shows the original next to the compressed result and lets you trade size against quality with your own eyes, then keeps whichever you prefer. Formats offered are PNG, JPG, WebP and AVIF, with PNG output available when you need lossless.",
  },
  {
    question: "Can I use the output commercially?",
    answer:
      "Yes. Images, palettes, passwords and exports are yours to use, and no licence is applied to anything you create. Colours are named against recognised colour vocabulary for reference only.",
  },
  {
    question: "How does this version differ from the current homepage?",
    answer:
      "It is the same toolbox presented as an index rather than a landing page: a contents rail, numbered sections, a printable index of every tool, and one live artefact instead of several animated showcases. Both routes are live while the comparison runs.",
  },
];

const NOTE_SOURCES = [
  { topic: "performance", take: 2 },
  { topic: "next-js", take: 2 },
  { topic: "css", take: 2 },
];

const fieldNotes = NOTE_SOURCES.flatMap(({ topic, take }) => {
  const category = getProTipCategory(topic);
  return getProTipsForCategory(topic)
    .slice(0, take)
    .map((tip) => ({
      topic,
      topicName: category.name,
      slug: tip.slug,
      title: tip.title,
      summary: tip.summary,
      level: tip.level,
      href: `/pro-tips/${topic}/${tip.slug}`,
    }));
});

const formatDate = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

const today = new Date().toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const leadTools = LIVE_TOOLS.slice(0, 4);

export default async function HomeV2() {
  const posts = await getBlogPosts(3);
  const [leadPost, ...restPosts] = posts;

  return (
    <main className="bg-[#f6f3ee] text-[#151310] antialiased">
      <Masthead dateLabel={today} issue="No. 02" liveToolCount={LIVE_TOOLS.length} />

      <div className={SHELL}>
        {/* ---------------- 01 · The Index ---------------- */}
        <section className="pt-16">
          <SectionMark
            id="index"
            index="01"
            aside="The Index"
            title="Everything on the desk"
            standfirst="Ten tools, grouped by the work they belong to. No sign-up screens, no trial counters, no pro tier waiting at the end of the flow."
          />
          <Reveal className="mt-10">
            <ToolIndexTable tools={LIVE_TOOLS} title={`${LIVE_TOOLS.length} live · updated continuously`} />
          </Reveal>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Kicker>Browse by workflow</Kicker>
            {Object.entries(TOOL_CATEGORY_META).map(([category, meta]) => (
              <Link
                key={category}
                href={categoryHref(category)}
                className="font-highlight text-[11px] uppercase tracking-[0.18em] text-[#151310] underline decoration-[#151310]/25 underline-offset-4 transition hover:text-[#5d6a4a]"
              >
                {meta.title}
              </Link>
            ))}
          </div>
        </section>

        {/* ---------------- 02 · Why it works this way ---------------- */}
        <section className="pt-20">
          <SectionMark
            id="method"
            index="02"
            aside="Method"
            title="Why it works this way"
            standfirst="Three decisions shape every tool on this site, and they are the reason it feels different from most free utilities."
          />

          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <div className="space-y-10">
              <article>
                <Kicker tone="sage">i. Local by default</Kicker>
                <h3 className="mt-3 font-heading text-[clamp(1.5rem,2.6vw,1.95rem)] leading-tight">
                  Your files stay on your machine
                </h3>
                <p className="mt-4 max-w-[60ch] text-[15.5px] leading-[1.9] text-[#4a453d]">
                  Compression, resizing and conversion run inside the tab using the Canvas and WebAssembly APIs your
                  browser already ships. Nothing is queued on a server, so a full-resolution photograph processes as
                  quickly as a thumbnail, and there is no upload to wait for or to leak.
                </p>
              </article>

              <article>
                <Kicker tone="sage">ii. One job per tool</Kicker>
                <h3 className="mt-3 font-heading text-[clamp(1.5rem,2.6vw,1.95rem)] leading-tight">
                  Single-purpose beats an everything-editor
                </h3>
                <p className="mt-4 max-w-[60ch] text-[15.5px] leading-[1.9] text-[#4a453d]">
                  Each tool does one thing and gets out of the way. The optimiser does not also want to be your asset
                  manager; the diff checker does not want an account. Small surfaces are quicker to learn, faster to
                  load, and far easier to trust with work that matters.
                </p>
              </article>

              <article>
                <Kicker tone="sage">iii. No gate at the finish line</Kicker>
                <h3 className="mt-3 font-heading text-[clamp(1.5rem,2.6vw,1.95rem)] leading-tight">
                  Free means free at the download
                </h3>
                <p className="mt-4 max-w-[60ch] text-[15.5px] leading-[1.9] text-[#4a453d]">
                  There is no credit meter that runs out before your export, and no watermark added to prove you are on
                  the free plan. The utilities are maintained as a working desk for people who make things, not as a
                  funnel towards a subscription.
                </p>
              </article>
            </div>

            <div className="space-y-8">
              <InlineContrastCheck />
              <div className="border border-[#151310]/12 p-6">
                <Kicker tone="ink">What that buys you</Kicker>
                <ul className="mt-4 space-y-3">
                  {[
                    "Unlimited runs — nothing is counted or throttled.",
                    "Works offline once the page has loaded.",
                    "No account, no email, no verification step.",
                    "No watermark, credit line or export fee.",
                  ].map((item) => (
                    <li key={item} className="flex gap-3 text-[14.5px] leading-7 text-[#4a453d]">
                      <span aria-hidden="true" className="mt-[0.7em] block h-1.5 w-1.5 shrink-0 rounded-full bg-[#5d6a4a]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 03 · The working method ---------------- */}
        <section className="pt-20">
          <SectionMark
            id="practice"
            index="03"
            aside="Practice"
            title="The working method"
            standfirst="Most visits follow the same three moves. Here they are, in order, with the tool that handles each one."
          />

          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
            <Reveal>
              <WorkflowSteps />
            </Reveal>

            <Reveal delay={80} className="space-y-8">
              <div className="border border-[#151310]/12 bg-[#efeae1] p-6">
                <div className="flex items-center justify-between">
                  <Kicker tone="ink">Start here</Kicker>
                  <Numeral>Most used</Numeral>
                </div>
                <h3 className="mt-4 font-heading text-[clamp(1.8rem,3.2vw,2.3rem)] leading-[1.1]">Image Optimizer</h3>
                <p className="mt-3 max-w-[46ch] text-[14.5px] leading-7 text-[#4a453d]">
                  Drag in a batch, watch the before-and-after stack up, download the smaller files. Typically the first
                  tool anyone opens, and the fastest way to feel the difference.
                </p>
                <ol className="mt-5 space-y-2">
                  {["Drop PNG, JPG, WebP or AVIF files", "Set a target quality or take the default", "Download individually or as a ZIP"].map(
                    (step, index) => (
                      <li key={step} className="flex gap-3 text-[14px] leading-6 text-[#4a453d]">
                        <Numeral className="pt-0.5">{String(index + 1).padStart(2, "0")}</Numeral>
                        {step}
                      </li>
                    ),
                  )}
                </ol>
                <div className="mt-6 flex flex-wrap gap-3">
                  <InkButton href="/tools/image-optimizer">Open the optimiser</InkButton>
                  <OutlineButton href="/tools">All tools</OutlineButton>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Kicker tone="ink">Also on the desk</Kicker>
                  <EditorialLink href="/tools" className="text-[13px]">
                    See all {LIVE_TOOLS.length}
                  </EditorialLink>
                </div>
                <ToolIndexTable tools={leadTools} variant="compact" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------- 04 · Field notes ---------------- */}
        <section className="pt-20">
          <SectionMark
            id="notes"
            index="04"
            aside="Field notes"
            title="Short lessons from the bench"
            standfirst="The techniques that come up most often while working on performance, layout and shipping. Each one reads in about a minute."
          />

          <div className="mt-10 grid gap-x-12 gap-y-0 md:grid-cols-2">
            {fieldNotes.map((note, index) => (
              <Reveal key={note.href} delay={index * 40}>
                <Link href={note.href} className="group block border-b border-[#151310]/12 py-7">
                  <div className="flex items-center gap-3">
                    <Numeral>{String(index + 1).padStart(2, "0")}</Numeral>
                    <Kicker tone="sage">{note.topicName}</Kicker>
                    <span className="ml-auto font-highlight text-[11px] uppercase tracking-[0.16em] text-[#6b6459]">
                      {note.level}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-[clamp(1.3rem,2.2vw,1.6rem)] leading-snug text-[#151310] transition-colors group-hover:text-[#5d6a4a]">
                    {note.title}
                  </h3>
                  <p className="mt-2.5 max-w-[52ch] text-[14.5px] leading-[1.8] text-[#4a453d]">{note.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-2 font-highlight text-[11px] uppercase tracking-[0.18em] text-[#151310]">
                    Read the note
                    <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="mt-8">
            <EditorialLink href="/pro-tips">All pro tips, by topic</EditorialLink>
          </div>
        </section>

        {/* ---------------- 05 · The Journal ---------------- */}
        <section className="pt-20">
          <SectionMark
            id="journal"
            index="05"
            aside="The Journal"
            title="Longer reading"
            standfirst="Occasional writing on image weight, colour systems and the unglamorous work of keeping pages fast."
          />

          {posts.length ? (
            <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
              {leadPost ? (
                <Reveal>
                  <Link href={`/blog/${leadPost.slug}`} className="group block">
                    <Kicker tone="sage">{leadPost.category?.title || "Journal"}</Kicker>
                    <h3 className="mt-4 font-heading text-[clamp(1.9rem,3.6vw,2.7rem)] leading-[1.08] text-[#151310] transition-colors group-hover:text-[#5d6a4a]">
                      {leadPost.title}
                    </h3>
                    {leadPost.excerpt ? (
                      <p className="mt-4 max-w-[58ch] text-[15.5px] leading-[1.9] text-[#4a453d]">{leadPost.excerpt}</p>
                    ) : null}
                    <span className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-highlight text-[11px] uppercase tracking-[0.18em] text-[#6b6459]">
                      <span>{formatDate(leadPost.publishedAt)}</span>
                      <span aria-hidden="true" className="h-3 w-px bg-[#151310]/20" />
                      <span>{leadPost.readingTime} min read</span>
                      <span aria-hidden="true" className="h-3 w-px bg-[#151310]/20" />
                      <span className="text-[#151310] transition-colors group-hover:text-[#5d6a4a]">Read →</span>
                    </span>
                  </Link>
                </Reveal>
              ) : null}

              <div>
                {restPosts.map((post, index) => (
                  <Reveal key={post.slug} delay={index * 60}>
                    <Link href={`/blog/${post.slug}`} className="group block border-t border-[#151310]/12 py-6">
                      <div className="flex items-center justify-between gap-4">
                        <Kicker>{post.category?.title || "Journal"}</Kicker>
                        <Numeral>{post.readingTime} min</Numeral>
                      </div>
                      <h3 className="mt-3 font-heading text-[1.35rem] leading-snug text-[#151310] transition-colors group-hover:text-[#5d6a4a]">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-6 text-[#4a453d]">{post.excerpt}</p>
                    </Link>
                  </Reveal>
                ))}
                <div className="pt-6">
                  <EditorialLink href="/blog">Every article</EditorialLink>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-8 max-w-[60ch] text-[15px] leading-7 text-[#4a453d]">
              No articles have been published yet. The journal fills up as pieces are finished — the archive lives at{" "}
              <EditorialLink href="/blog">/blog</EditorialLink>.
            </p>
          )}
        </section>

        {/* ---------------- 06 · Questions ---------------- */}
        <section className="pt-20">
          <SectionMark
            id="questions"
            index="06"
            aside="Questions"
            title="Straight answers"
            standfirst="The things people ask before trusting a new tool with a client's photographs."
          />
          <Reveal className="mt-10">
            <Faq items={FAQ_ITEMS} />
          </Reveal>
        </section>

        {/* ---------------- Colophon ---------------- */}
        <footer className="pt-20">
          <DoubleRule />
          <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16">
            <div>
              <Kicker tone="ink">Colophon</Kicker>
              <p className="mt-4 max-w-[62ch] font-heading text-[clamp(1.4rem,2.4vw,1.8rem)] leading-[1.35] text-[#151310]">
                A working desk should be quiet, quick, and always where you left it.
              </p>
              <p className="mt-4 max-w-[62ch] text-[14px] leading-7 text-[#4a453d]">
                ColorMind.space is an independent browser-based toolkit. This second-edition layout is a preview served
                at <span className="font-highlight text-[13px]">/home-v2</span>; the live front page at{" "}
                <Link href="/" className="underline decoration-[#151310]/25 underline-offset-4 hover:text-[#5d6a4a]">
                  /
                </Link>{" "}
                is unchanged while you compare the two.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <InkButton href="/tools">Browse every tool</InkButton>
                <OutlineButton href="/about">About ColorMind</OutlineButton>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 text-[14px]">
              <div>
                <Kicker tone="ink">Tools</Kicker>
                <ul className="mt-4 space-y-2.5">
                  {leadTools.map((tool) => (
                    <li key={tool.slug}>
                      <Link href={tool.href} className="text-[#4a453d] transition-colors hover:text-[#5d6a4a]">
                        {tool.name.trim()}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Kicker tone="ink">Elsewhere</Kicker>
                <ul className="mt-4 space-y-2.5">
                  {[
                    ["All tools", "/tools"],
                    ["The Journal", "/blog"],
                    ["Pro tips", "/pro-tips"],
                    ["About", "/about"],
                    ["Contact", "/contact"],
                    ["Privacy", "/privacy"],
                  ].map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className="text-[#4a453d] transition-colors hover:text-[#5d6a4a]">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <Rule />
          <div className="flex flex-wrap items-center justify-between gap-3 py-6">
            <span className="font-highlight text-[11px] uppercase tracking-[0.22em] text-[#6b6459]">
              Set in PP Editorial New · Inter Tight · Courier Prime
            </span>
            <span className="font-highlight text-[11px] uppercase tracking-[0.22em] text-[#6b6459]">
              © {new Date().getFullYear()} ColorMind.space
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}
