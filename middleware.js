import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

export default clerkMiddleware(async () => {
  if (!clerkEnabled) {
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/api/vault/passwords/:path*", "/api/color-palettes/saved/:path*", "/api/colors/saved/:path*"],
};
