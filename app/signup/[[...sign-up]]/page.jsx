import Image from "next/image";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { ArrowRight, Code2, Heart, LockKeyhole, Palette } from "lucide-react";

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
    canonical: "/signup",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SignupPage() {
  return (
    <main className="tool-startup-bg min-h-screen px-5 pb-20 pt-28 text-slate-950 md:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl items-center gap-14 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="max-w-3xl">
          <Link href="/home-v2" className="inline-flex" aria-label="ColorMind home">
            <Image src="/logo.png" alt="ColorMind" width={184} height={50} className="h-10 w-auto" priority />
          </Link>

          <p className="mt-14 inline-flex items-center gap-2 text-sm font-medium text-primary">
            <Heart className="h-4 w-4" />
            Optional saving account
          </p>
          <h1 className="mt-6 max-w-4xl font-heading text-[clamp(3rem,5vw,5rem)] leading-[0.9] tracking-tight text-slate-950">
            Create an account only for saved work.
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
            No login is needed to use the tools. Signup gives you ColorMind Vault, a local PIN lock, saved code, and 5 free saved colour palettes.
          </p>

          <div className="mt-12 grid gap-7 border-y border-slate-200/80 py-8 sm:grid-cols-3">
            {[
              [LockKeyhole, "PIN-locked Vault"],
              [Code2, "Saved code"],
              [Palette, "5 free palettes"],
            ].map(([Icon, title]) => (
              <div key={title} className="text-base font-medium text-slate-950">
                <Icon className="h-5 w-5 text-primary" />
                <p className="mt-4">
                {title}
                </p>
              </div>
            ))}
          </div>

          <Link href="/login" className="mt-9 inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:text-slate-950">
            Already have an account? Login <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="auth-panel border-t border-slate-200 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <div className="mb-8">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">Private saves</p>
            <h2 className="mt-3 font-heading text-3xl leading-tight text-slate-950">Create account</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">Use it only for the work you decide to save.</p>
          </div>
          {clerkEnabled ? (
            <SignUp
              routing="path"
              path="/signup"
              signInUrl="/login"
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
                Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to enable signup locally.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
