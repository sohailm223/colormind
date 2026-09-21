import Link from "next/link";
import { ArrowRight, KeyRound, MailCheck } from "lucide-react";

export const metadata = {
  title: "Reset Password - ColorMind",
  description: "Reset your ColorMind account password for saved passwords, saved code, and saved colour palettes.",
  keywords: ["ColorMind reset password", "forgot ColorMind password", "ColorMind account recovery"],
  alternates: {
    canonical: "/reset-password",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ResetPasswordPage() {
  return (
    <main className="tool-startup-bg min-h-screen px-4 pb-20 pt-28 text-slate-950 md:px-6">
      <section className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/75 px-5 py-2 text-xs font-black uppercase tracking-[0.22em] text-primary">
            <KeyRound className="h-4 w-4" />
            Account recovery
          </p>
          <h1 className="mt-8 max-w-3xl font-heading text-[clamp(3rem,5vw,5rem)] leading-[0.9] tracking-tight text-slate-950">
            Reset your ColorMind password.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Use Clerk&apos;s secure password recovery flow to get back to saved passwords, saved code, and your 5 free saved colour palettes.
          </p>
        </div>

        <div className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-8 shadow-[0_30px_90px_rgba(15,23,42,0.12)] backdrop-blur">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <MailCheck className="h-8 w-8" />
          </div>
          <h2 className="mt-6 font-heading text-3xl leading-tight text-slate-950">Open recovery</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Click below, then choose <strong>Forgot password?</strong> in the login form. Clerk will send the reset code to your email.
          </p>
          <div className="mt-8 grid gap-3">
            <Link
              href="/login/forgot-password"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-slate-950 px-6 text-sm font-black text-white transition hover:bg-primary"
            >
              Reset with email <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-14 items-center justify-center rounded-full border border-slate-200 bg-white px-6 text-sm font-black text-slate-700 transition hover:border-primary/30 hover:text-primary"
            >
              Back to login
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
