import { Clock3, Puzzle } from "lucide-react";

/* ------------------------------------------------------------------ *
 * Browser extensions, in development.
 *
 * Sits on the front page rather than in the footer: two extensions are on
 * the bench — a Vault companion and a colour picker — and neither is
 * published yet, so there is nothing to install, no waitlist and no email
 * capture. When they ship, this block becomes the install buttons.
 * ------------------------------------------------------------------ */

const EXTENSIONS = [
  {
    mark: "⌘",
    name: "Vault extension",
    body: "Generate, save and fill passwords from the toolbar instead of a tab.",
  },
  {
    mark: "◐",
    name: "Colour picker extension",
    body: "Pick any colour on any page and send it straight into Palette Studio.",
  },
];

export default function HomeExtensions() {
  return (
    <section id="extensions" className="relative overflow-hidden px-4 py-16 md:px-6 md:py-24">
      <div className="relative mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-emerald-300">
                <Puzzle className="h-3.5 w-3.5" />
                In progress
              </span>
              <h2 className="mt-5 font-heading text-[clamp(2rem,4vw,3.2rem)] leading-[0.98]">
                Two browser extensions are on the bench.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">
                They are being written right now and are not published yet — nothing to install today, no waitlist, no
                email capture. When they are ready, the buttons land here.
              </p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2">
              {EXTENSIONS.map((extension) => (
                <li
                  key={extension.name}
                  className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-1 hover:border-emerald-300/40"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 font-heading text-xl text-emerald-300">
                    {extension.mark}
                  </span>
                  <p className="mt-4 text-base font-bold text-white">{extension.name}</p>
                  <p className="mt-2 text-[13px] leading-6 text-slate-300">{extension.body}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">
                    <Clock3 className="h-3.5 w-3.5" />
                    In development
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
