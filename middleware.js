import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { checkRateLimit } from "@/lib/rateLimit";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

function handleApiRequest(request) {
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

  return NextResponse.next();
}

/* Compose Clerk once at module level. Calling a clerkMiddleware handler from
   inside another exported middleware can trigger repeated dev-proxy rewrites;
   each rewrite consumes another limiter point until every API returns 429. */
const middleware = clerkEnabled
  ? clerkMiddleware((_auth, request) => handleApiRequest(request))
  : handleApiRequest;

export default middleware;

export const config = {
  // Every API route, so the limiter covers new endpoints without edits.
  matcher: ["/api/:path*"],
};
