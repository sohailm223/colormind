import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import {
  getProTipCategories,
  getProTipCategory,
  getProTipsForCategory,
} from "@/lib/proTips/service";
import ProTipsScrollTracker from "@/components/pro-tips/ProTipsScrollTracker";
import DevWindow from "@/components/ui/DevWindow";
import { mono, label } from "@/lib/designTokens";

/*
  Everything for the Pro Tips listing lives in this one file. It is a pure server
  component (no client JS): search, level, skill and sort are driven by the URL
  (?q=&level=&skill=&sort=), so filtered views are shareable and fully indexable.
*/

/* ============================ design tokens + helpers ============================ */

// language / skill badge per stack: file extension + colour
const STACK_STYLE = {
  "next-js": { ext: "next", color: "#23251c", tint: "#ebebe4" },
  react: { ext: "jsx", color: "#1d6a82", tint: "#e1f1f5" },
  javascript: { ext: ".js", color: "#7a5a00", tint: "#faf0c8" },
  css: { ext: "css", color: "#2a55b0", tint: "#e3ebfb" },
  wordpress: { ext: "php", color: "#4b4f94", tint: "#e8e9f7" },
  performance: { ext: "perf", color: "#3e5a22", tint: "#e9f1d6" },
  html: { ext: "html", color: "#a9441b", tint: "#fbe6dc" },
};

const stackStyle = (slug) =>
  STACK_STYLE[slug] || { ext: String(slug || "tip").slice(0, 4), color: "#4d6330", tint: "#eef3dc" };

const LEVELS = ["beginner", "intermediate", "advanced"];
const levelDots = (level) => LEVELS.indexOf(String(level || "").toLowerCase()) + 1; // 0 = unknown
const tipSkills = (tip) => (tip.tags?.length ? tip.tags : tip.seo?.tags || []).map(String);

// Small "app window" frame: title bar with three dots, optional right-aligned note.
function FileIcon({ slug }) {
  const { ext, color, tint } = stackStyle(slug);
  return (
    <span
      aria-hidden="true"
      style={{ background: tint, color }}
      className="relative flex h-[52px] w-11 shrink-0 items-end justify-center rounded-[6px_16px_6px_6px] border border-current pb-1.5 font-mono text-[13px] font-bold before:absolute before:-right-px before:-top-px before:h-3.5 before:w-3.5 before:rounded-bl-md before:border-b before:border-l before:border-current before:bg-white before:content-[''] md:h-[60px] md:w-[52px] md:pb-2"
    >
      {ext}
    </span>
  );
}

// workflow copy lives here so it is easy to edit or delete
const WORKFLOW = [
  ["learn", "Understand the production reason and the tradeoff behind the pattern.", "2–4 min"],
  ["apply", "Copy the focused example, adapt the values, and use it in your stack.", "copy-ready"],
  ["improve", "Check the real result, keep what works, and move to the next bottleneck.", "measure it"],
];

const SORTS = [
  ["recommended", "recommended"],
  ["title", "a–z"],
  ["level", "easiest first"],
];

const str = (value) => (typeof value === "string" ? value : "");

/*
  filters = the page's searchParams. Pass them in from the route:
    <ProTipsView activeSlug={slug} filters={await searchParams} />
*/
export default async function ProTipsView({ activeSlug = "next-js", filters = {} }) {
  const proTipCategories = await getProTipCategories();
  const activeCategory = await getProTipCategory(activeSlug);
  const activeTips = await getProTipsForCategory(activeCategory.slug);
  const featuredTip = activeTips[0];

  const categoryCounts = await Promise.all(
    proTipCategories.map(async (category) => ({
      slug: category.slug,
      count: (await getProTipsForCategory(category.slug)).length,
    })),
  );
  const countFor = (slug) => categoryCounts.find((entry) => entry.slug === slug)?.count || 0;

  /* ---------- filters from the URL ---------- */
  const q = str(filters.q).trim();
  const level = LEVELS.includes(str(filters.level)) ? str(filters.level) : "all";
  const skill = str(filters.skill) || "all";
  const sort = SORTS.some(([key]) => key === str(filters.sort)) ? str(filters.sort) : "recommended";

  const base = `/pro-tips/${activeCategory.slug}`;
  const href = (overrides = {}) => {
    const next = { q, level, skill, sort, ...overrides };
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.level !== "all") params.set("level", next.level);
    if (next.skill !== "all") params.set("skill", next.skill);
    if (next.sort !== "recommended") params.set("sort", next.sort);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  };

  const skillCounts = {};
  activeTips.forEach((t) => tipSkills(t).forEach((s) => { skillCounts[s] = (skillCounts[s] || 0) + 1; }));
  const skills = Object.entries(skillCounts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s);
  const levelsPresent = LEVELS.filter((l) => activeTips.some((t) => String(t.level).toLowerCase() === l));

  let visible = activeTips.filter((t) => {
    if (level !== "all" && String(t.level).toLowerCase() !== level) return false;
    if (skill !== "all" && !tipSkills(t).includes(skill)) return false;
    if (q && !`${t.title} ${t.summary} ${tipSkills(t).join(" ")}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  if (sort === "title") visible = [...visible].sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "level") visible = [...visible].sort((a, b) => levelDots(a.level) - levelDots(b.level));

  const { color } = stackStyle(activeCategory.slug);
  const chip = (active) =>
    `${mono} inline-flex min-h-11 items-center rounded-full border px-4 text-xs transition-colors ${
      active
        ? "border-[var(--d-accent)] bg-[var(--d-accent)] text-white"
        : "border-[var(--d-line)] text-[var(--d-muted)] hover:border-[var(--d-accent-line)] hover:text-[var(--d-ink)]"
    }`;

  return (
    <main id="pro-tips-page" className="pix-theme bg-[var(--d-bg)] font-sans text-[var(--d-text)]">
      <ProTipsScrollTracker selector="#pro-tips-page" page={`pro-tips-${activeCategory.slug}`} />

      {/* -------------------------------------------------------- hero */}
      <section className="bg-gradient-to-b from-[#eceee0] to-[var(--d-bg)] px-4 pb-14 pt-28 md:px-6 md:pb-16 md:pt-32">
        <div className="mx-auto grid w-full max-w-[70rem] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="min-w-0">
            <p className={label}>$ cat practical-field-notes.md</p>
            <h1 className="mt-4 max-w-[11ch] font-heading text-[clamp(2.6rem,5vw,3.75rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-[var(--d-ink)]">
              Pro tips for builders who ship.
            </h1>
            <p className="mt-5 max-w-[29rem] text-lg leading-8 text-[#4a4e3e]">
              Find a real development problem, understand the decision behind it, and leave with code you can use today.
            </p>
            <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1">
              {proTipCategories.slice(0, 5).map((category) => (
                <Link key={category.slug} href={`/pro-tips/${category.slug}`} className={`${mono} text-xs text-[#3d4a28] hover:underline`}>
                  #{category.name.toLowerCase()}
                </Link>
              ))}
            </p>
          </div>

          {featuredTip ? (
            <DevWindow title="featured.md" aside={`${activeTips.length} notes in this stack`} className="shadow-[0_30px_60px_-36px_rgba(40,45,25,0.35)]">
              <div className="p-7">
                <p className={`${label} mb-3`}>featured in {activeCategory.name.toLowerCase()}</p>
                <h2 className="font-heading text-[1.9rem] leading-[1.1] tracking-[-0.02em] text-[var(--d-ink)]">
                  <Link href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`} className="hover:text-[var(--d-accent)]">{featuredTip.title}</Link>
                </h2>
                <p className="mt-3.5 line-clamp-3 text-[15px] leading-7 text-[#4a4e3e]">{featuredTip.summary}</p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <span className={`${mono} text-xs text-[var(--d-muted)]`}>
                    <span className="text-[var(--d-accent)]">●</span> {String(featuredTip.level).toLowerCase()}
                  </span>
                  <Link
                    href={`/pro-tips/${activeCategory.slug}/${featuredTip.slug}`}
                    className="inline-flex min-h-11 items-center rounded-lg bg-[#23251c] px-5 text-sm font-semibold text-[#f6f4ee] transition-colors hover:bg-[var(--d-accent)]"
                  >
                    Read the full note
                  </Link>
                </div>
              </div>
            </DevWindow>
          ) : null}
        </div>
      </section>

      {/* --------------------------------------------------- switchboard + notes */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-[70rem]">
          <nav aria-label="Pro tip topics">
            <p className={`${label} mb-1.5`}>$ ls stacks/</p>
            <div className="flex overflow-x-auto border-b border-[var(--d-line)]">
              {proTipCategories.map((category) => {
                const active = activeCategory.slug === category.slug;
                return (
                  <Link
                    key={category.slug}
                    href={`/pro-tips/${category.slug}`}
                    aria-current={active ? "page" : undefined}
                    className={`${mono} -mb-px inline-flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-4 text-[13px] transition-colors ${
                      active ? "font-bold text-[var(--d-ink)]" : "border-transparent text-[var(--d-muted)] hover:text-[var(--d-ink)]"
                    }`}
                    style={active ? { borderBottomColor: stackStyle(category.slug).color } : undefined}
                  >
                    {category.name}
                    <span className={active ? "text-[var(--d-accent)]" : "text-[#8b917a]"}>{countFor(category.slug)}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="mb-7 mt-14 grid items-end gap-6 md:grid-cols-2 md:gap-10">
            <div>
              <p className={`${label} mb-2.5`}>// {activeCategory.name.toLowerCase()} field notes</p>
              <h2 className="font-heading text-[2.4rem] leading-[1.08] tracking-[-0.02em] text-[var(--d-ink)]">Choose the idea you can use today.</h2>
            </div>
            <p className="text-[15px] leading-7 text-[var(--d-muted)]">
              {activeCategory.summary} Each note includes production context, copy-ready examples, and platform-specific advice.
            </p>
          </div>

          {/* command bar (GET form) + level chips */}
          <div className="flex flex-wrap items-center gap-3">
            <form action={base} method="get" className="flex min-w-[16rem] flex-1 items-center gap-3">
              {level !== "all" ? <input type="hidden" name="level" value={level} /> : null}
              {skill !== "all" ? <input type="hidden" name="skill" value={skill} /> : null}
              {sort !== "recommended" ? <input type="hidden" name="sort" value={sort} /> : null}
              <label className="flex min-h-[52px] flex-1 items-center gap-3 rounded-[10px] border border-[var(--d-line)] bg-white px-4 font-mono text-sm text-[var(--d-muted)] focus-within:border-[var(--d-accent-line)]">
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="sr-only">Search {activeCategory.name} problems</span>
                <input
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder={`grep "${activeCategory.name} problems"`}
                  className="min-h-11 flex-1 bg-transparent text-[var(--d-text)] outline-none placeholder:text-[var(--d-muted)]"
                />
              </label>
              <button type="submit" className={chip(false)}>search</button>
            </form>
            {["all", ...levelsPresent].map((l) => (
              <Link key={l} href={href({ level: l })} aria-current={level === l ? "true" : undefined} className={chip(level === l)}>{l}</Link>
            ))}
          </div>

          {/* skills + sort */}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2">
            {skills.length > 0 ? (
              <>
                <span className={`${mono} text-xs text-[var(--d-muted)]`}>skills:</span>
                <Link href={href({ skill: "all" })} aria-current={skill === "all" ? "true" : undefined} className={chip(skill === "all")}>#all</Link>
                {skills.map((s) => (
                  <Link key={s} href={href({ skill: s })} aria-current={skill === s ? "true" : undefined} className={chip(skill === s)}>#{s}</Link>
                ))}
              </>
            ) : null}
            <span className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className={`${mono} text-xs text-[var(--d-muted)]`}>sort:</span>
              {SORTS.map(([key, name]) => (
                <Link key={key} href={href({ sort: key })} aria-current={sort === key ? "true" : undefined} className={`${mono} inline-flex min-h-11 items-center text-xs ${sort === key ? "font-bold text-[var(--d-ink)] underline decoration-[var(--d-accent)] underline-offset-4" : "text-[var(--d-muted)] hover:text-[var(--d-ink)]"}`}>{name}</Link>
              ))}
            </span>
          </div>

          <p className={`${mono} mb-3.5 mt-4 text-xs text-[var(--d-muted)]`}>
            {visible.length} of {activeTips.length} field notes
            {q || level !== "all" || skill !== "all" ? (
              <> · <Link href={base} className="text-[var(--d-accent)] underline underline-offset-4">clear filters</Link></>
            ) : null}
          </p>

          <DevWindow title={`field-notes/${activeCategory.slug}`} className="bg-white">
            {visible.length === 0 ? (
              <p className={`${mono} px-6 py-10 text-sm text-[var(--d-muted)]`}>no notes match — try clearing a filter.</p>
            ) : (
              visible.map((t) => {
                const dots = levelDots(t.level);
                const tags = tipSkills(t);
                return (
                  <Link
                    key={t.slug}
                    href={`/pro-tips/${activeCategory.slug}/${t.slug}`}
                    style={{ borderLeftColor: color }}
                    className="group grid grid-cols-[44px_minmax(0,1fr)_24px] items-center gap-5 border-b border-l-[3px] border-b-[var(--d-line)] py-5 pl-5 pr-6 last:border-b-0 hover:bg-[var(--d-accent-soft)] md:grid-cols-[52px_minmax(0,1fr)_10.5rem_28px]"
                  >
                    <FileIcon slug={activeCategory.slug} />
                    <span className="min-w-0">
                      <span className="block font-heading text-xl font-bold leading-tight tracking-[-0.01em] text-[var(--d-ink)]">{t.title}</span>
                      <span className="mt-1 block max-w-[39rem] text-sm leading-6 text-[var(--d-muted)]">{t.summary}</span>
                      {tags.length > 0 ? (
                        <span className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1.5">
                          {tags.slice(0, 3).map((s) => <span key={s} className={`${mono} text-xs text-[#3d4a28]`}>#{s}</span>)}
                        </span>
                      ) : null}
                    </span>
                    <span className="hidden flex-col gap-0.5 font-mono text-xs md:flex">
                      <span className="text-[13px] font-bold" style={{ color }}>{activeCategory.name}</span>
                      {dots > 0 ? (
                        <span className="flex items-center gap-2 text-[#3d4a28]">
                          <span className="inline-flex gap-[3px]" aria-hidden="true">
                            {[1, 2, 3].map((n) => (
                              <span key={n} className={`h-[7px] w-[7px] rounded-full border ${n <= dots ? "border-[var(--d-accent)] bg-[var(--d-accent)]" : "border-[var(--d-accent-line)]"}`} />
                            ))}
                          </span>
                          {String(t.level).toLowerCase()}
                        </span>
                      ) : null}
                    </span>
                    <ArrowRight className="h-[18px] w-[18px] text-[#8b917a] transition group-hover:translate-x-[3px] group-hover:text-[var(--d-accent)]" aria-hidden="true" />
                  </Link>
                );
              })
            )}
          </DevWindow>
        </div>
      </section>

      {/* --------------------------------------------------------- workflow */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto w-full max-w-[70rem]">
          <p className={`${label} mb-2.5`}>// a repeatable workflow</p>
          <h2 className="max-w-[20ch] font-heading text-[2.1rem] leading-[1.08] tracking-[-0.02em] text-[var(--d-ink)]">
            From useful idea to better production code.
          </h2>
          <p className="mb-6 mt-2 max-w-[32rem] text-[var(--d-muted)]">
            Every field note follows the same short path, so you can understand it, use it, and verify the result without reading a long tutorial.
          </p>
          <DevWindow title="workflow">
            <ol className="grid md:grid-cols-3">
              {WORKFLOW.map(([name, copy, tag]) => (
                <li key={name} className="border-t border-dashed border-[#cfd4bb] p-7 first:border-t-0 md:border-l md:border-t-0 md:first:border-l-0">
                  <p className={`${mono} text-[13px] text-[var(--d-accent)]`}>$ {name}</p>
                  <p className="mb-3 mt-2 text-[15px] leading-7 text-[#4a4e3e]">{copy}</p>
                  <span className={`${mono} text-xs text-[var(--d-muted)]`}>{tag}</span>
                </li>
              ))}
            </ol>
          </DevWindow>
        </div>
      </section>
    </main>
  );
}
