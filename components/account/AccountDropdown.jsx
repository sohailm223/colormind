"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignOutButton, useUser } from "@clerk/nextjs";
import {
  ChevronDown,
  KeyRound,
  LogIn,
  LogOut,
  Palette,
  Settings,
  Share2,
} from "lucide-react";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const accountLinks = [
  { label: "My Vault", href: "/tools/password-generator/saved", Icon: KeyRound },
  { label: "My Colors", href: "/tools/colorlens/saved-palettes", Icon: Palette },
  { label: "My Sharing Files", href: "/tools/filedrops?history=1", Icon: Share2 },
  { label: "Edit Profile", href: "/profile", Icon: Settings },
];

function InitialAvatar({ name = "Account" }) {
  const initial = name.trim().charAt(0).toUpperCase() || "U";
  return (
    <span className="grid h-full w-full place-items-center bg-primary text-sm font-semibold text-white">
      {initial}
    </span>
  );
}

const loginControlClass = (compact, size) =>
  compact
    ? `grid ${size === "sm" ? "h-10 w-10" : "h-11 w-11"} place-items-center rounded-full bg-slate-950 text-white transition hover:bg-slate-800`
    : "inline-flex h-11 items-center gap-2 rounded-full bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800";

/*
 * The login control is ours, not Clerk's.
 *
 * Clerk's <SignedOut> renders nothing until its client script has loaded and
 * answered, so a header that leans on it has no account control at all in the
 * served HTML — nothing to see on a slow network, nothing to click before the
 * third-party script arrives, and nothing at all when it is blocked. This is a
 * plain link to /login, which is a real route in this app, so the control is in
 * every server-rendered page and always does something.
 */
function LoginControl({ compact, size, onNavigate }) {
  return (
    <Link
      href="/login"
      onClick={onNavigate}
      aria-label="Login"
      title="Login"
      className={loginControlClass(compact, size)}
    >
      <LogIn className="h-4 w-4" />
      {!compact && "Login"}
    </Link>
  );
}

function AccountButton({ compact, size, open, user, onClick }) {
  const name = user?.fullName || user?.primaryEmailAddress?.emailAddress || "Account";
  const imageUrl = user?.imageUrl;
  const small = compact && size === "sm";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label="Account menu"
      className={`group inline-flex items-center rounded-full bg-white text-slate-900 ring-1 ring-slate-200 transition hover:ring-primary/40 ${
        compact
          ? small
            ? "h-10 w-10 justify-center"
            : "h-11 w-11 justify-center p-1"
          : "h-11 gap-2 px-2.5 pr-3 shadow-sm"
      }`}
    >
      <span className={`block overflow-hidden rounded-full bg-primary/10 ${small ? "h-8 w-8" : "h-9 w-9"}`}>
        {imageUrl ? (
          <Image src={imageUrl} alt="" width={36} height={36} className="h-full w-full object-cover" />
        ) : (
          <InitialAvatar name={name} />
        )}
      </span>
      {!compact && (
        <>
          <span className="max-w-[120px] truncate text-sm font-semibold">{name}</span>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
        </>
      )}
    </button>
  );
}

/* Where the menu hangs depends on what the control is pinned to: the tools rail
   opens it to the right, the phone bars drop it under the bar they sit in, and
   the wide header keeps it tucked under the button. */
function panelPlacement(compact, align) {
  if (compact && align === "left") {
    return "absolute left-0 top-[calc(100%+10px)] w-[260px]";
  }
  if (compact) {
    return "fixed right-3 top-[calc(4.25rem+env(safe-area-inset-top))] w-[min(280px,calc(100vw-1.5rem))] lg:absolute lg:right-0 lg:top-[calc(100%+10px)] lg:w-[260px]";
  }
  return "absolute right-0 top-[calc(100%+10px)] w-[260px]";
}

function AccountDropdownWithClerk({ compact = false, size = "md", align = "right", onNavigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { isLoaded, isSignedIn, user } = useUser();

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  /* Signed out — or Clerk has not answered yet, which is every server render and
     the whole of a slow first paint. Both show the login control. */
  if (!isLoaded || !isSignedIn) {
    return <LoginControl compact={compact} size={size} onNavigate={onNavigate} />;
  }

  return (
    <div ref={ref} className="relative">
      <AccountButton
        compact={compact}
        size={size}
        open={open}
        user={user}
        onClick={() => setOpen((value) => !value)}
      />
      {open && (
        <div
          role="menu"
          className={`z-[999] overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-950/15 ${panelPlacement(compact, align)}`}
        >
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="block h-10 w-10 overflow-hidden rounded-full bg-primary/10">
              {user?.imageUrl ? (
                <Image src={user.imageUrl} alt="" width={40} height={40} className="h-full w-full object-cover" />
              ) : (
                <InitialAvatar name={user?.fullName || "Account"} />
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-950">{user?.fullName || "PixHolm Account"}</span>
              <span className="block truncate text-xs font-semibold text-slate-500">{user?.primaryEmailAddress?.emailAddress || "Signed in"}</span>
            </span>
          </div>

          <div className="mt-2 space-y-1">
            {accountLinks.map(({ label, href, Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-primary/10 hover:text-primary"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </div>

          <div className="mt-2 border-t border-slate-100 pt-2">
            <SignOutButton>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </SignOutButton>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AccountDropdown({ compact = false, size = "md", align = "right", onNavigate }) {
  if (!clerkEnabled) {
    return <LoginControl compact={compact} size={size} onNavigate={onNavigate} />;
  }

  return <AccountDropdownWithClerk compact={compact} size={size} align={align} onNavigate={onNavigate} />;
}
