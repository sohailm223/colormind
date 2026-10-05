import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { ArrowLeft, ArrowRight, Code2, KeyRound, LockKeyhole, Palette } from "lucide-react";
import { CLERK_APPEARANCE } from "@/lib/clerkAppearance";
import { SITE_URL } from "@/lib/site";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata = {
  title: "Create Account - Save Passwords, Code and Colours",
  description:
    "Create a ColorMind account only for saving encrypted passwords, code snippets, and up to 5 free colour palettes.",
  keywords: [
    "ColorMind signup",
    "create ColorMind account",
    "ColorMind Vault account",
    "save encrypted passwords",
    "save code snippets",
    "save colour palettes",
  ],
  alternates: {
    canonical: `${SITE_URL}/signup`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

const BENEFITS = [
  [LockKeyhole, "PIN-locked Vault", "Generated passwords stay with you, behind a local PIN."],
  [Code2, "Saved code", "Keep snippets and diffs for the next project."],
  [Palette, "Five palettes", "Save up to five colour palettes, free."],
];

export default function SignupPage() {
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
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[var(--nk-primary-ink)]">
          Optional saving account
        </p>
      </div>

      {/* --------------------------------------------------------- two zones */}
      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-16">
          <div className="min-w-0">
            <h1 className="max-w-[22ch] font-heading text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.0] tracking-[-0.03em]">
              An account only for saved work.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Every tool runs without one. Create an account when you want the Vault, saved code
              and palettes waiting next time.
            </p>

            <ol className="mt-10 space-y-8">
              {BENEFITS.map(([Icon, title, text], index) => (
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
              Five palettes free · no card · delete your saves whenever
            </p>

            <Link
              href="/login"
              className="group mt-8 inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-[var(--nk-primary-ink)]"
            >
              Already have an account? Log in
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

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
                Create your account.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[#f6f3ee]/70">
                Use it only for the work you decide to keep.
              </p>

              <div className="mt-8">
                {clerkEnabled ? (
                  <SignUp
                    routing="path"
                    path="/signup"
                    signInUrl="/login"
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
                      Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY to enable signup
                      on this deployment. Every tool stays usable without them.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
