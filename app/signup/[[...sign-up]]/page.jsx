import { SignUp } from "@clerk/nextjs";
import AuthLayout from "@/components/auth/AuthLayout";
import { CLERK_LIGHT_APPEARANCE } from "@/lib/clerkAppearance";
import { SITE_URL } from "@/lib/site";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export const metadata = {
  title: "Create Account - Save Passwords, Code and Colours",
  description: "Create a PixHolm account only for saving encrypted passwords, code snippets, and up to 5 free colour palettes.",
  alternates: { canonical: `${SITE_URL}/signup` },
  robots: { index: false, follow: true },
};

const BENEFITS = [
  { title: "PIN-locked Vault", text: "Keep generated passwords with an extra local lock." },
  { title: "Project memory", text: "Save code snippets and diffs for later." },
  { title: "No payment", text: "Save five palettes without adding a card." },
];

export default function SignupPage() {
  return (
    <AuthLayout
      eyebrow="A place for your keepers"
      title={<>Create less twice. Keep what works.</>}
      description="Make a free account for the work worth returning to. The tools stay open to everyone—your account is only for saving."
      benefits={BENEFITS}
      formEyebrow="Free account"
      formTitle="Join PixHolm"
      formDescription="Create your private workspace in a few moments."
      authEnabled={clerkEnabled}
      alternateHref="/login"
      alternateLabel="Already have an account?"
    >
      <SignUp routing="path" path="/signup" signInUrl="/login" fallbackRedirectUrl="/tools/password-generator/saved" forceRedirectUrl="/tools/password-generator/saved" appearance={CLERK_LIGHT_APPEARANCE} />
    </AuthLayout>
  );
}
