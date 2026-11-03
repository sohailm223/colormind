"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Numeral } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * The Index — a contents page with a specimen plate.
 *
 * The ten tools are set as a printed table of contents: running heads per
 * discipline, hanging numerals, and a dot leader carrying the eye across to
 * the tool's own address. The plate on the right is the specimen: it prints
 * the numbers that define the active tool and, where there is something real
 * to show, the material itself — swatches from the colour index, the formats
 * the converter writes, a Vault password generated in this tab, a diff of this
 * site's own source.
 *
 * Keyboard: the rows are links, so tabbing through them already moves the
 * plate; the arrow keys walk the index without leaving the list.
 *
 * Specimen data arrives from app/page.js, which reads it from the modules that
 * enforce it. Nothing here invents a figure.
 * ------------------------------------------------------------------ */

const pad = (n) => String(n).padStart(2, "0");

/* The Vault's own character set and the Strong preset's length, so the
   specimen is the password this tool would actually produce. */
const SECRET_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+{}[]<>?";

function generateSecret(length = 22) {
  const bytes = new Uint32Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => SECRET_CHARS[value % SECRET_CHARS.length]).join("");
}

function PlateMaterial({ material, secret }) {
  if (!material) return null;

  if (material.kind === "swatches") {
    return (
      <div className="v2-plate-material">
        <ul className="v2-plate-swatches">
          {material.items.map((item) => (
            <li key={`${item.name}-${item.hex}`}>
              <span className="v2-plate-swatch" style={{ backgroundColor: item.hex }} aria-hidden="true" />
              <span className="v2-plate-swatch-text">
                {item.name ? <span className="v2-plate-swatch-name">{item.name}</span> : null}
                <span className="v2-plate-swatch-hex">{item.hex}</span>
              </span>
            </li>
          ))}
        </ul>
        {material.caption ? <p className="v2-plate-caption">{material.caption}</p> : null}
      </div>
    );
  }

  if (material.kind === "marks") {
    return (
      <div className="v2-plate-material">
        <ul className="v2-plate-marks">
          {material.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {material.caption ? <p className="v2-plate-caption">{material.caption}</p> : null}
      </div>
    );
  }

  if (material.kind === "gradient") {
    return (
      <div className="v2-plate-material">
        <div className="v2-plate-gradient" style={{ backgroundImage: material.background }} aria-hidden="true" />
        <code className="v2-plate-gradient-code">{material.code}</code>
        {material.caption ? <p className="v2-plate-caption">{material.caption}</p> : null}
      </div>
    );
  }

  if (material.kind === "diff") {
    return (
      <div className="v2-plate-material">
        <p className="v2-plate-diff">
          {material.lines.map((line) => (
            <span key={`${line.sign}${line.text}`} className={`v2-plate-diff-row${line.sign === "-" ? " is-minus" : ""}`}>
              <span className="v2-plate-diff-mark" aria-hidden="true">
                {line.sign}
              </span>
              <span>{line.text}</span>
            </span>
          ))}
        </p>
        {material.caption ? <p className="v2-plate-caption">{material.caption}</p> : null}
      </div>
    );
  }

  if (material.kind === "secret") {
    return (
      <div className="v2-plate-material">
        <p className="v2-plate-secret">
          <span className="v2-plate-secret-value">{secret || "\u00a0"}</span>
          {secret ? null : <span className="v2-plate-caption">Generated in this tab.</span>}
        </p>
        <p className="v2-plate-caption">
          A real password, generated the way the tool does it. Refreshing the page throws it away.
        </p>
      </div>
    );
  }

  return null;
}

export default function ToolIndex({ tools = [], active, onActivate, specimens = {} }) {
  const links = useRef([]);
  const [secret, setSecret] = useState("");

  const activeIndex = Math.max(
    0,
    tools.findIndex((tool) => tool.slug === (active?.slug || tools[0]?.slug)),
  );

  /* The tools arrive in category order, so grouping is a single pass. */
  const groups = useMemo(() => {
    const out = [];
    for (const tool of tools) {
      const last = out[out.length - 1];
      if (last && last.category === tool.category) last.tools.push(tool);
      else out.push({ category: tool.category, tools: [tool] });
    }
    return out;
  }, [tools]);

  const specimen = active ? specimens[active.slug] : null;
  const wantsSecret = active?.slug === "password-generator";

  useEffect(() => {
    if (!wantsSecret) return;
    if (typeof window === "undefined" || !window.crypto?.getRandomValues) return;
    setSecret(generateSecret(22));
  }, [wantsSecret]);

  const walk = (event, index) => {
    const { key } = event;
    if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End") return;
    event.preventDefault();
    let next = index;
    if (key === "ArrowDown") next = (index + 1) % tools.length;
    else if (key === "ArrowUp") next = (index - 1 + tools.length) % tools.length;
    else if (key === "Home") next = 0;
    else next = tools.length - 1;
    links.current[next]?.focus();
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20">
      <div>
        {groups.map((group) => (
          <section key={group.category} className="v2-index-group">
            <header className="v2-index-head">
              <h3 className="v2-index-head-name">{group.category}</h3>
              <span className="v2-index-rule" aria-hidden="true" />

            </header>

            <ol className="m-0 list-none p-0">
              {group.tools.map((tool) => {
                const index = tools.indexOf(tool);
                const isActive = tool.slug === active?.slug;
                return (
                  <li key={tool.slug}>
                    <Link
                      ref={(node) => {
                        links.current[index] = node;
                      }}
                      href={tool.href}
                      onMouseEnter={() => onActivate(tool.slug)}
                      onFocus={() => onActivate(tool.slug)}
                      onKeyDown={(event) => walk(event, index)}
                      aria-current={isActive ? "true" : undefined}
                      className={`v2-row${isActive ? " is-active" : ""}`}
                    >

                      <span className="v2-row-name">{tool.name}</span>
                      <span className="v2-lead" aria-hidden="true" />
                      <Numeral className="v2-row-address">{tool.slug}</Numeral>
                      <span aria-hidden="true" className="v2-row-arrow">
                        ↗
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      {active ? (
        <div className="lg:sticky lg:top-[110px] lg:self-start">
          <article key={active.slug} className="v2-plate motion-safe:animate-[type-in_280ms_cubic-bezier(0.16,1,0.3,1)_both]" aria-live="polite">
            {/* <span className="v2-plate-num" aria-hidden="true">
              {pad(activeIndex + 1)}
            </span> */}
            <Numeral className="v2-plate-kicker">{active.category}</Numeral>
            <h3 className="v2-plate-name">{active.name}</h3>
            <p className="v2-plate-summary">{active.summary}</p>

            {specimen?.facts?.length ? (
              <ul className="v2-plate-facts">
                {specimen.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            ) : null}

            <PlateMaterial material={specimen?.material} secret={secret} />

            <Link href={active.href} className="v2-plate-link">
              Open tool <span aria-hidden="true">↗</span>
            </Link>
          </article>
        </div>
      ) : null}
    </div>
  );
}
