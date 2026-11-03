import { SignIn } from "@clerk/nextjs";
import AuthLayout from "@/components/auth/AuthLayout";
import { CLERK_LIGHT_APPEARANCE } from "@/lib/clerkAppearance";
import { SITE_URL } from "@/lib/site";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata = {
  title: "Login - Save Passwords, Code and Colours",
  description: "Login to PixHolm.com only when you want to save passwords, saved code snippets, or up to 5 free colour palettes.",
  alternates: { canonical: `${SITE_URL}/login` },
  robots: { index: false, follow: true },
};

const BENEFITS = [
  { title: "Private Vault", text: "Keep generated passwords behind your local PIN." },
  { title: "Saved code", text: "Return to useful snippets and comparisons." },
  { title: "Five palettes", text: "Keep your strongest colour combinations free." },
];

export default function LoginPage() {
  return (
    <AuthLayout
      eyebrow="Welcome back"
      title={<>Your saved work, right where you left it.</>}
      description="Every PixHolm tool works without an account. Sign in only to return to the passwords, code, and palettes you chose to keep."
      benefits={BENEFITS}
      formEyebrow="Member access"
      formTitle="Sign in to PixHolm"
      formDescription="Enter your details to open your saved workspace."
      authEnabled={clerkEnabled}
      alternateHref="/signup"
      alternateLabel="New to PixHolm?"
    >
      <SignIn routing="path" path="/login" signUpUrl="/signup" fallbackRedirectUrl="/tools/password-generator/saved" forceRedirectUrl="/tools/password-generator/saved" appearance={CLERK_LIGHT_APPEARANCE} />
    </AuthLayout>
  );
}
