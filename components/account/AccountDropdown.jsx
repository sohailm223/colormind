"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignInButton, SignOutButton, SignedIn, SignedOut, useUser } from "@clerk/nextjs";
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
    <span className="grid h-full w-full place-items-center bg-primary text-sm font-black text-white">
      {initial}
    </span>
  );
}

function AccountButton({ compact, open, user, onClick }) {
  const name = user?.fullName || user?.primaryEmailAddress?.emailAddress || "Account";
  const imageUrl = user?.imageUrl;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="menu"
      aria-expanded={open}
      className={`group inline-flex items-center rounded-full bg-white text-slate-900 ring-1 ring-slate-200 transition hover:ring-primary/40 ${
        compact ? "h-11 w-11 justify-center p-1" : "h-11 gap-2 px-2.5 pr-3 shadow-sm"
      }`}
    >
      <span className="block h-9 w-9 overflow-hidden rounded-full bg-primary/10">
        {imageUrl ? (
          <Image src={imageUrl} alt="" width={36} height={36} className="h-full w-full object-cover" />
        ) : (
          <InitialAvatar name={name} />
        )}
      </span>
      {!compact && (
        <>
          <span className="max-w-[120px] truncate text-sm font-bold">{name}</span>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
        </>
      )}
    </button>
  );
}

function AccountDropdownWithClerk({ compact = false, align = "right", onNavigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { user } = useUser();

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <>
      <SignedOut>
        <SignInButton mode="modal">
          <button
            type="button"
            className={compact ? "grid h-11 w-11 place-items-center rounded-full bg-white text-slate-700 ring-1 ring-slate-200" : "inline-flex h-11 items-center gap-2 rounded-full bg-slate-950 px-4 text-sm font-bold text-white"}
            aria-label="Login"
          >
            <LogIn className="h-4 w-4" />
            {!compact && "Login"}
          </button>
        </SignInButton>
      </SignedOut>

      <SignedIn>
        <div ref={ref} className="relative">
          <AccountButton compact={compact} open={open} user={user} onClick={() => setOpen((value) => !value)} />
          {open && (
            <div
              role="menu"
              className={`absolute top-[calc(100%+10px)] z-[999] w-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-950/15 ${
                align === "left" ? "left-0" : "right-0"
              }`}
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
                  <span className="block truncate text-sm font-black text-slate-950">{user?.fullName || "ColorMind Account"}</span>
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
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-primary/10 hover:text-primary"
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
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </SignOutButton>
              </div>
            </div>
          )}
        </div>
      </SignedIn>
    </>
  );
}

export default function AccountDropdown({ compact = false, align = "right", onNavigate }) {
  if (!clerkEnabled) {
    return (
      <Link
        href="/login"
        onClick={onNavigate}
        className={compact ? "grid h-11 w-11 place-items-center rounded-full bg-white text-slate-700 ring-1 ring-slate-200" : "inline-flex h-11 items-center gap-2 rounded-full bg-slate-950 px-4 text-sm font-bold text-white"}
        aria-label="Login"
      >
        <LogIn className="h-4 w-4" />
        {!compact && "Login"}
      </Link>
    );
  }

  return <AccountDropdownWithClerk compact={compact} align={align} onNavigate={onNavigate} />;
}
