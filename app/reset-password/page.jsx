import { SITE_URL } from "@/lib/site";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";

export const metadata = {
  title: "Reset Password - ColorMind",
  description:
    "Reset your ColorMind account password for saved passwords, saved code, and saved colour palettes.",
  keywords: ["ColorMind reset password", "forgot ColorMind password", "ColorMind account recovery"],
  alternates: {
    canonical: `${SITE_URL}/reset-password`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

const STEPS = [
  "Open the recovery form.",
  "Choose Forgot password? under the email field.",
  "Clerk emails you a reset code.",
];

export default function ResetPasswordPage() {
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
          href="/login"
          className="inline-flex items-center gap-2 font-highlight text-[10.5px] uppercase tracking-[0.2em] text-slate-500 transition hover:text-[var(--nk-primary-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Login
        </Link>
        <p className="font-highlight text-[10.5px] uppercase tracking-[0.2em] text-[var(--nk-primary-ink)]">
          Account recovery
        </p>
      </div>

      <section className="px-4 pb-20 md:px-6">
        <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-16">
          <div className="min-w-0">
            <h1 className="max-w-[20ch] font-heading text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.0] tracking-[-0.03em]">
              Get back into your saved work.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Recovery runs through Clerk. Three steps, one email, and your saved passwords, code
              and palettes are back.
            </p>

            <ol className="mt-10 space-y-8">
              {STEPS.map((step, index) => (
                <li key={step} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
                  <span className="font-heading text-2xl leading-none text-[var(--nk-primary-ink)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-7 text-slate-600 md:text-base">{step}</span>
                </li>
              ))}
            </ol>

            <p className="mt-10 font-highlight text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
              No recovery email? Write to us and we will sort it
            </p>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-[color-mix(in_srgb,var(--nk-ink)_84%,var(--nk-primary))] p-6 text-[#f6f3ee] md:p-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[var(--nk-primary)] opacity-40 blur-3xl"
            />
            <div className="relative">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#b6c5a4]">
                <MailCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-heading text-3xl font-normal leading-tight text-[#f6f3ee]">
                Start recovery.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#f6f3ee]/70">
                The reset code goes to the email address on the account.
              </p>

              <div className="mt-7 grid gap-3">
                <Link
                  href="/login/forgot-password"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#f6f3ee] px-6 py-3.5 text-sm font-semibold text-[#151310] transition-colors hover:bg-[#b6c5a4]"
                >
                  Reset with email
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-full bg-white/10 px-6 py-3.5 text-sm font-medium text-[#f6f3ee] transition-colors hover:bg-white/20"
                >
                  Back to login
                </Link>
              </div>

              <p className="mt-6 font-highlight text-[10.5px] uppercase tracking-[0.16em] text-[#f6f3ee]/45">
                Nothing is charged to reset · tools stay open
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
