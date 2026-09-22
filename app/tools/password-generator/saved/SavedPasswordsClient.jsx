"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SignInButton, useUser } from "@clerk/nextjs";
import {
  Activity,
  ArrowLeft,
  AlertTriangle,
  Check,
  Copy,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Fingerprint,
  Globe2,
  Heart,
  KeyRound,
  LockKeyhole,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { copyText } from "@/lib/clipboard";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
const categories = ["Work", "Personal", "Finance", "Social", "Developer", "Client", "Other"];
const VAULT_PIN_KEY = "colormind_vault_pin_hash";
const VAULT_UNLOCKED_KEY = "colormind_vault_unlocked_until";
const VAULT_LOCK_MINUTES = 10;
const emptyForm = {
  websiteName: "",
  websiteUrl: "",
  username: "",
  password: "",
  notes: "",
  category: "Work",
  favorite: false,
};

function makePassword(length = 18) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => chars[value % chars.length]).join("");
}

function getFavicon(url) {
  try {
    const parsed = new URL(url?.startsWith("http") ? url : `https://${url}`);
    return `${parsed.origin}/favicon.ico`;
  } catch {
    return "";
  }
}

function maskPassword() {
  return "************";
}

function normalizeIdentity(value) {
  return String(value || "").trim().toLowerCase();
}

function getSecurityStatus(item, revealedPassword) {
  if (!revealedPassword) return "unknown";
  if (revealedPassword.length < 12) return "weak";
  if (!/[A-Z]/.test(revealedPassword) || !/[0-9]/.test(revealedPassword)) return "weak";
  if (!/[^A-Za-z0-9]/.test(revealedPassword)) return "medium";
  return "strong";
}

async function hashPin(pin) {
  const bytes = new TextEncoder().encode(`colormind-vault:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function formatActivityDate(value) {
  if (!value) return "Never";
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function VaultDisabled({
  title = "Account vault needs Clerk keys.",
  description = "Add Clerk publishable and secret keys, Sanity write token, and PASSWORD_VAULT_SECRET to enable secure account saving.",
}) {
  return (
    <main className="relative bg-[#f6f3ee] min-h-screen overflow-hidden px-4 py-10 text-slate-950 md:px-8">
      <section className="relative mx-auto max-w-6xl">
        <Link href="/tools/password-generator" className="inline-flex items-center gap-2 rounded-full bg-white/82 px-4 py-2 text-sm font-bold text-primary ring-1 ring-slate-200/80 transition hover:bg-white">
          <ArrowLeft className="h-4 w-4" />
          Back to generator
        </Link>
        <div className="mt-14 grid gap-8 rounded-[2rem] bg-white/78 p-6 shadow-[0_28px_90px_rgba(15,23,42,0.10)] ring-1 ring-slate-200/80 backdrop-blur md:p-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-3xl">
          <p className="tool-startup-eyebrow w-fit">
            <LockKeyhole className="h-4 w-4" />
            ColorMind Vault
          </p>
          <h1 className="mt-6 max-w-3xl font-heading text-5xl leading-[0.92] text-slate-950 md:text-7xl">{title}</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            {description}
          </p>
          </div>
          <div className="grid gap-3">
            {[
              [Fingerprint, "Authentication", "Connect Clerk keys"],
              [Database, "Encrypted storage", "Add Sanity write token"],
              [ShieldCheck, "Vault secret", "Set PASSWORD_VAULT_SECRET"],
            ].map(([Icon, title, text]) => (
              <div key={title} className="flex items-center gap-4 rounded-2xl bg-[#f8faf5] p-4 ring-1 ring-slate-200/80">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-primary ring-1 ring-slate-200">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-black text-slate-950">{title}</span>
                  <span className="mt-1 block text-xs font-semibold text-slate-500">{text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-2xl">
      {message}
    </div>
  );
}

function ConfirmDialog({ item, onCancel, onConfirm }) {
  if (!item) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[1.7rem] bg-white p-6 shadow-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Trash2 className="h-5 w-5" />
        </div>
        <h2 className="mt-5 font-heading text-3xl text-slate-950">Delete password?</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          This will permanently remove <strong>{item.websiteName}</strong> from your Vault.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onCancel} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function PasswordDialog({ mode, initialItem, existingItems, onClose, onSaved }) {
  const [form, setForm] = useState(() => initialItem || emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isEdit = mode === "edit";
  const duplicate = useMemo(() => {
    const website = normalizeIdentity(form.websiteName || form.websiteUrl);
    const username = normalizeIdentity(form.username);
    if (!website && !username) return null;
    return (existingItems || []).find((item) => {
      if (isEdit && item._id === initialItem?._id) return false;
      const itemWebsite = normalizeIdentity(item.websiteName || item.websiteUrl);
      const itemUsername = normalizeIdentity(item.username);
      return itemWebsite === website && itemUsername === username;
    });
  }, [existingItems, form.username, form.websiteName, form.websiteUrl, initialItem?._id, isEdit]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setError("");
    if (!form.websiteName.trim() || (!isEdit && !form.password.trim())) return;
    setSaving(true);
    const response = await fetch(isEdit ? `/api/vault/passwords/${initialItem._id}` : "/api/vault/passwords", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setSaving(false);
    if (data.ok) {
      onSaved(data.item, isEdit);
      onClose();
    } else {
      setError(data.message || "Could not save password");
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/45 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-[1.9rem] bg-white p-5 shadow-2xl md:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-primary">
              {isEdit ? "Edit password" : "Add password"}
            </p>
            <h2 className="mt-2 font-heading text-3xl text-slate-950">
              {isEdit ? "Update Vault item" : "Save to ColorMind Vault"}
            </h2>
          </div>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {[
            ["websiteName", "Website Name", "Google Workspace"],
            ["websiteUrl", "Website URL", "https://example.com"],
            ["username", "Username / Email", "you@example.com"],
            ["password", isEdit ? "New Password optional" : "Password", "Paste or generate password"],
          ].map(([key, label, placeholder]) => (
            <label key={key} className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.14em] text-slate-500">{label}</span>
              <input
                value={form[key] || ""}
                onChange={(event) => update(key, event.target.value)}
                placeholder={placeholder}
                type={key === "password" ? "password" : "text"}
                className="h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none transition focus:border-primary/45 focus:bg-white focus:ring-4 focus:ring-primary/10"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <label className="block">
            <span className="mb-2 block text-xs font-black uppercase tracking-[0.14em] text-slate-500">Category</span>
            <select
              value={form.category}
              onChange={(event) => update("category", event.target.value)}
              className="h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-primary/45"
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => update("password", makePassword())}
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-white"
          >
            <RefreshCw className="h-4 w-4" />
            Generate Password
          </button>
        </div>

        <label className="mt-4 block">
          <span className="mb-2 block text-xs font-black uppercase tracking-[0.14em] text-slate-500">Notes</span>
          <textarea
            value={form.notes || ""}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="Recovery notes, client name, internal reference..."
            rows={4}
            className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none transition focus:border-primary/45 focus:bg-white focus:ring-4 focus:ring-primary/10"
          />
        </label>

        {duplicate ? (
          <div className="mt-4 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              A Vault item for {duplicate.websiteName} with this username already exists. Saving will create another item.
            </span>
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => update("favorite", !form.favorite)}
          className={`mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
            form.favorite ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-600"
          }`}
        >
          <Heart className={`h-4 w-4 ${form.favorite ? "fill-current" : ""}`} />
          Favourite
        </button>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <button
            onClick={save}
            disabled={saving || !form.websiteName.trim() || (!isEdit && !form.password.trim())}
            className="inline-flex h-[52px] items-center justify-center rounded-2xl bg-slate-950 px-5 text-sm font-bold text-white disabled:opacity-45"
          >
            {saving ? "Saving..." : "Save"}
          </button>
          <button onClick={onClose} className="inline-flex h-[52px] items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function VaultCard({ item, revealedPassword, onCopyUsername, onCopyPassword, onReveal, onEdit, onDelete }) {
  const favicon = getFavicon(item.websiteUrl);
  const status = getSecurityStatus(item, revealedPassword);
  const statusClass =
    status === "strong"
      ? "bg-emerald-50 text-emerald-700"
      : status === "medium"
        ? "bg-amber-50 text-amber-700"
        : status === "weak"
          ? "bg-red-50 text-red-700"
          : "bg-slate-100 text-slate-500";

  return (
    <article className="group rounded-[1.6rem] bg-white p-5 ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:ring-primary/30">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#f3f5f1] text-primary ring-1 ring-slate-200">
            {favicon ? (
              <img src={favicon} alt="" className="h-6 w-6" onError={(event) => (event.currentTarget.style.display = "none")} />
            ) : (
              <Globe2 className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-lg text-slate-950">{item.websiteName}</h3>
            <p className="truncate text-sm text-slate-500">{item.username || "No username"}</p>
          </div>
        </div>
        <button onClick={() => onEdit({ ...item, password: "" })} className="text-slate-400 transition hover:text-primary" aria-label="Edit password">
          <Edit3 className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-primary">
          {item.category || "Other"}
        </span>
        {item.favorite ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-600">
            <Star className="h-3.5 w-3.5 fill-current" />
            Favourite
          </span>
        ) : null}
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${statusClass}`}>
          {status === "unknown" ? "Hidden" : status}
        </span>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 font-mono text-sm font-bold tracking-widest text-slate-700">
        {revealedPassword || maskPassword()}
      </div>
      <p className="mt-3 text-xs font-semibold text-slate-400">
        Last reveal: {formatActivityDate(item.lastRevealedAt)}
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <button onClick={() => onCopyUsername(item)} className="vault-action-button" title="Copy Username" aria-label="Copy Username">
          <Copy className="h-4 w-4" />
          <span className="sr-only">Copy Username</span>
        </button>
        <button onClick={() => onCopyPassword(item)} className="vault-action-button" title="Copy Password" aria-label="Copy Password">
          <KeyRound className="h-4 w-4" />
          <span className="sr-only">Copy Password</span>
        </button>
        <button onClick={() => onReveal(item)} className="vault-action-button" title="Reveal Password" aria-label="Reveal Password">
          {revealedPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          <span className="sr-only">Reveal Password</span>
        </button>
        <button onClick={() => onEdit({ ...item, password: "" })} className="vault-action-button" title="Edit" aria-label="Edit">
          <Edit3 className="h-4 w-4" />
          <span className="sr-only">Edit</span>
        </button>
        <button onClick={() => onDelete(item)} className="vault-action-button text-red-500 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete">
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Delete</span>
        </button>
      </div>
    </article>
  );
}

function VaultLockScreen({ hasPin, onUnlock }) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const isSetup = !hasPin;

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (pin.length < 4) {
      setError("Use at least 4 digits.");
      return;
    }
    if (isSetup && pin !== confirmPin) {
      setError("PIN confirmation does not match.");
      return;
    }
    const hash = await hashPin(pin);
    if (isSetup) {
      window.localStorage.setItem(VAULT_PIN_KEY, hash);
      onUnlock();
      return;
    }
    if (hash !== window.localStorage.getItem(VAULT_PIN_KEY)) {
      setError("Wrong PIN.");
      return;
    }
    onUnlock();
  };

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-[#f6f3ee]/95 px-4 py-8 backdrop-blur">
      <form onSubmit={submit} className="w-full max-w-md rounded-[1.7rem] bg-white p-6 shadow-2xl ring-1 ring-slate-200 md:p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h2 className="mt-6 font-heading text-4xl text-slate-950">
          {isSetup ? "Set Vault PIN" : "Vault locked"}
        </h2>
        <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">
          {isSetup
            ? "Create a local PIN for reveal, copy, edit, and delete actions on this device."
            : `Enter your local PIN. Vault auto-locks after ${VAULT_LOCK_MINUTES} minutes.`}
        </p>
        <input
          value={pin}
          onChange={(event) => setPin(event.target.value.replace(/\D+/g, "").slice(0, 12))}
          inputMode="numeric"
          type="password"
          placeholder="PIN"
          className="mt-6 h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-center text-2xl font-black tracking-[0.28em] text-slate-950 outline-none transition focus:border-primary"
        />
        {isSetup ? (
          <input
            value={confirmPin}
            onChange={(event) => setConfirmPin(event.target.value.replace(/\D+/g, "").slice(0, 12))}
            inputMode="numeric"
            type="password"
            placeholder="Confirm PIN"
            className="mt-3 h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-center text-2xl font-black tracking-[0.28em] text-slate-950 outline-none transition focus:border-primary"
          />
        ) : null}
        {error ? <p className="mt-3 text-sm font-black text-red-600">{error}</p> : null}
        <button className="mt-6 inline-flex h-[52px] w-full items-center justify-center rounded-2xl bg-slate-950 px-5 text-sm font-black text-white transition hover:bg-primary">
          {isSetup ? "Create PIN and unlock" : "Unlock Vault"}
        </button>
        {hasPin ? (
          <button
            type="button"
            onClick={() => {
              window.localStorage.removeItem(VAULT_PIN_KEY);
              window.localStorage.removeItem(VAULT_UNLOCKED_KEY);
              window.location.reload();
            }}
            className="mt-3 w-full rounded-xl px-4 py-3 text-xs font-black text-slate-500 transition hover:bg-slate-50 hover:text-red-600"
          >
            Reset local PIN
          </button>
        ) : null}
      </form>
    </div>
  );
}

function VaultApp() {
  const { isLoaded, isSignedIn } = useUser();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dialog, setDialog] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [revealed, setRevealed] = useState({});
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [pinReady, setPinReady] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [vaultStatus, setVaultStatus] = useState(null);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1700);
  };

  const unlockVault = () => {
    const until = Date.now() + VAULT_LOCK_MINUTES * 60 * 1000;
    window.localStorage.setItem(VAULT_UNLOCKED_KEY, String(until));
    setUnlocked(true);
    notify("Vault unlocked");
  };

  const lockVault = () => {
    window.localStorage.removeItem(VAULT_UNLOCKED_KEY);
    setUnlocked(false);
    setRevealed({});
    notify("Vault locked");
  };

  const loadItems = async () => {
    if (vaultStatus && (!vaultStatus.sanityConfigured || !vaultStatus.sanityWriteConfigured || !vaultStatus.vaultSecretConfigured)) {
      return;
    }
    setLoading(true);
    const response = await fetch("/api/vault/passwords", { cache: "no-store" });
    const data = await response.json();
    setLoading(false);
    if (data.ok) setItems(data.items || []);
  };

  useEffect(() => {
    let cancelled = false;
    const loadStatus = async () => {
      const response = await fetch("/api/vault/status", { cache: "no-store" });
      const data = await response.json().catch(() => null);
      if (!cancelled) setVaultStatus(data);
    };
    loadStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isSignedIn && vaultStatus?.sanityConfigured && vaultStatus?.sanityWriteConfigured && vaultStatus?.vaultSecretConfigured) {
      loadItems();
    }
  }, [isSignedIn, vaultStatus]);

  useEffect(() => {
    if (!isSignedIn) return;
    const storedPin = window.localStorage.getItem(VAULT_PIN_KEY);
    const unlockedUntil = Number(window.localStorage.getItem(VAULT_UNLOCKED_KEY) || 0);
    setHasPin(Boolean(storedPin));
    setUnlocked(Boolean(storedPin) && unlockedUntil > Date.now());
    setPinReady(true);
  }, [isSignedIn]);

  useEffect(() => {
    if (!unlocked) return undefined;
    const bumpUnlock = () => {
      window.localStorage.setItem(VAULT_UNLOCKED_KEY, String(Date.now() + VAULT_LOCK_MINUTES * 60 * 1000));
    };
    const checkLock = () => {
      if (Number(window.localStorage.getItem(VAULT_UNLOCKED_KEY) || 0) <= Date.now()) {
        lockVault();
      }
    };
    const events = ["click", "keydown", "mousemove", "touchstart"];
    events.forEach((eventName) => window.addEventListener(eventName, bumpUnlock, { passive: true }));
    const interval = window.setInterval(checkLock, 15000);
    return () => {
      events.forEach((eventName) => window.removeEventListener(eventName, bumpUnlock));
      window.clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked]);

  useEffect(() => {
    if (!Object.keys(revealed).length) return undefined;
    const timeout = window.setTimeout(() => setRevealed({}), 45000);
    return () => window.clearTimeout(timeout);
  }, [revealed]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery = !needle || `${item.websiteName} ${item.websiteUrl} ${item.username} ${item.category} ${item.notes}`.toLowerCase().includes(needle);
      const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
      const status = getSecurityStatus(item, revealed[item._id]);
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Favourites" && item.favorite) ||
        (statusFilter === "Weak" && status === "weak") ||
        (statusFilter === "Recently accessed" && item.lastRevealedAt);
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [categoryFilter, items, query, revealed, statusFilter]);

  const vaultHealth = useMemo(() => {
    const seen = new Set();
    let duplicates = 0;
    let weakRevealed = 0;
    items.forEach((item) => {
      const identity = `${normalizeIdentity(item.websiteUrl || item.websiteName)}:${normalizeIdentity(item.username)}`;
      if (seen.has(identity)) duplicates += 1;
      seen.add(identity);
      if (getSecurityStatus(item, revealed[item._id]) === "weak") weakRevealed += 1;
    });

    const recentlyAccessed = items.filter((item) => item.lastRevealedAt || item.lastCopiedAt).length;
    const score = Math.max(0, 100 - duplicates * 12 - weakRevealed * 18);
    return { duplicates, weakRevealed, recentlyAccessed, score };
  }, [items, revealed]);

  const upsertItem = (item, isEdit) => {
    setItems((current) => {
      if (isEdit) return current.map((entry) => (entry._id === item._id ? item : entry));
      return [item, ...current];
    });
    notify(isEdit ? "Password updated" : "Password saved");
  };

  const reveal = async (item) => {
    if (!unlocked) return notify("Unlock Vault first");
    if (revealed[item._id]) {
      setRevealed((current) => ({ ...current, [item._id]: "" }));
      return;
    }
    const response = await fetch(`/api/vault/passwords/${item._id}/reveal`, { method: "POST" });
    const data = await response.json();
    if (data.ok) {
      setRevealed((current) => ({ ...current, [item._id]: data.password }));
      setItems((current) =>
        current.map((entry) =>
          entry._id === item._id
            ? { ...entry, lastRevealedAt: data.lastRevealedAt || new Date().toISOString(), lastCopiedAt: data.lastCopiedAt || entry.lastCopiedAt }
            : entry,
        ),
      );
    } else {
      notify(data.message || "Could not reveal password");
    }
  };

  const copyUsername = async (item) => {
    if (!unlocked) return notify("Unlock Vault first");
    if (!item.username) return notify("No username saved");
    await copyText(item.username, "Copied!");
    notify("Username copied");
  };

  const copyPassword = async (item) => {
    if (!unlocked) return notify("Unlock Vault first");
    let password = revealed[item._id];
    if (!password) {
      const response = await fetch(`/api/vault/passwords/${item._id}/reveal`, { method: "POST" });
      const data = await response.json();
      if (!data.ok) return notify(data.message || "Could not copy password");
      password = data.password;
      setRevealed((current) => ({ ...current, [item._id]: password }));
      setItems((current) =>
        current.map((entry) =>
          entry._id === item._id
            ? { ...entry, lastRevealedAt: data.lastRevealedAt || new Date().toISOString(), lastCopiedAt: data.lastCopiedAt || new Date().toISOString() }
            : entry,
        ),
      );
    }
    await copyText(password, "Copied!");
    notify("Password copied");
  };

  const confirmDelete = async () => {
    if (!unlocked) return notify("Unlock Vault first");
    if (!deleteItem) return;
    const response = await fetch(`/api/vault/passwords/${deleteItem._id}`, { method: "DELETE" });
    const data = await response.json();
    if (data.ok) {
      setItems((current) => current.filter((item) => item._id !== deleteItem._id));
      setDeleteItem(null);
      notify("Password deleted");
    }
  };

  if (!isLoaded) {
    return (
      <main className="relative bg-[#f6f3ee] min-h-screen px-4 py-20 text-slate-950">
        <div className="mx-auto max-w-5xl text-lg font-semibold text-slate-600">Loading ColorMind Vault...</div>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="relative bg-[#f6f3ee] min-h-screen overflow-hidden px-4 py-10 text-slate-950 md:px-8">
        <section className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <Link href="/tools/password-generator" className="inline-flex items-center gap-2 rounded-full bg-white/82 px-4 py-2 text-sm font-bold text-primary ring-1 ring-slate-200/80 transition hover:bg-white">
              <ArrowLeft className="h-4 w-4" />
              Back to generator
            </Link>
            <p className="tool-startup-eyebrow mt-12 w-fit">
              <ShieldCheck className="h-4 w-4" />
              ColorMind Vault
            </p>
            <h1 className="mt-6 max-w-3xl font-heading text-5xl leading-[0.9] text-slate-950 md:text-7xl">
              Store and manage passwords securely.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Sign in to save encrypted passwords to your account. Passwords are stored encrypted in Sanity and only your authenticated account can reveal them.
            </p>
            <SignInButton mode="modal">
              <button className="mt-8 inline-flex h-[56px] items-center justify-center gap-2 rounded-2xl bg-slate-950 px-7 text-sm font-black text-white shadow-[0_18px_45px_rgba(15,23,42,0.20)] transition hover:-translate-y-0.5 hover:bg-primary">
                <Fingerprint className="h-4 w-4" />
                Sign in to open Vault
              </button>
            </SignInButton>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-5 text-white shadow-[0_34px_100px_rgba(15,23,42,0.28)]">
            <div className="rounded-[1.45rem] border border-white/10 bg-white/[0.06] p-6">
              <div className="flex items-center justify-between gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-primary">
                  <KeyRound className="h-7 w-7" />
                </span>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-100">Private workspace</span>
              </div>
              <h2 className="mt-8 font-heading text-4xl leading-none">Your login library, locked behind your account.</h2>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {[
                  [ShieldCheck, "Encrypted password"],
                  [Fingerprint, "Owner-only reveal"],
                  [Copy, "Copy username"],
                  [KeyRound, "Copy password"],
                  [Star, "Favourite records"],
                  [Edit3, "Edit and delete"],
                ].map(([Icon, item]) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3">
                    <Icon className="h-4 w-4 text-emerald-200" />
                    <span className="text-sm font-bold text-white/88">{item}</span>
                  </div>
              ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (vaultStatus && (!vaultStatus.sanityConfigured || !vaultStatus.sanityWriteConfigured || !vaultStatus.vaultSecretConfigured)) {
    return (
      <VaultDisabled
        title="Vault storage needs one more key."
        description="Your Clerk login and vault secret are present, but saving passwords needs a Sanity write token. Add SANITY_API_WRITE_TOKEN in .env.local, then restart the dev server."
      />
    );
  }

  const statCards = [
    ["Saved", items.length, KeyRound],
    ["Favourites", items.filter((item) => item.favorite).length, Star],
    ["Recently accessed", vaultHealth.recentlyAccessed, Activity],
    ["Visible", Object.values(revealed).filter(Boolean).length, Eye],
  ];

  return (
    <main className="relative bg-[#f6f3ee] min-h-screen overflow-hidden px-4 py-8 text-slate-950 md:px-8">
      <Toast message={toast} />
      <ConfirmDialog item={deleteItem} onCancel={() => setDeleteItem(null)} onConfirm={confirmDelete} />
      {dialog ? (
        <PasswordDialog
          mode={dialog.mode}
          initialItem={dialog.item}
          existingItems={items}
          onClose={() => setDialog(null)}
          onSaved={upsertItem}
        />
      ) : null}
      {pinReady && !unlocked ? <VaultLockScreen hasPin={hasPin} onUnlock={unlockVault} /> : null}

      <section className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/tools/password-generator" className="inline-flex items-center gap-2 rounded-full bg-white/82 px-4 py-2 text-sm font-bold text-primary ring-1 ring-slate-200/80 transition hover:bg-white">
            <ArrowLeft className="h-4 w-4" />
            Back to generator
          </Link>
          <button
            type="button"
            onClick={lockVault}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-black text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-950 hover:text-white"
          >
            <LockKeyhole className="h-4 w-4" />
            Lock Vault
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[390px_minmax(0,1fr)]">
          <aside className="rounded-[2rem] bg-white/80 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80 backdrop-blur md:p-6">
            <p className="tool-startup-eyebrow w-fit">
              <LockKeyhole className="h-4 w-4" />
              ColorMind Vault
            </p>
            <h1 className="mt-6 max-w-sm font-heading text-5xl leading-[0.9] text-slate-950 md:text-6xl">
              Store and manage passwords securely.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">
              Save website logins with encrypted passwords, owner-only reveal, clean cards, favourites, notes, and fast copy actions.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              {statCards.map(([label, value, Icon]) => (
                <div key={label} className="rounded-2xl bg-[#fbfaf7] p-4 ring-1 ring-slate-200/80">
                  <div className="flex items-center justify-between gap-3">
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/50" />
                  </div>
                  <p className="mt-5 font-heading text-4xl leading-none text-slate-950">{value}</p>
                  <p className="mt-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-[1.35rem] bg-slate-950 p-4 text-white shadow-[0_18px_50px_rgba(15,23,42,0.18)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-black text-white">Vault health</p>
                  <p className="mt-1 text-xs font-semibold text-white/62">
                    Duplicates and revealed weak passwords lower this score.
                  </p>
                </div>
                <span className="font-heading text-5xl leading-none text-lime-200">{vaultHealth.score}</span>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/12">
                <span className="block h-full rounded-full bg-lime-200" style={{ width: `${vaultHealth.score}%` }} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold text-white/78">
                <span className="rounded-xl bg-white/8 px-3 py-2">{vaultHealth.duplicates} duplicate</span>
                <span className="rounded-xl bg-white/8 px-3 py-2">{vaultHealth.weakRevealed} weak revealed</span>
              </div>
            </div>
          </aside>

          <div className="rounded-[2rem] bg-white/72 p-4 shadow-[0_24px_90px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80 backdrop-blur md:p-5">
            <div className="flex flex-col gap-3 xl:flex-row">
              <div className="flex h-14 flex-1 items-center gap-3 rounded-2xl bg-white px-4 shadow-sm ring-1 ring-slate-200 transition focus-within:ring-primary/30">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search website, username, or category"
                  className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                onClick={() => (unlocked ? setDialog({ mode: "add", item: emptyForm }) : notify("Unlock Vault first"))}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-black text-white shadow-[0_18px_45px_rgba(15,23,42,0.20)] transition hover:-translate-y-0.5 hover:bg-primary"
              >
                <Plus className="h-4 w-4" />
                Add Password
              </button>
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm outline-none focus:border-primary"
              >
                <option>All</option>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm outline-none focus:border-primary"
              >
                {["All", "Favourites", "Weak", "Recently accessed"].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="mt-5 rounded-[1.5rem] bg-white p-10 text-center font-semibold text-slate-500 ring-1 ring-slate-200/80">Loading vault...</div>
            ) : filtered.length ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {filtered.map((item) => (
                  <VaultCard
                    key={item._id}
                    item={item}
                    revealedPassword={revealed[item._id]}
                    onCopyUsername={copyUsername}
                    onCopyPassword={copyPassword}
                    onReveal={reveal}
                    onEdit={(editable) => (unlocked ? setDialog({ mode: "edit", item: editable }) : notify("Unlock Vault first"))}
                    onDelete={(item) => (unlocked ? setDeleteItem(item) : notify("Unlock Vault first"))}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-5 overflow-hidden rounded-[1.7rem] bg-[#fbfaf7] p-5 ring-1 ring-slate-200/80 md:p-8">
                <div className="mx-auto max-w-xl text-center">
                  <span className="mx-auto grid h-20 w-20 place-items-center rounded-[1.5rem] bg-white text-primary shadow-sm ring-1 ring-slate-200">
                    <KeyRound className="h-10 w-10" />
                  </span>
                  <p className="mt-8 text-[10px] font-black uppercase tracking-[0.22em] text-primary">Vault is ready</p>
                <h2 className="mt-3 font-heading text-5xl leading-none text-slate-950">No passwords saved yet</h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-500">
                  Add your first website login or generate a password inside the dialog.
                </p>
                  <button
                    type="button"
                    onClick={() => (unlocked ? setDialog({ mode: "add", item: emptyForm }) : notify("Unlock Vault first"))}
                    className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-black text-white shadow-[0_16px_34px_rgba(109,121,88,0.24)] transition hover:-translate-y-0.5 hover:bg-slate-950"
                  >
                    <Plus className="h-4 w-4" />
                    Add first password
                  </button>
                </div>
                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {[
                    [ShieldCheck, "Encrypted records"],
                    [Fingerprint, "Local PIN gate"],
                    [Sparkles, "Fast copy actions"],
                  ].map(([Icon, label]) => (
                    <div key={label} className="flex items-center justify-center gap-2 rounded-2xl bg-white px-3 py-3 text-xs font-black text-slate-600 ring-1 ring-slate-200/70">
                      <Icon className="h-4 w-4 text-primary" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <style jsx global>{`
        .vault-action-button {
          display: inline-flex;
          height: 44px;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          border: 1px solid rgb(226 232 240);
          background: white;
          color: rgb(71 85 105);
          transition: color 180ms ease, background 180ms ease, border-color 180ms ease, transform 180ms ease;
        }
        .vault-action-button:hover {
          color: var(--brand-primary);
          background: rgba(108, 121, 88, 0.08);
          border-color: rgba(108, 121, 88, 0.28);
          transform: translateY(-1px);
        }
      `}</style>
    </main>
  );
}

export default function SavedPasswordsClient() {
  if (!clerkEnabled) return <VaultDisabled />;
  return <VaultApp />;
}
