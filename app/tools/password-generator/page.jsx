"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Lock,
  RefreshCw,
  Save,
  Shield,
  Sparkles,
  X,
} from "lucide-react";

import ToolSeoContent from "@/components/tools/ToolSeoContent";
import { ToolHeroShell, ToolMockWindow } from "@/components/tools/ToolHeroShell";
import { ToolModeToggle, useToolPresets } from "@/components/tools/ToolWorkspacePrimitives";
import { TOOL_SEO } from "@/data/toolSeo";
import { trackEvent } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";

const PRESETS = {
  standard: { label: "Standard", mode: "password", length: 16, lowercase: true, uppercase: true, numbers: true, symbols: true, excludeAmbiguous: false },
  readable: { label: "Readable", mode: "password", length: 14, lowercase: true, uppercase: true, numbers: true, symbols: false, excludeAmbiguous: true },
  strong: { label: "Strong", mode: "password", length: 24, lowercase: true, uppercase: true, numbers: true, symbols: true, excludeAmbiguous: false },
};

const PASSPHRASE_WORDS = ["amber", "anchor", "apple", "atlas", "bamboo", "beacon", "birch", "breeze", "cedar", "cinder", "cloud", "comet", "coral", "dawn", "delta", "ember", "falcon", "fern", "forest", "harbor", "hazel", "island", "jade", "lantern", "maple", "meadow", "mist", "moon", "moss", "ocean", "olive", "orbit", "pebble", "pine", "pixel", "river", "sage", "shadow", "shore", "solar", "stone", "summit", "tide", "timber", "valley", "violet", "willow", "zephyr"];

const CATEGORIES = ["Work", "Personal", "Finance", "Social", "Developer", "Client", "Other"];

const defaultSaveForm = {
  websiteName: "",
  websiteUrl: "",
  username: "",
  password: "",
  category: "Work",
  notes: "",
  favorite: false,
};

function secureRandom(max) {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % max;
}

function estimateEntropy(password, lowercase, uppercase, numbers, symbols, mode, wordCount) {
  if (mode === "passphrase") return Math.round(wordCount * Math.log2(PASSPHRASE_WORDS.length));
  let pool = lowercase ? 26 : 0;
  if (uppercase) pool += 26;
  if (numbers) pool += 10;
  if (symbols) pool += 22;
  return password ? Math.round(password.length * Math.log2(pool)) : 0;
}

function buildPassword({ mode = "password", length, lowercase = true, uppercase, numbers, symbols, excludeAmbiguous = false, wordCount = 4, separator = "-", capitalizeWords = false }) {
  if (mode === "passphrase") {
    return Array.from({ length: wordCount }, () => {
      const word = PASSPHRASE_WORDS[secureRandom(PASSPHRASE_WORDS.length)];
      return capitalizeWords ? `${word[0].toUpperCase()}${word.slice(1)}` : word;
    }).join(separator);
  }
  let chars = lowercase ? "abcdefghijklmnopqrstuvwxyz" : "";
  if (uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (numbers) chars += "0123456789";
  if (symbols) chars += "!@#$%^&*()_+{}[]<>?";
  if (excludeAmbiguous) chars = chars.replace(/[Il1O0o]/g, "");
  if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";
  return Array.from({ length }, () => chars[secureRandom(chars.length)]).join("");
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [lowercase, setLowercase] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [mode, setMode] = useState("password");
  const [complexity, setComplexity] = useState("basic");
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [capitalizeWords, setCapitalizeWords] = useState(false);
  const [password, setPassword] = useState("");
  const [masked, setMasked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activePreset, setActivePreset] = useState("standard");
  const [isGenerating, setIsGenerating] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveVisible, setSaveVisible] = useState(false);
  const [saveForm, setSaveForm] = useState(defaultSaveForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [vaultStatus, setVaultStatus] = useState(null);
  const { presets: savedRulePresets, save: saveRulePreset, remove: removeRulePreset } = useToolPresets("password-generator");

  const entropy = useMemo(
    () => estimateEntropy(password, lowercase, uppercase, numbers, symbols, mode, wordCount),
    [lowercase, mode, numbers, password, symbols, uppercase, wordCount],
  );
  const strengthLabel = entropy < 45 ? "Fair" : entropy < 75 ? "Strong" : "Very strong";
  const lengthPercent = ((length - 8) / 56) * 100;
  const strengthBars = Math.max(1, Math.min(4, Math.ceil(entropy / 30)));
  const vaultReady =
    vaultStatus?.clerkConfigured &&
    vaultStatus?.sanityConfigured &&
    vaultStatus?.sanityWriteConfigured &&
    vaultStatus?.vaultSecretConfigured;
  const vaultSetupMessage =
    "Vault storage needs SANITY_API_WRITE_TOKEN in .env.local. Add the token, then restart the dev server.";

  const showToast = (message) => {
    toast.success(message);
  };

  const generate = (settings) => {
    const nextSettings = settings || { mode, length, lowercase, uppercase, numbers, symbols, excludeAmbiguous, wordCount, separator, capitalizeWords };
    setIsGenerating(true);
    window.setTimeout(() => {
      const next = buildPassword(nextSettings);
      setPassword(next);
      setPulseKey((value) => value + 1);
      setIsGenerating(false);
      trackEvent("password_generated", {
        tool_slug: "password-generator",
        length: nextSettings.length,
        has_uppercase: nextSettings.uppercase,
        has_numbers: nextSettings.numbers,
        has_symbols: nextSettings.symbols,
        preset: activePreset,
      });
    }, 160);
  };

  useEffect(() => {
    generate(PRESETS.standard);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadVaultStatus() {
      try {
        const response = await fetch("/api/vault/status", { cache: "no-store" });
        const data = await response.json();
        if (!cancelled) setVaultStatus(data);
      } catch {
        if (!cancelled) setVaultStatus({ ok: false });
      }
    }

    loadVaultStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  const applyPreset = (key) => {
    const preset = PRESETS[key];
    setActivePreset(key);
    setLength(preset.length);
    setMode(preset.mode || "password");
    setLowercase(preset.lowercase !== false);
    setUppercase(preset.uppercase);
    setNumbers(preset.numbers);
    setSymbols(preset.symbols);
    setExcludeAmbiguous(Boolean(preset.excludeAmbiguous));
    generate(preset);
  };

  const copyPassword = async (value = password) => {
    if (!value) return;
    /* copyText() reports itself through the global copy toast - one notice. */
    await copyText(value, "Password copied", {
      tool_slug: "password-generator",
      copy_type: "generated_password",
      strength_bits: entropy,
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const openSaveModal = () => {
    setSaveError(vaultStatus && !vaultReady ? vaultSetupMessage : "");
    setSaveVisible(false);
    setSaveForm((current) => ({
      ...defaultSaveForm,
      websiteName: current.websiteName,
      websiteUrl: current.websiteUrl,
      username: current.username,
      category: current.category || "Work",
      password,
    }));
    setSaveOpen(true);
  };

  const updateSaveForm = (key, value) => {
    setSaveForm((current) => ({ ...current, [key]: value }));
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setSaveError("");

    if (!saveForm.websiteName.trim()) {
      setSaveError("Website name is required.");
      return;
    }

    if (!saveForm.password.trim()) {
      setSaveError("Password is required.");
      return;
    }

    if (vaultStatus && !vaultReady) {
      setSaveError(vaultSetupMessage);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/vault/passwords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saveForm),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        throw new Error(data.message || "Could not save this password.");
      }

      setSaveOpen(false);
      setSaveForm(defaultSaveForm);
      showToast("Password saved to Vault");
      trackEvent("password_vault_saved", {
        tool_slug: "password-generator",
        category: saveForm.category,
        favorite: saveForm.favorite,
      });
    } catch (error) {
      setSaveError(error.message || "Could not save this password.");
    } finally {
      setSaving(false);
    }
  };

  const toggleClass = (active) =>
    `inline-flex items-center gap-3 text-base font-semibold transition ${
      active ? "text-slate-950" : "text-slate-500 hover:text-slate-950"
    }`;

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-slate-950">
      <h1 className="sr-only">Password Generator</h1>
      <ToolHeroShell
        eyebrow="Browser-first password generator"
        title="Generate passwords without second guessing."
        description="Create strong passwords with clear controls, instant copy, and an optional secure vault when you want to save one."
        icon={Lock}
        badges={[
          [Shield, "Local only"],
          [Sparkles, "Strong by default"],
          [Copy, "Instant copy"],
        ]}
        stats={[
          ["Entropy", `${entropy} bits`],
          ["Strength", strengthLabel],
          ["Stored only if saved", "Locked"],
        ]}
      >
        <ToolMockWindow>

          <div className="p-6 md:p-8 lg:p-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-full bg-slate-100 p-1" role="group" aria-label="Generator type">
                {[{ id: "password", label: "Password" }, { id: "passphrase", label: "Passphrase" }].map((item) => (
                  <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => { setMode(item.id); setActivePreset("custom"); }} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === item.id ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}>{item.label}</button>
                ))}
              </div>
              <ToolModeToggle mode={complexity} onChange={setComplexity} />
            </div>
            <p className="text-base font-semibold text-slate-950">Your password</p>
            <div className="mt-5 flex items-center gap-4">
              <div
                key={pulseKey}
                className="password-pop min-h-[58px] flex-1 break-all text-4xl font-medium leading-tight tracking-[0.08em] text-slate-950"
              >
                {masked ? "*".repeat(password.length) : password}
              </div>
              <button
                type="button"
                onClick={() => copyPassword()}
                className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-slate-950 text-white transition hover:bg-primary"
                aria-label="Copy password"
              >
                {copied ? <Check className="h-7 w-7" /> : <Copy className="h-7 w-7" />}
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <span role="status" aria-live="polite" className="inline-flex items-center gap-3 text-base font-semibold text-slate-950">
                <Shield className="h-6 w-6 text-primary" />
                <span><span className="text-slate-500">Strength:</span> {strengthLabel}</span>
              </span>
              <span className="rounded-full bg-primary/15 px-5 py-2 text-base font-semibold text-primary">
                {entropy} bits
              </span>
              <div className="flex gap-2">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-2.5 w-9 rounded-full transition ${
                      index < strengthBars ? "bg-primary" : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setMasked((value) => !value)}
                className="ml-auto inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary/30 hover:text-primary"
              >
                {masked ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                {masked ? "Show" : "Hide"}
              </button>
            </div>

            <div className="my-8 border-t border-slate-200" />

            <div className="flex items-center justify-between gap-4">
              <label className="text-base font-semibold text-slate-950" htmlFor="password-length">
                {mode === "passphrase" ? "Words" : "Length"}
              </label>
              <span className="inline-flex items-center gap-3 text-base text-slate-700">
                <strong className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-xl text-slate-950">
                  {mode === "passphrase" ? wordCount : length}
                </strong>
                {mode === "passphrase" ? "words" : "characters"}
              </span>
            </div>
            {mode === "password" ? <input
              id="password-length"
              type="range"
              aria-label="Password length"
              min="8"
              max="64"
              value={length}
              onChange={(event) => {
                setLength(Number(event.target.value));
                setActivePreset("custom");
              }}
              onMouseUp={() => generate({ length, uppercase, numbers, symbols })}
              onTouchEnd={() => generate({ length, uppercase, numbers, symbols })}
              className="password-range mt-7 h-3 w-full cursor-pointer appearance-none rounded-full"
              style={{
                background: `linear-gradient(to right, var(--brand-primary) 0%, var(--brand-primary) ${lengthPercent}%, rgba(15,23,42,0.12) ${lengthPercent}%, rgba(15,23,42,0.12) 100%)`,
              }}
            /> : <input id="password-length" type="range" aria-label="Passphrase word count" min="3" max="8" value={wordCount} onChange={(event) => { setWordCount(Number(event.target.value)); setActivePreset("custom"); }} onMouseUp={() => generate()} onTouchEnd={() => generate()} className="password-range mt-7 h-3 w-full cursor-pointer appearance-none rounded-full" />}
            <div className="mt-3 flex justify-between text-sm font-semibold text-slate-500">
              <span>{mode === "passphrase" ? 3 : 8}</span>
              <span>{mode === "passphrase" ? 8 : 64}</span>
            </div>

            {mode === "password" ? <div className="mt-8">
              <p className="mb-5 text-base font-semibold text-slate-950">Include</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Lowercase (a-z)", lowercase, setLowercase],
                  ["Uppercase (A-Z)", uppercase, setUppercase],
                  ["Numbers (0-9)", numbers, setNumbers],
                  ["Symbols (!@#)", symbols, setSymbols],
                ].map(([label, active, setter]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setter(!active);
                      setActivePreset("custom");
                    }}
                    className={toggleClass(active)}
                    aria-pressed={active}
                  >
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-md ${
                        active ? "bg-primary text-white" : "border border-slate-200 bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-4 w-4" />
                    </span>
                    {label}
                  </button>
                ))}
              </div>
            </div> : <div className="mt-8 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Separator<select value={separator} onChange={(event) => setSeparator(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4"><option value="-">Hyphen (-)</option><option value="_">Underscore (_)</option><option value=".">Dot (.)</option><option value=" ">Space</option></select></label><button type="button" onClick={() => setCapitalizeWords((value) => !value)} aria-pressed={capitalizeWords} className={toggleClass(capitalizeWords)}><span className={`grid h-7 w-7 place-items-center rounded-md ${capitalizeWords ? "bg-primary text-white" : "border border-slate-200 bg-white text-transparent"}`}><Check className="h-4 w-4" /></span>Capitalize words</button></div>}

            {complexity === "advanced" ? <div className="mt-8 rounded-[1.25rem] bg-slate-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-slate-950">Advanced rules</p><p className="mt-1 text-xs text-slate-500">Save reusable settings in this browser.</p></div><button type="button" onClick={() => saveRulePreset({ name: `${mode === "passphrase" ? "Passphrase" : "Password"} preset`, settings: { mode, length, lowercase, uppercase, numbers, symbols, excludeAmbiguous, wordCount, separator, capitalizeWords } })} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-primary ring-1 ring-slate-200"><Save className="h-4 w-4" />Save preset</button></div>
              {mode === "password" ? <button type="button" onClick={() => setExcludeAmbiguous((value) => !value)} aria-pressed={excludeAmbiguous} className={`${toggleClass(excludeAmbiguous)} mt-5`}><span className={`grid h-7 w-7 place-items-center rounded-md ${excludeAmbiguous ? "bg-primary text-white" : "border border-slate-200 bg-white text-transparent"}`}><Check className="h-4 w-4" /></span>Exclude ambiguous characters (I, l, 1, O, 0)</button> : null}
              {savedRulePresets.length ? <div className="mt-5 flex flex-wrap gap-2">{savedRulePresets.map((preset) => <span key={preset.id} className="inline-flex items-center rounded-full bg-white text-xs font-semibold ring-1 ring-slate-200"><button type="button" onClick={() => { const settings = preset.settings || {}; setMode(settings.mode || "password"); setLength(settings.length || 16); setLowercase(settings.lowercase !== false); setUppercase(Boolean(settings.uppercase)); setNumbers(Boolean(settings.numbers)); setSymbols(Boolean(settings.symbols)); setExcludeAmbiguous(Boolean(settings.excludeAmbiguous)); setWordCount(settings.wordCount || 4); setSeparator(settings.separator || "-"); setCapitalizeWords(Boolean(settings.capitalizeWords)); generate(settings); }} className="px-3 py-2">{preset.name}</button><button type="button" onClick={() => removeRulePreset(preset.id)} className="px-2 py-2 text-rose-500" aria-label={`Delete ${preset.name}`}><X className="h-3.5 w-3.5" /></button></span>)}</div> : null}
            </div> : null}

            <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_190px]">
              <button
                type="button"
                onClick={() => generate()}
                disabled={isGenerating}
                className="inline-flex h-16 items-center justify-center gap-3 rounded-lg bg-primary px-6 text-xl font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"
              >
                <RefreshCw className={`h-6 w-6 ${isGenerating ? "animate-spin" : ""}`} />
                Generate new password
              </button>
              <button
                type="button"
                onClick={openSaveModal}
                disabled={!password}
                className="inline-flex h-16 items-center justify-center gap-2 rounded-lg border border-primary/25 bg-white px-5 text-base font-semibold text-primary transition hover:bg-primary/10 disabled:opacity-50"
              >
                <Save className="h-5 w-5" />
                Save
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-base font-semibold text-slate-500">
              <Shield className="h-5 w-5 text-primary" />
              Generated locally. Save only when you choose.
              <span className="hidden sm:inline">|</span>
              <button
                type="button"
                onClick={() => applyPreset(activePreset === "custom" ? "standard" : activePreset)}
                className="text-primary underline-offset-4 hover:underline"
              >
                Refresh current setup
              </button>
            </div>
          </div>
        </ToolMockWindow>
      </ToolHeroShell>

      <section className="mx-auto mt-16 max-w-7xl px-0">
        <ToolSeoContent {...TOOL_SEO["password-generator"]} />
      </section>

      {saveOpen && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/45 px-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={savePassword}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[1.5rem] bg-white p-5 shadow-2xl md:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-primary">PixHolm Vault</p>
                <h2 className="mt-2 text-3xl text-slate-950">Save password</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Store this password in your account with the website, username, category, and notes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSaveOpen(false)}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:text-slate-950"
                aria-label="Close save password dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                Website name
                <input
                  value={saveForm.websiteName}
                  onChange={(event) => updateSaveForm("websiteName", event.target.value)}
                  placeholder="PixHolm"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base text-slate-950 outline-none transition focus:border-primary"
                />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                Website URL
                <input
                  value={saveForm.websiteUrl}
                  onChange={(event) => updateSaveForm("websiteUrl", event.target.value)}
                  placeholder="https://example.com"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base text-slate-950 outline-none transition focus:border-primary"
                />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                Username / Email
                <input
                  value={saveForm.username}
                  onChange={(event) => updateSaveForm("username", event.target.value)}
                  placeholder="name@example.com"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base text-slate-950 outline-none transition focus:border-primary"
                />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                Category
                <select
                  value={saveForm.category}
                  onChange={(event) => updateSaveForm("category", event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base text-slate-950 outline-none transition focus:border-primary"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="mt-4 block space-y-2 text-sm font-semibold text-slate-700">
              Password
              <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-primary">
                <input
                  type={saveVisible ? "text" : "password"}
                  value={saveForm.password}
                  onChange={(event) => updateSaveForm("password", event.target.value)}
                  className="h-12 min-w-0 flex-1 bg-transparent px-4 text-base text-slate-950 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSaveVisible((value) => !value)}
                  className="grid h-12 w-12 place-items-center text-slate-600 transition hover:text-primary"
                  aria-label={saveVisible ? "Hide password" : "Show password"}
                >
                  {saveVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => copyPassword(saveForm.password)}
                  className="grid h-12 w-12 place-items-center text-slate-600 transition hover:text-primary"
                  aria-label="Copy password"
                >
                  <Copy className="h-5 w-5" />
                </button>
              </div>
            </label>

            <label className="mt-4 block space-y-2 text-sm font-semibold text-slate-700">
              Notes
              <textarea
                value={saveForm.notes}
                onChange={(event) => updateSaveForm("notes", event.target.value)}
                rows={3}
                placeholder="Optional recovery notes or project context"
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-950 outline-none transition focus:border-primary"
              />
            </label>

            <button
              type="button"
              onClick={() => updateSaveForm("favorite", !saveForm.favorite)}
              className={`mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                saveForm.favorite
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-slate-200 bg-white text-slate-600 hover:text-slate-950"
              }`}
              aria-pressed={saveForm.favorite}
            >
              <Heart className={`h-4 w-4 ${saveForm.favorite ? "fill-current" : ""}`} />
              Favourite
            </button>

            {saveError && (
              <div className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold leading-6 text-amber-800">
                {saveError}{" "}
                <Link href="/tools/password-generator/saved" className="underline underline-offset-4">
                  Open Vault
                </Link>
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
              <button
                type="submit"
                disabled={saving || (vaultStatus && !vaultReady)}
                className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-4 text-base font-semibold text-white transition hover:bg-primary disabled:opacity-60"
              >
                <Save className="h-5 w-5" />
                {saving ? "Saving..." : "Save password"}
              </button>
              <button
                type="button"
                onClick={() => setSaveOpen(false)}
                className="inline-flex h-[52px] items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-4 text-base font-semibold text-slate-700 transition hover:text-slate-950"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <style jsx>{`
        @keyframes password-pop {
          0% {
            opacity: 0.45;
            transform: translateY(6px) scale(0.99);
            filter: blur(2px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }

        .password-pop {
          animation: password-pop 0.24s ease both;
        }
      `}</style>
      <style jsx global>{`
        .password-range::-webkit-slider-thumb {
          appearance: none;
          width: 26px;
          height: 26px;
          border-radius: 999px;
          background: var(--brand-primary);
          border: 5px solid white;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18);
        }

        .password-range::-moz-range-thumb {
          width: 26px;
          height: 26px;
          border-radius: 999px;
          background: var(--brand-primary);
          border: 5px solid white;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18);
        }
      `}</style>
    </main>
  );
}
