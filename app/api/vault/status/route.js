import { NextResponse } from "next/server";
import { isSanityConfigured, writeToken } from "@/sanity/env";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    ok: true,
    clerkConfigured: Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY),
    sanityConfigured: isSanityConfigured,
    sanityWriteConfigured: Boolean(writeToken),
    vaultSecretConfigured: Boolean(process.env.PASSWORD_VAULT_SECRET),
  });
}
