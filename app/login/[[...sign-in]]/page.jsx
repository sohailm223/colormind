import Link from "next/link";
import Image from "next/image";
import { SignIn } from "@clerk/nextjs";
import { ArrowRight, Code2, KeyRound, LockKeyhole, Palette, ShieldCheck } from "lucide-react";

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
    canonical: "/login",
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

export default function LoginPage() {
  return (
    <main className="tool-startup-bg min-h-screen px-5 pb-20 pt-28 text-slate-950 md:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl items-center gap-14 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="max-w-3xl">
          <Link href="/home-v2" className="inline-flex" aria-label="ColorMind home">
            <Image src="/logo.png" alt="ColorMind" width={184} height={50} className="h-10 w-auto" priority />
          </Link>

          <p className="mt-14 inline-flex items-center gap-2 text-sm font-medium text-primary">
            <LockKeyhole className="h-4 w-4" />
            Saving only
          </p>
          <h1 className="mt-6 max-w-4xl font-heading text-[clamp(3rem,5vw,5rem)] leading-[0.9] tracking-tight text-slate-950">
            Login only when you want to save.
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
            All tools stay open without login. Sign in only when you want Vault saves, secure reveal history, saved code, and saved colour palettes.
          </p>

          <div className="mt-12 grid gap-7 border-y border-slate-200/80 py-8 sm:grid-cols-3">
            {[
              [ShieldCheck, "Open Vault", "Unlock saved passwords with a local PIN and account protection."],
              [Code2, "Save Code", "Keep useful code snippets and diffs for later."],
              [Palette, "5 Free Palettes", "Save up to 5 colour palettes before upgrading later."],
            ].map(([Icon, title, text]) => (
              <div key={title}>
                <Icon className="h-5 w-5 text-primary" />
                <h2 className="mt-4 text-base font-medium text-slate-950">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-5 text-sm font-medium">
            <Link href="/signup" className="inline-flex items-center gap-2 text-primary transition hover:text-slate-950">
              Create account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/reset-password" className="text-slate-500 transition hover:text-primary">
              Reset password
            </Link>
          </div>
        </div>

        <div className="auth-panel border-t border-slate-200 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <div className="mb-8">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">Private saves</p>
            <h2 className="mt-3 font-heading text-3xl leading-tight text-slate-950">Welcome back</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">Use your account only for the things you choose to keep.</p>
          </div>
          {clerkEnabled ? (
            <SignIn
              routing="path"
              path="/login"
              signUpUrl="/signup"
              fallbackRedirectUrl="/tools/password-generator/saved"
              forceRedirectUrl="/tools/password-generator/saved"
              appearance={{
                variables: {
                  colorPrimary: "#718063",
                  colorText: "#070b1d",
                  colorTextSecondary: "#5c6b83",
                  colorBackground: "transparent",
                  colorInputBackground: "#fbfaf7",
                  colorInputText: "#070b1d",
                  borderRadius: "18px",
                  fontFamily: "var(--font-body), Lato, Arial, sans-serif",
                },
                elements: {
                  rootBox: "w-full",
                  cardBox: "w-full shadow-none",
                  card: "w-full border-0 bg-transparent p-0 shadow-none",
                  header: "text-left",
                  headerTitle: "hidden",
                  headerSubtitle: "mt-2 text-sm font-semibold text-slate-500",
                  socialButtonsBlockButton:
                    "h-12 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-800 transition hover:border-primary/30 hover:bg-primary/5",
                  dividerLine: "bg-primary/15",
                  dividerText: "text-xs font-medium uppercase tracking-[0.18em] text-slate-400",
                  formFieldLabel: "text-sm font-medium text-slate-700",
                  formFieldInput:
                    "h-12 rounded-full border border-slate-200 bg-white px-4 text-base font-medium text-slate-950 transition focus:border-primary focus:ring-2 focus:ring-primary/15",
                  formButtonPrimary:
                    "h-12 rounded-full bg-slate-950 text-sm font-medium text-white transition hover:bg-primary",
                  footer: "bg-transparent",
                  footerActionText: "text-sm font-semibold text-slate-500",
                  footerActionLink: "text-sm font-medium text-primary hover:text-slate-950",
                  identityPreviewEditButton: "text-primary",
                },
              }}
            />
          ) : (
            <div className="p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <LockKeyhole className="h-6 w-6" />
              </div>
              <h2 className="mt-6 font-heading text-3xl text-slate-950">Auth keys needed</h2>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to enable login locally.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
