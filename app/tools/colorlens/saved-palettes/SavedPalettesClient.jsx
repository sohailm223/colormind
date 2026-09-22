"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { SignInButton, useUser } from "@clerk/nextjs";
import { copyText } from "@/lib/clipboard";
import { ArrowLeft, Copy, Download, ExternalLink, Palette, RefreshCw, Save, Search, Trash2 } from "lucide-react";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

function formatCss(colors) {
  return `:root {\n${colors.map((color, index) => `  --colormind-${index + 1}: ${color};`).join("\n")}\n}`;
}

function formatTailwind(colors) {
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n${colors.map((color, index) => `        colormind${index + 1}: "${color}",`).join("\n")}\n      }\n    }\n  }\n}`;
}

function downloadJson(palette) {
  const blob = new Blob([JSON.stringify(palette, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${(palette.name || "colormind-palette").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function SavedPalettesAccount() {
  const { isSignedIn, isLoaded } = useUser();
  const [palettes, setPalettes] = useState([]);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  /*
   * The saved list funnels both outcomes into one string, so the tone is read
   * from the wording: anything that could not be done reports as an error.
   */
  useEffect(() => {
    if (!message) return;
    if (/could not|failed|error|missing|denied/i.test(message)) toast.error(message);
    else toast.success(message);
  }, [message]);
  const [renaming, setRenaming] = useState({});
  const [query, setQuery] = useState("");
  const [websiteFilter, setWebsiteFilter] = useState("all");

  const stats = useMemo(
    () => [
      ["Saved palettes", palettes.length],
      ["Saved colors", colors.length],
      ["Websites", new Set(palettes.map((item) => item.websiteHost).filter(Boolean)).size],
    ],
    [colors.length, palettes],
  );
  const websites = useMemo(
    () => ["all", ...Array.from(new Set(palettes.map((item) => item.websiteHost).filter(Boolean))).sort()],
    [palettes],
  );
  const filteredPalettes = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return palettes.filter((palette) => {
      const matchesWebsite = websiteFilter === "all" || palette.websiteHost === websiteFilter;
      const haystack = `${palette.name || ""} ${palette.websiteHost || ""} ${(palette.colors || []).join(" ")}`.toLowerCase();
      return matchesWebsite && (!needle || haystack.includes(needle));
    });
  }, [palettes, query, websiteFilter]);

  async function loadSaved() {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [paletteResponse, colorResponse] = await Promise.all([
        fetch("/api/color-palettes/saved", { cache: "no-store" }),
        fetch("/api/colors/saved", { cache: "no-store" }),
      ]);
      const [paletteData, colorData] = await Promise.all([paletteResponse.json(), colorResponse.json()]);
      setPalettes(paletteData.ok ? paletteData.palettes || [] : []);
      setColors(colorData.ok ? colorData.colors || [] : []);
      setMessage(paletteData.ok ? "" : paletteData.message || "Could not load palettes");
    } catch {
      setMessage("Could not load saved colors right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isLoaded) loadSaved();
  }, [isLoaded, isSignedIn]);

  /*
   * Uses the shared copy helper so saved palettes report through the same
   * toast as every other tool, and so copying still works where the async
   * Clipboard API is unavailable.
   */
  async function copyValue(value, label) {
    await copyText(value, `${label} copied`, {
      tool_slug: "colorlens-saved-palettes",
      copy_type: "saved_palette",
    });
  }

  async function renamePalette(id) {
    const name = renaming[id]?.trim();
    if (!name) return;
    const response = await fetch(`/api/color-palettes/saved/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await response.json();
    if (!data.ok) {
      setMessage(data.message || "Could not rename palette");
      return;
    }
    setPalettes((prev) => prev.map((item) => (item._id === id ? { ...item, name, updatedAt: new Date().toISOString() } : item)));
    setRenaming((prev) => ({ ...prev, [id]: "" }));
    setMessage("Palette renamed");
  }

  async function deletePalette(id) {
    const response = await fetch(`/api/color-palettes/saved/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!data.ok) {
      setMessage(data.message || "Could not delete palette");
      return;
    }
    setPalettes((prev) => prev.filter((item) => item._id !== id));
    setMessage("Palette deleted");
  }

  async function deleteColor(id) {
    const response = await fetch(`/api/colors/saved/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!data.ok) {
      setMessage(data.message || "Could not delete color");
      return;
    }
    setColors((prev) => prev.filter((item) => item._id !== id));
    setMessage("Color deleted");
  }

  return (
    <main className="relative bg-[#f6f3ee] min-h-screen px-5 pb-16 pt-28 text-slate-950 md:px-8">
      <section className="relative z-10 mx-auto max-w-7xl">
        <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to profile
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.65fr_1.35fr]">
          <aside>
            <p className="tool-startup-eyebrow w-fit">
              <Palette className="h-4 w-4" />
              Account colors
            </p>
            <h1 className="tool-startup-title mt-6 max-w-xl">My saved palettes.</h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-slate-600">
              Palettes saved from the ColorMind Picker extension are stored in Sanity under your login. Guest extension saves stay on that device until you sign in.
            </p>
            <div className="mt-7 grid grid-cols-3 gap-3">
              {stats.map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white/75 p-4 ring-1 ring-slate-200">
                  <strong className="block font-heading text-3xl text-slate-950">{value}</strong>
                  <span className="mt-1 block text-xs font-black uppercase tracking-[0.12em] text-slate-500">{label}</span>
                </div>
              ))}
            </div>
            <button onClick={loadSaved} className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-slate-950 px-5 text-sm font-black text-white transition hover:bg-primary">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

          </aside>

          <section className="space-y-5">
            {!clerkEnabled ? (
              <div className="rounded-[1.4rem] bg-white p-8 ring-1 ring-slate-200">
                <h2 className="font-heading text-3xl">Clerk keys needed</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">Add Clerk keys to use account saved palettes locally.</p>
              </div>
            ) : !isSignedIn ? (
              <div className="rounded-[1.4rem] bg-white p-8 ring-1 ring-slate-200">
                <h2 className="font-heading text-3xl">Sign in to see account palettes</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">The extension still saves guest palettes locally, but account sync needs login.</p>
                <SignInButton mode="modal">
                  <button className="mt-6 h-12 rounded-full bg-slate-950 px-6 text-sm font-black text-white">Sign in</button>
                </SignInButton>
              </div>
            ) : loading ? (
              <div className="rounded-[1.4rem] bg-white p-8 text-center font-bold text-slate-500 ring-1 ring-slate-200">Loading palettes...</div>
            ) : palettes.length ? (
              <>
                <div className="grid gap-3 rounded-[1.4rem] bg-white/80 p-4 ring-1 ring-slate-200 md:grid-cols-[1fr_220px]">
                  <label className="relative block">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search palettes, websites, or HEX"
                      className="h-12 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm font-bold outline-none focus:border-primary"
                    />
                  </label>
                  <select
                    value={websiteFilter}
                    onChange={(event) => setWebsiteFilter(event.target.value)}
                    className="h-12 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold outline-none focus:border-primary"
                  >
                    {websites.map((website) => (
                      <option key={website} value={website}>{website === "all" ? "All websites" : website}</option>
                    ))}
                  </select>
                </div>
                {filteredPalettes.map((palette) => (
                <article key={palette._id} className="rounded-[1.4rem] bg-white/88 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.06)] ring-1 ring-slate-200">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-heading text-3xl text-slate-950">{palette.name}</h2>
                      <p className="mt-1 text-sm font-semibold text-slate-500">{palette.websiteHost || "Manual palette"} - {palette.colors?.length || 0} colors</p>
                    </div>
                    {palette.websiteUrl ? (
                      <a href={palette.websiteUrl} target="_blank" className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-700" rel="noreferrer">
                        Website
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>

                  <div className="mt-5 grid grid-cols-4 gap-3 md:grid-cols-8">
                    {(palette.colors || []).map((color, index) => (
                      <button key={`${palette._id}-${color}-${index}`} onClick={() => copyValue(color, color)} className="group overflow-hidden rounded-2xl bg-slate-50 text-left ring-1 ring-slate-200">
                        <span className="block h-20" style={{ background: color }} />
                        <span className="block truncate px-2 py-2 text-xs font-black text-slate-700">{color}</span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto]">
                    <input
                      value={renaming[palette._id] ?? ""}
                      onChange={(event) => setRenaming((prev) => ({ ...prev, [palette._id]: event.target.value }))}
                      placeholder="Rename palette"
                      className="h-11 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold outline-none focus:border-primary"
                    />
                    <button onClick={() => renamePalette(palette._id)} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-black text-white">
                      <Save className="h-4 w-4" />
                      Rename
                    </button>
                    <button onClick={() => copyValue(formatCss(palette.colors || []), "CSS")} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-black text-slate-700">
                      <Copy className="h-4 w-4" />
                      CSS
                    </button>
                    <button onClick={() => copyValue(formatTailwind(palette.colors || []), "Tailwind")} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-black text-slate-700">
                      <Copy className="h-4 w-4" />
                      Tailwind
                    </button>
                    <button onClick={() => downloadJson(palette)} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-black text-slate-700">
                      <Download className="h-4 w-4" />
                      JSON
                    </button>
                  </div>
                  <button onClick={() => deletePalette(palette._id)} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-red-50 px-4 text-xs font-black text-red-600">
                    <Trash2 className="h-4 w-4" />
                    Delete palette
                  </button>
                </article>
                ))}
                {!filteredPalettes.length ? (
                  <div className="rounded-[1.4rem] bg-white p-8 ring-1 ring-slate-200">
                    <h2 className="font-heading text-3xl">No matching palettes</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-600">Try a different website, palette name, or HEX value.</p>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="rounded-[1.4rem] bg-white p-8 ring-1 ring-slate-200">
                <h2 className="font-heading text-3xl">No account palettes yet</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">Use the ColorMind Picker extension to save a website palette, then refresh this page.</p>
              </div>
            )}

            {colors.length ? (
              <section className="rounded-[1.4rem] bg-white/80 p-5 ring-1 ring-slate-200">
                <h2 className="font-heading text-3xl">Recent saved colors</h2>
                <div className="mt-4 grid grid-cols-5 gap-3 md:grid-cols-10">
                  {colors.slice(0, 20).map((item) => (
                    <div key={item._id} className="overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-200">
                      <button onClick={() => copyValue(item.hex, item.hex)} className="block w-full text-left">
                      <span className="block h-14" style={{ background: item.hex }} />
                      <span className="block truncate px-2 py-2 text-[11px] font-black">{item.hex}</span>
                      </button>
                      <button onClick={() => deleteColor(item._id)} className="block w-full border-t border-slate-200 py-1.5 text-[10px] font-black text-red-600">Delete</button>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </section>
        </div>
      </section>
    </main>
  );
}

function SavedPalettesUnavailable() {
  return (
    <main className="relative bg-[#f6f3ee] min-h-screen px-5 pb-16 pt-28 text-slate-950 md:px-8">
      <section className="relative z-10 mx-auto max-w-5xl">
        <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to profile
        </Link>
        <div className="mt-8 max-w-2xl rounded-[1.4rem] bg-white p-8 ring-1 ring-slate-200">
          <p className="tool-startup-eyebrow w-fit">
            <Palette className="h-4 w-4" />
            Account colors
          </p>
          <h1 className="tool-startup-title mt-6">Saved palettes need account setup.</h1>
          <p className="mt-4 text-base leading-8 text-slate-600">
            Add your Clerk environment variables to enable account palette sync.
          </p>
        </div>
      </section>
    </main>
  );
}

export default function SavedPalettesClient() {
  // Do not call Clerk hooks when this deployment does not have Clerk configured.
  if (!clerkEnabled) return <SavedPalettesUnavailable />;
  return <SavedPalettesAccount />;
}
