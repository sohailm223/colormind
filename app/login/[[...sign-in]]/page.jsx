import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { ArrowLeft, ArrowRight, Code2, KeyRound, LockKeyhole, Palette, ShieldCheck } from "lucide-react";
import { CLERK_APPEARANCE } from "@/lib/clerkAppearance";
import { SITE_URL } from "@/lib/site";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata = {
  title: "Login - Save Passwords, Code and Colours",
  description:
    "Login to ColorMind.space only when you want to save passwords, saved code snippets, or up to 5 free colour palettes.",
  keywords: [
    "ColorMind login",
    "ColorMind Vault login",
    "saved password vault",
    "save code snippets",
    "save color palettes",
  ],
  alternates: {
    canonical: `${SITE_URL}/login`,
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Login to ColorMind",
    description: "Save passwords, code snippets, and up to 5 free colour palettes.",
    url: "/login",
    images: [{ url: "/og-main.png", width: 1200, height: 630, alt: "ColorMind login" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Login to ColorMind",
    description: "Save passwords, code snippets, and up to 5 free colour palettes.",
    images: ["/og-main.png"],
  },
};

/* Signing in only exists to keep things you choose to keep. Each entry is
   something the account actually unlocks — nothing is gated behind it. */
const UNLOCKS = [
  [ShieldCheck, "The Vault", "Generated passwords stay available, with a local PIN on top of the account."],
  [Code2, "Saved code", "Keep snippets and diffs you want to find again next week."],
  [Palette, "Five palettes", "Save up to five colour palettes, free."],
];

export default function LoginPage() {
  return (
    <main
      className="bg-[#fbfaf7] pt-28 text-slate-950 md:pt-32"
      style={{
        "--nk-ink": "#151310",
        "--nk-primary": "#6c7960",
        "--nk-primary-ink": "color-mix(in_srgb,var(--nk-primary)_80%,var(--nk-ink))",
      }}
    >
      {/* ---------------------------------------------------- readout strip */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 md:px-6">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-[var(--nk-primary-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All tools
        </Link>
        <p className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[var(--nk-primary-ink)]">
          <LockKeyhole className="h-3.5 w-3.5" />
          Saving only
        </p>
      </div>

      {/* --------------------------------------------------------- two zones */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-16">
          <div className="min-w-0">
            <h1 className="max-w-[22ch] font-heading text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.0] tracking-[-0.03em]">
              Use every tool without an account.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Nothing here is gated. Sign in only when you want your passwords, snippets and
              palettes kept for later.
            </p>

            <ol className="mt-10 space-y-8">
              {UNLOCKS.map(([Icon, title, text], index) => (
                <li key={title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
                  <span className="font-heading text-2xl leading-none text-[var(--nk-primary-ink)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[var(--nk-primary-ink)]" aria-hidden="true" />
                      <span className="font-heading text-xl leading-tight">{title}</span>
                    </span>
                    <span className="mt-2 block text-sm leading-7 text-slate-600">{text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <p className="mt-10 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
              No ads · no tracking · delete your saves whenever
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link
                href="/signup"
                className="group inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[var(--nk-primary-ink)]"
              >
                Create account
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/reset-password"
                className="font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-500 transition hover:text-[var(--nk-primary-ink)]"
              >
                Reset password
              </Link>
            </div>
          </div>

          {/* the page's dark compartment: the account form */}
          <div className="relative overflow-hidden rounded-[2rem] bg-[color-mix(in_srgb,var(--nk-ink)_84%,var(--nk-primary))] p-6 text-[#f6f3ee] md:p-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
            />
            <div className="relative">
              <p className="font-highlight text-[10.5px] uppercase tracking-[0.24em] text-[#b6c5a4]">
                Account
              </p>
              <h2 className="mt-4 font-heading text-3xl font-normal leading-tight text-[#f6f3ee]">
                Welcome back.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[#f6f3ee]/70">
                Sign in to keep the things you chose to save.
              </p>

              <div className="mt-8">
                {clerkEnabled ? (
                  <SignIn
                    routing="path"
                    path="/login"
                    signUpUrl="/signup"
                    fallbackRedirectUrl="/tools/password-generator/saved"
                    forceRedirectUrl="/tools/password-generator/saved"
                    appearance={CLERK_APPEARANCE}
                  />
                ) : (
                  <div className="rounded-[1.25rem] bg-white/[0.06] p-5">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#b6c5a4]">
                      <KeyRound className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-heading text-xl leading-tight text-[#f6f3ee]">
                      Auth keys not configured
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[#f6f3ee]/70">
                      Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY to enable sign-in
                      on this deployment. Every tool stays usable without them.
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-6 flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#f6f3ee]/45">
                <Palette className="h-3.5 w-3.5 text-[#b6c5a4]" aria-hidden="true" />
                Five palettes free · no card
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
