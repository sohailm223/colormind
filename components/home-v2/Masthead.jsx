import { DoubleRule, InkButton, Kicker, Numeral, OutlineButton, Rule, SHELL, SwatchStrip } from "./EditorialPrimitives";
import Reveal from "./Reveal";

const CONTENTS = [
  { index: "01", label: "The Index", href: "#index", note: "Every live tool, listed by workflow" },
  { index: "02", label: "Why it works this way", href: "#method", note: "Local, free, single-purpose" },
  { index: "03", label: "The working method", href: "#practice", note: "Bring it, tune it, ship it" },
  { index: "04", label: "Field notes", href: "#notes", note: "Short lessons from the bench" },
  { index: "05", label: "The Journal", href: "#journal", note: "Longer reading" },
  { index: "06", label: "Questions", href: "#questions", note: "Straight answers" },
];

export default function Masthead({ issue = "No. 02", dateLabel, liveToolCount = 10 }) {
  const stats = [
    [`${liveToolCount}`, "live tools, all free"],
    ["0", "uploads needed for image work"],
    ["0", "accounts required to start"],
    ["∞", "runs per day, no tiers"],
  ];

  return (
    <section className="relative pt-[76px]">
      <div className={SHELL}>
        {/* Nameplate bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-7">
          <Kicker tone="ink">ColorMind.space</Kicker>
          <span className="hidden items-center gap-3 sm:flex">
            <SwatchStrip />
            <Kicker>The Browser Edition · {issue}</Kicker>
          </span>
          <Kicker className="whitespace-nowrap">{dateLabel}</Kicker>
        </div>

        <DoubleRule className="mt-5" />

        <div className="grid gap-12 pt-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-16 lg:pt-14">
          {/* Lead story */}
          <div>
            <Kicker tone="sage">Free utilities for designers, developers &amp; creators</Kicker>

            <h1 className="mt-6 font-heading text-[clamp(2.9rem,7.4vw,5.6rem)] font-normal leading-[0.94] tracking-[-0.035em] text-[#151310]">
              Ten tools.
              <br />
              No account.
              <br />
              <em className="font-normal italic text-[#5d6a4a]">Nothing to install.</em>
            </h1>

            <p className="mt-8 max-w-[62ch] text-[17px] leading-[1.85] text-[#4a453d]">
              <span className="float-left mr-3 mt-1 font-heading text-[3.4rem] leading-[0.72] text-[#151310]">A</span>
              working desk for people who make things for the web: compress and resize images, pull a palette out of a
              photograph, name a colour, mint a password, hand a file off, or diff two versions of the same function.
              Everything runs in the browser tab you already have open.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <InkButton href="/tools/image-optimizer">Open the Image Optimizer</InkButton>
              <OutlineButton href="#index">Read the index</OutlineButton>
            </div>
          </div>

          {/* Contents rail */}
          <aside className="lg:pt-2">
            <Rule tone="strong" />
            <div className="flex items-baseline justify-between pt-4">
              <Kicker tone="ink">In this edition</Kicker>
              <Numeral>{issue}</Numeral>
            </div>
            <ol className="mt-5 space-y-0">
              {CONTENTS.map((item) => (
                <li key={item.index} className="border-b border-[#151310]/10">
                  <a
                    href={item.href}
                    className="group grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 py-3.5 transition-colors"
                  >
                    <Numeral className="pt-0.5 text-[#5d6a4a]">{item.index}</Numeral>
                    <span>
                      <span className="block font-heading text-[19px] leading-tight text-[#151310] transition-colors group-hover:text-[#5d6a4a]">
                        {item.label}
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-5 text-[#6b6459]">{item.note}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[12.5px] leading-6 text-[#6b6459]">
              Prefer the original? The current homepage is still live at{" "}
              <a href="/" className="underline decoration-[#151310]/25 underline-offset-4 hover:text-[#5d6a4a]">
                the front page
              </a>
              .
            </p>
          </aside>
        </div>

        {/* Stat rule */}
        <Reveal className="mt-14">
          <Rule tone="strong" />
          <dl className="grid grid-cols-2 gap-y-6 py-6 lg:grid-cols-4">
            {stats.map(([value, label], index) => (
              <div
                key={label}
                className={`px-0 lg:px-7 ${index > 0 ? "lg:border-l lg:border-[#151310]/12" : ""} ${
                  index % 2 === 1 ? "border-l border-[#151310]/12 pl-5 lg:pl-7" : ""
                }`}
              >
                <dt className="font-heading text-[2.6rem] leading-none text-[#151310]">{value}</dt>
                <dd className="mt-2 max-w-[22ch] text-[12.5px] uppercase leading-5 tracking-[0.12em] text-[#6b6459]">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
          <Rule />
        </Reveal>
      </div>
    </section>
  );
}
