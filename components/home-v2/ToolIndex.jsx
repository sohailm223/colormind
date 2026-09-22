import Link from "next/link";
import { Numeral } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * The Index — ten lines and a duotone plate.
 *
 * No rules anywhere: rows are separated by space alone, and the plate is a
 * flat colour field rather than a card. Every colour comes from the active
 * ink theme, so the whole column re-typesets when the reader changes ink.
 * ------------------------------------------------------------------ */

const pad = (n) => String(n).padStart(2, "0");

export default function ToolIndex({ tools = [], active, onActivate, plateInk }) {
  const activeIndex = Math.max(
    0,
    tools.findIndex((tool) => tool.slug === (active?.slug || tools[0]?.slug)),
  );

  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
      <ol className="m-0 list-none p-0">
        {tools.map((tool, index) => {
          const isActive = tool.slug === active?.slug;
          return (
            <li key={tool.slug}>
              <Link
                href={tool.href}
                onMouseEnter={() => onActivate(tool.slug)}
                onFocus={() => onActivate(tool.slug)}
                aria-current={isActive ? "true" : undefined}
                className={`v2-row${isActive ? " is-active" : ""}`}
              >
                <Numeral className={isActive ? "text-[color:var(--v2-accent)]" : ""}>{pad(index + 1)}</Numeral>
                <span className="v2-row-name">{tool.name}</span>
                <Numeral className="v2-row-cat hidden sm:block">{tool.category}</Numeral>
                <span aria-hidden="true" className="v2-row-arrow">
                  ↗
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      {active ? (
        <div className="lg:sticky lg:top-[110px] lg:self-start">
          <article
            className="v2-plate"
            style={{ backgroundColor: plateInk.bg, color: plateInk.fg }}
            aria-live="polite"
          >
            <span className="v2-plate-num" aria-hidden="true">
              {pad(activeIndex + 1)}
            </span>
            <Numeral className="v2-plate-kicker">{active.category}</Numeral>
            <h3 className="v2-plate-name">{active.name}</h3>
            <p className="v2-plate-summary">{active.summary}</p>
            <Link href={active.href} className="v2-plate-link">
              Open tool <span aria-hidden="true">↗</span>
            </Link>
          </article>
        </div>
      ) : null}
    </div>
  );
}
