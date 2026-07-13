import Link from "next/link";
import { ArrowRight, Bell, LockKeyhole, Sparkles } from "lucide-react";

export const metadata = {
  title: "Login Coming Soon",
  description: "ColorMind accounts are coming soon. Tools remain available without login.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginPage() {
  return (
    <main className="min-h-screen px-4 pb-20 pt-32 text-slate-950 md:px-6">
      <section className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_380px] lg:items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            Accounts are coming soon
          </p>
          <h1 className="mt-5 font-heading text-4xl leading-tight md:text-6xl">
            Login will unlock saved workflows soon.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
            For now, every live ColorMind tool works without an account. The upcoming login area will be used for saved presets, upload history, and team workflow features.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Browse Tools
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
            >
              Contact Us
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,0.1)]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            <LockKeyhole className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-slate-950">Planned account features</h2>
          <div className="mt-5 space-y-3 text-sm text-slate-600">
            {["Saved tool presets", "Recent files and exports", "Team workspace access", "Workflow notifications"].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Bell className="h-4 w-4 text-blue-600" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
