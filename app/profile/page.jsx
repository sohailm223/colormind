import { SITE_URL } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";
import { UserProfile } from "@clerk/nextjs";
import { ArrowLeft, Code2, KeyRound, Palette, Share2, ShieldCheck, Sparkles, UserRound } from "lucide-react";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata = {
  title: "Account Workspace - ColorMind",
  description: "Manage your ColorMind account profile, saved palettes, password vault, and workspace shortcuts.",
  alternates: {
    canonical: `${SITE_URL}/profile`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

const workspaceCards = [
  {
    label: "Vault",
    title: "Passwords",
    href: "/tools/password-generator/saved",
    description: "Encrypted website logins, reveal history, favorites, and autofill support.",
    Icon: KeyRound,
  },
  {
    label: "Colors",
    title: "Palettes",
    href: "/tools/colorlens/saved-palettes",
    description: "Extension-picked colors, saved website palettes, exports, and project reuse.",
    Icon: Palette,
  },
  {
    label: "Files",
    title: "FileDrops",
    href: "/tools/filedrops?history=1",
    description: "Temporary file handoffs, expiring links, owner tools, and receive codes.",
    Icon: Share2,
  },
  {
    label: "Tools",
    title: "Workspace",
    href: "/tools",
    description: "Image, color, security, and developer utilities in one focused place.",
    Icon: Code2,
  },
];

export default function ProfilePage() {
  return (
    <main className="tool-startup-bg min-h-screen px-5 pb-16 pt-28 text-slate-950 md:px-8">
      <section className="relative z-10 mx-auto max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" />
          Back home
        </Link>

        <div className="mt-10 grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
          <aside>
            <Link href="/" className="inline-flex" aria-label="ColorMind home">
              <Image src="/logo.png" alt="ColorMind" width={176} height={48} className="h-10 w-auto" priority />
            </Link>
            <p className="tool-startup-eyebrow mt-10 w-fit">
              <UserRound className="h-4 w-4" />
              Account
            </p>
            <h1 className="tool-startup-title mt-6 max-w-xl">Your ColorMind workspace.</h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-slate-600">
              Manage account security and jump back into the saved tools that make ColorMind feel personal.
            </p>

            <div className="mt-8 grid gap-3">
              {workspaceCards.slice(0, 3).map(({ title, href, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex h-[52px] items-center gap-3 rounded-2xl bg-white px-4 text-sm font-black text-slate-800 ring-1 ring-slate-200 transition hover:bg-primary/10 hover:text-primary"
                >
                  <Icon className="h-5 w-5" />
                  My {title}
                </Link>
              ))}
            </div>
          </aside>

          <section>
            <div className="grid gap-4 md:grid-cols-2">
              {workspaceCards.map(({ label, title, href, description, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group rounded-[1.4rem] bg-white/80 p-5 shadow-[0_18px_55px_rgba(15,23,42,0.06)] ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_24px_70px_rgba(15,23,42,0.1)]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-slate-500">{label}</span>
                  </div>
                  <h2 className="mt-5 font-heading text-3xl text-slate-950">{title}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                </Link>
              ))}
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.4rem] bg-slate-950 p-5 text-white">
                <ShieldCheck className="h-6 w-6 text-lime-200" />
                <h2 className="mt-4 font-heading text-3xl">Account protected</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">Clerk handles login, while Vault passwords stay encrypted before being stored.</p>
              </div>
              <div className="rounded-[1.4rem] bg-primary/10 p-5 text-slate-950 ring-1 ring-primary/20">
                <Sparkles className="h-6 w-6 text-primary" />
                <h2 className="mt-4 font-heading text-3xl">Extension ready</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">Use Picker and Vault from Chrome, then manage saved data here after signing in.</p>
              </div>
            </div>

            <div className="mt-5 rounded-[1.7rem] bg-white/80 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.08)] ring-1 ring-slate-200 md:p-6">
              {clerkEnabled ? (
                <UserProfile
                  routing="hash"
                  appearance={{
                    variables: {
                      colorPrimary: "#718063",
                      colorText: "#070b1d",
                      colorTextSecondary: "#5c6b83",
                      colorBackground: "transparent",
                      colorInputBackground: "#fbfaf7",
                      colorInputText: "#070b1d",
                      borderRadius: "16px",
                      fontFamily: "var(--font-body), Lato, Arial, sans-serif",
                    },
                    elements: {
                      rootBox: "w-full",
                      cardBox: "w-full shadow-none",
                      card: "w-full border-0 bg-transparent shadow-none",
                      navbar: "bg-transparent",
                      navbarButton: "rounded-xl text-sm font-bold",
                      formButtonPrimary: "rounded-full bg-slate-950 text-white hover:bg-primary",
                      formFieldInput: "rounded-xl border-slate-200 bg-white",
                    },
                  }}
                />
              ) : (
                <div className="p-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <UserRound className="h-6 w-6" />
                  </div>
                  <h2 className="mt-6 font-heading text-3xl text-slate-950">Auth keys needed</h2>
                  <p className="mt-4 text-sm leading-6 text-slate-600">Add Clerk keys to enable profile editing locally.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
