import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { checkRateLimit } from "@/lib/rateLimit";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

/* Clerk's handler runs after the limiter, so a throttled request never reaches
   the app or the auth work. */
const withClerk = clerkMiddleware(async () => NextResponse.next());

export default function middleware(request, event) {
  const limited = checkRateLimit(request);

  if (limited) {
    if (process.env.RATE_LIMIT_DEBUG === "1") {
      console.log("rate limited", request.nextUrl.pathname, limited);
    }

    return NextResponse.json(
      {
        error: "Too many requests. Please slow down and try again shortly.",
        retryAfterSeconds: limited.retryAfter,
      },
      {
        status: 429,
        headers: {
          "retry-after": String(limited.retryAfter),
          "x-ratelimit-limit": String(limited.limit),
        },
      },
    );
  }

  if (!clerkEnabled) {
    return NextResponse.next();
  }

  return withClerk(request, event);
}

export const config = {
  // Every API route, so the limiter covers new endpoints without edits.
  matcher: ["/api/:path*"],
};
