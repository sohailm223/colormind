import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CopyValue from "@/components/colorlens/CopyValue";
import { NAMED_COLOURS, makeColourSlug } from "@/lib/colorLens";
import { THEME, mono, label } from "@/lib/designTokens";

/*
  Colour detail page (server component). Everything is computed from colour.hex:
  RGB / HSL / CMYK, contrast, tone, harmony and the closest recognised colours.
  The page itself takes on the colour (tinted top, readable text on the swatch).
*/

/* ============================ colour maths ============================ */

const parseHex = (hex) => {
  const clean = String(hex).replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

const toHex = ({ r, g, b }) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

function toHsl({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0, s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function fromHsl(h, s, l) {
  const sn = s / 100, ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

function toCmyk({ r, g, b }) {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = (1 - r / 255 - k) / (1 - k);
  const m = (1 - g / 255 - k) / (1 - k);
  const y = (1 - b / 255 - k) / (1 - k);
  return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) };
}

const luminance = ({ r, g, b }) => {
  const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const contrastWith = (rgb, other) => {
  const a = luminance(rgb);
  const b = other === "black" ? 0 : 1;
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

const grade = (ratio) => (ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "fails AA");

const distance = (a, b) => Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
const similarity = (d) => {
  const value = Math.max(0, (1 - d / 441.67) * 100);
  return value >= 99.95 ? "100" : value.toFixed(1);
};

const toneOf = ({ s, l }) => {
  const sat = s < 10 ? "neutral" : s < 40 ? "muted" : s >= 80 ? "vivid" : "balanced";
  const light = l >= 85 ? "very light" : l >= 70 ? "light" : l <= 20 ? "very dark" : l <= 35 ? "dark" : "mid-tone";
  return `${sat} · ${light}`;
};

const HUE_FAMILY = (h) =>
  h < 15 || h >= 345 ? "red" : h < 45 ? "orange" : h < 70 ? "yellow" : h < 165 ? "green" : h < 200 ? "cyan" : h < 255 ? "blue" : h < 290 ? "purple" : "pink";

/* ============================ small pieces ============================ */

const sortedPalette = NAMED_COLOURS.map((c) => ({ ...c, rgb: parseHex(c.hex) }));

function nearestNamed(rgb, excludeName) {
  let best = null;
  sortedPalette.forEach((c) => {
    if (c.name === excludeName) return;
    const d = distance(rgb, c.rgb);
    if (!best || d < best.d) best = { ...c, d };
  });
  return best;
}

function Meter({ name, value, pct, color, gradient, marker = false }) {
  return (
    <div className="grid min-h-[22px] grid-cols-[18px_1fr_64px] items-center gap-2.5">
      <span className={`${mono} text-xs text-[var(--d-muted)]`}>{name}</span>
      <span className="relative block h-2 rounded-lg bg-[#eef0e2]" style={gradient ? { background: gradient } : undefined} aria-hidden="true">
        {marker ? (
          <i className="absolute -top-1 block h-4 w-1 -translate-x-0.5 rounded-sm bg-[var(--d-ink)]" style={{ left: `${pct}%` }} />
        ) : (
          <i className="block h-full rounded-lg" style={{ width: `${pct}%`, background: color }} />
        )}
      </span>
      <span className={`${mono} text-right text-[13px] text-[var(--d-ink)]`}>{value}</span>
    </div>
  );
}

function Instrument({ title, copyValue, children }) {
  return (
    <div className="rounded-xl border border-black/10 bg-white/80 px-4 pb-4 pt-3.5 backdrop-blur-sm">
      <div className="mb-2.5 flex items-center justify-between">
        <span className={label}>{title}</span>
        <CopyValue value={copyValue} label={title} />
      </div>
      {children}
    </div>
  );
}

const colourHref = (name) => `/color/colors/${makeColourSlug(name)}`;

/* ============================ view ============================ */

export default function ColourDetailView({ colour }) {
  const hex = String(colour.hex).toUpperCase();
  const rgb = parseHex(hex);
  const hsl = toHsl(rgb);
  const cmyk = toCmyk(rgb);

  const onBlack = contrastWith(rgb, "black");
  const onWhite = contrastWith(rgb, "white");
  const readable = onBlack >= onWhite ? "#111111" : "#ffffff";

  const aliases = sortedPalette.filter((c) => c.name !== colour.name && c.hex.toUpperCase() === hex);
  const closest = sortedPalette
    .filter((c) => c.name !== colour.name)
    .map((c) => ({ ...c, d: distance(rgb, c.rgb) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);

  const harmony = [
    ["complement", 180],
    ["analogous", -30],
    ["analogous", 30],
    ["triad", 120],
    ["triad", 240],
  ].map(([name, shift]) => {
    const swatch = toHex(fromHsl((hsl.h + shift + 360) % 360, hsl.s, hsl.l));
    const named = nearestNamed(parseHex(swatch), null);
    return { name, hex: swatch, named: named?.name };
  });

  const shadeLevels = [5, 14, 23, 32, 41, 50, 59, 68, 77, 86, 95];
  const baseShadeIndex = shadeLevels.reduce(
    (best, lightness, index) => Math.abs(lightness - hsl.l) < Math.abs(shadeLevels[best] - hsl.l) ? index : best,
    0,
  );
  const shades = shadeLevels.map((lightness, index) => ({
    lightness: index === baseShadeIndex ? hsl.l : lightness,
    hex: index === baseShadeIndex ? hex : toHex(fromHsl(hsl.h, hsl.s, lightness)),
    base: index === baseShadeIndex,
  })).sort((a, b) => a.lightness - b.lightness);
  const shadeGrid = Array.from({ length: 79 }, (_, index) => {
    const lightness = Math.round((98 - (index * 96 / 78)) * 10) / 10;
    return { lightness, hex: toHex(fromHsl(hsl.h, hsl.s, lightness)) };
  });
  const shadeGridBaseIndex = Math.max(0, Math.min(78, Math.round((98 - hsl.l) / 96 * 78)));
  shadeGrid[shadeGridBaseIndex] = { lightness: hsl.l, hex, base: true };

  const tint = (pct) => `color-mix(in srgb, ${hex} ${pct}%, #f6f4ee)`;
  const gradient = `linear-gradient(180deg, ${tint(22)} 0%, ${tint(9)} 55%, #f6f4ee 100%)`;

  return (
    <main className="font-sans text-[var(--d-text)]" style={{ ...THEME, background: "var(--d-bg)" }}>
      {/* the page takes on the colour */}
      <section className="px-5 pb-16 pt-12 sm:px-6 md:px-8 md:pb-20 md:pt-16" style={{ background: gradient }}>
        <div className="mx-auto w-full max-w-[72.5rem]">
          <nav aria-label="Breadcrumb" className={`${mono} mb-9 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[var(--d-muted)]`}>
            <span>
              <Link href="/tools" className="hover:text-[var(--d-ink)]">tools</Link> /{" "}
              <Link href="/color/color-name-finder" className="hover:text-[var(--d-ink)]">color-name-finder</Link> /{" "}
              <span className="text-[var(--d-ink)]">{makeColourSlug(colour.name)}</span>
            </span>
            <Link href="/color/color-name-finder" className="inline-flex min-h-11 items-center gap-1.5 text-[#3d4a28] hover:underline">
              find another colour <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-[22.5rem_minmax(0,1fr)] lg:gap-14">
            {/* paint-chip card */}
            <div className="max-w-[22.5rem] rounded-[14px] bg-white p-3.5 pb-[18px] shadow-[0_40px_70px_-40px_rgba(29,32,22,0.55),0_2px_0_rgba(29,32,22,0.06)] lg:-rotate-[2.2deg]">
              <div className="relative flex h-[300px] items-end rounded-lg border border-black/10 p-3.5" style={{ background: hex }}>
                <span className="rounded-lg bg-white/50 px-2.5 py-0.5 font-heading text-[22px] font-extrabold" style={{ color: readable }}>
                  Aa <span className={`${mono} text-[11px] font-medium`}>{Math.max(onBlack, onWhite).toFixed(1)}:1</span>
                </span>
              </div>
              <p className={`${mono} mt-3.5 text-[11px] tracking-[0.1em] text-[var(--d-accent)]`}>COLOUR · HEX</p>
              <p className={`${mono} mt-1 border-b-2 border-[var(--d-ink)] pb-2 text-[22px] font-bold tracking-[0.02em] text-[var(--d-ink)]`}>{hex}</p>
              <p className={`${mono} mt-2 text-[11px] text-[var(--d-muted)]`}>{colour.name} · {colour.source}</p>
            </div>

            <div className="min-w-0">
              <span className={`${mono} inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/70 px-3.5 py-1 text-xs text-[var(--d-ink)]`}>
                <b className="block h-2 w-2 rounded-full bg-[var(--d-accent)]" />
                exact named match · {colour.source.toLowerCase()} · similarity 100%
              </span>
              <h1 className="mt-[18px] font-heading text-[clamp(3.5rem,9vw,8rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[var(--d-ink)]">
                {colour.name}
              </h1>
              {aliases.length > 0 ? (
                <p className={`${mono} mt-2.5 text-xs`}>
                  {aliases.map((a) => (
                    <Link key={a.name} href={colourHref(a.name)} className="mr-2 inline-block rounded-full border border-black/15 bg-white/70 px-3.5 py-1 text-[var(--d-ink)] hover:border-[var(--d-accent-line)]">
                      also known as {a.name}
                    </Link>
                  ))}
                </p>
              ) : null}
              <p className={`${mono} mt-3.5 text-xl font-bold text-[var(--d-ink)]`}>
                {hex} <span className="text-[15px] font-normal text-[var(--d-muted)]">— {colour.source}</span>
              </p>

              <div className="mt-[18px] flex flex-wrap gap-2.5">
                {[["black", onBlack, "#111111"], ["white", onWhite, "#ffffff"]].map(([name, ratio, text]) => (
                  <span key={name} className={`${mono} inline-flex items-center gap-2.5 rounded-[10px] border border-black/10 bg-white/80 px-3 py-1.5 text-xs text-[var(--d-ink)]`}>
                    <b className="rounded-md px-2 font-heading text-lg" style={{ background: hex, color: text }}>Aa</b>
                    {name} text {ratio.toFixed(1)}:1 · {grade(ratio)}
                  </span>
                ))}
              </div>
              <p className={`${mono} mt-3.5 flex flex-wrap gap-x-4 text-xs text-[#3d4a28]`}>
                <span>tone: {toneOf(hsl)}</span>
                {hsl.s >= 10 ? <span>family: {HUE_FAMILY(hsl.h)}</span> : null}
              </p>

              {/* instruments */}
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Instrument title="hex" copyValue={hex}>
                  <p className={`${mono} text-[22px] font-bold text-[var(--d-ink)]`}>{hex}</p>
                </Instrument>
                <Instrument title="rgb" copyValue={`${rgb.r}, ${rgb.g}, ${rgb.b}`}>
                  <Meter name="R" value={rgb.r} pct={(rgb.r / 255) * 100} color="#c0463c" />
                  <Meter name="G" value={rgb.g} pct={(rgb.g / 255) * 100} color="#3f8a4f" />
                  <Meter name="B" value={rgb.b} pct={(rgb.b / 255) * 100} color="#3d68c4" />
                </Instrument>
                <Instrument title="hsl" copyValue={`${hsl.h} ${hsl.s}% ${hsl.l}%`}>
                  <Meter name="H" value={`${hsl.h}°`} pct={(hsl.h / 360) * 100} marker gradient="linear-gradient(90deg,#e0443e,#e8a93a,#8fc74a,#3ec2b4,#4a6fe0,#a64fd4,#e0443e)" />
                  <Meter name="S" value={`${hsl.s}%`} pct={hsl.s} color="#7a6fd0" />
                  <Meter name="L" value={`${hsl.l}%`} pct={hsl.l} color="#6b7258" />
                </Instrument>
                <Instrument title="cmyk" copyValue={`${cmyk.c}, ${cmyk.m}, ${cmyk.y}, ${cmyk.k}`}>
                  <Meter name="C" value={cmyk.c} pct={cmyk.c} color="#2aa7c9" />
                  <Meter name="M" value={cmyk.m} pct={cmyk.m} color="#c9347f" />
                  <Meter name="Y" value={cmyk.y} pct={cmyk.y} color="#d8b92a" />
                  <Meter name="K" value={cmyk.k} pct={cmyk.k} color="#1d2016" />
                </Instrument>
              </div>

              <div className="mt-[22px] flex flex-wrap gap-3">
                <Link href={`/color/color-palette-generator?base=${encodeURIComponent(hex)}`} className="inline-flex min-h-12 items-center rounded-full bg-[var(--d-ink)] px-[26px] text-sm font-semibold text-[#f6f4ee] transition-colors hover:bg-[var(--d-accent)]">
                  Open in Palette Studio
                </Link>
                <Link href={`/color/color-mixer?colors=${hex.slice(1)},ffffff&ratios=70,30&model=ryb`} className="inline-flex min-h-12 items-center rounded-full border border-black/20 bg-white/80 px-[26px] text-sm font-semibold text-[var(--d-ink)] transition-colors hover:border-[var(--d-accent)]">
                  Mix this colour
                </Link>
                <Link href="/color/color-name-finder" className="inline-flex min-h-12 items-center rounded-full border border-black/20 bg-white/80 px-[26px] text-sm font-semibold text-[var(--d-ink)] transition-colors hover:border-[var(--d-accent)]">
                  Find another colour
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* harmony */}
      <section className="px-5 pb-14 sm:px-6 md:px-8">
        <div className="mx-auto w-full max-w-[72.5rem]">
          <p className={`${label} mb-2`}>{"// colour harmony"}</p>
          <h2 className="mb-[18px] font-heading text-[1.9rem] leading-[1.1] tracking-[-0.02em] text-[var(--d-ink)]">What goes with {colour.name}</h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {harmony.map((item) => (
              <li key={`${item.name}-${item.hex}`}>
                <Link href={colourHref(item.named)} className="block rounded-xl border border-[var(--d-line)] bg-white p-2.5 transition-colors hover:border-[var(--d-accent-line)]">
                  <span className="block h-16 rounded-md border border-black/10" style={{ background: item.hex }} aria-hidden="true" />
                  <span className={`${mono} mt-2 block text-[11px] text-[var(--d-muted)]`}>{item.name}</span>
                  <span className={`${mono} block text-[13px] font-bold text-[var(--d-ink)]`}>{item.hex}</span>
                  <span className={`${mono} block text-[11px] text-[#3d4a28]`}>≈ {item.named}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* shades generated from the current colour's hue and saturation */}
      <section className="px-5 pb-16 sm:px-6 md:px-8 md:pb-20">
        <div className="mx-auto w-full max-w-[72.5rem] border-y border-[var(--d-line)] py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={`${label} mb-2`}>{`// shades of ${hex}`}</p>
              <h2 className="font-heading text-[2.2rem] leading-[1.05] tracking-[-0.02em] text-[var(--d-ink)]">Shades of {colour.name}</h2>
              <p className="mt-2 text-sm text-[var(--d-muted)]">Darker to the left, lighter to the right; the original colour is highlighted in place.</p>
            </div>
            <Link href={`/color/color-mixer?colors=${hex.slice(1)},ffffff,000000&ratios=70,15,15&model=hsl`} className={`${mono} inline-flex min-h-10 items-center rounded-lg border border-[var(--d-line)] px-3 text-xs text-[#3d4a28] hover:border-[var(--d-accent-line)]`}>
              mix {colour.name} →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-11">
            {shades.map((shade) => (
              <article key={`${shade.hex}-${shade.lightness}`} className={shade.base ? "lg:-mt-2" : ""}>
                <div
                  className={`h-20 border border-black/10 ${shade.base ? "rounded-2xl ring-2 ring-[var(--d-ink)] ring-offset-2" : "rounded-md"}`}
                  style={{ background: shade.hex }}
                  aria-label={`${shade.hex}, ${shade.lightness}% lightness${shade.base ? ", base color" : ""}`}
                />
                <div className="mt-2 flex items-start justify-between gap-1">
                  <div>
                    <p className={`${mono} text-[11px] font-bold text-[var(--d-ink)]`}>{shade.hex}</p>
                    <p className={`${mono} text-[10px] text-[var(--d-muted)]`}>{shade.base ? "base · " : ""}{shade.lightness}%</p>
                  </div>
                  <CopyValue value={shade.hex} label={`${colour.name} shade ${shade.hex}`} compact />
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 border-t border-[var(--d-line)] pt-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className={label}>all 79 shades</h3>
              <span className={`${mono} text-[11px] text-[var(--d-muted)]`}>same hue · {hsl.s}% saturation</span>
            </div>
            <div className="grid grid-cols-10 gap-1 sm:grid-cols-[repeat(16,minmax(0,1fr))] lg:grid-cols-[repeat(20,minmax(0,1fr))]">
              {shadeGrid.map((shade, index) => (
                <CopyValueSwatch key={`${shade.hex}-${index}`} shade={shade} name={colour.name} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* closest recognised names: a fan of paint chips */}
      <section className="px-5 pb-20 sm:px-6 md:px-8">
        <div className="mx-auto w-full max-w-[72.5rem]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={`${label} mb-2`}>{"// closest matches"}</p>
              <h2 className="font-heading text-[2.2rem] leading-[1.05] tracking-[-0.02em] text-[var(--d-ink)]">Top 5 closest recognised colour names</h2>
            </div>
            <Link href="/color/colors" className={`${mono} text-xs text-[var(--d-muted)] hover:text-[var(--d-ink)]`}>all colour names →</Link>
          </div>

          <ul className="flex flex-wrap justify-center gap-4 pb-10 pt-8 lg:flex-nowrap lg:gap-0 lg:pt-[30px]">
            {closest.map((c, index) => {
              const rotation = [-7, -3.5, 0, 3.5, 7][index];
              return (
                <li key={c.name} className="lg:-mx-2.5">
                  <Link
                    href={colourHref(c.name)}
                    style={{ "--r": `${rotation}deg` }}
                    className="relative block w-[13.4rem] rounded-xl bg-white p-2.5 pb-3.5 shadow-[0_24px_40px_-26px_rgba(29,32,22,0.55),0_1px_0_rgba(29,32,22,0.06)] transition-transform duration-200 lg:[transform:rotate(var(--r))] lg:hover:z-10 lg:hover:[transform:rotate(0deg)_translateY(-14px)_scale(1.04)] motion-reduce:transition-none"
                  >
                    <span className="block h-[190px] rounded-md border border-black/10" style={{ background: c.hex }} aria-hidden="true" />
                    <span className="block px-1 pt-3">
                      <span className="block font-heading text-[22px] font-extrabold leading-[1.1] text-[var(--d-ink)]">{c.name}</span>
                      <span className={`${mono} mt-1 block text-[11px] text-[var(--d-muted)]`}>{similarity(c.d)}% · {c.source}</span>
                      <span className={`${mono} block text-xs text-[#3d4a28]`}>{String(c.hex).toUpperCase()}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </main>
  );
}

function CopyValueSwatch({ shade, name }) {
  return (
    <div className="group relative">
      <span className={`block h-10 rounded-sm border border-black/10 sm:h-11 ${shade.base ? "ring-2 ring-[var(--d-ink)] ring-offset-1" : ""}`} style={{ background: shade.hex }} title={`${shade.hex} · ${shade.lightness}% lightness`} />
      <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
        <CopyValue value={shade.hex} label={`${name} shade ${shade.hex}`} compact />
      </span>
    </div>
  );
}
