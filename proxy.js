import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import {
  FILEDROPS_STORAGE_UNAVAILABLE_MESSAGE,
  shouldBlockLocalFileDropsApi,
} from "@/lib/filedropsAvailability.mjs";
import { checkRateLimit } from "@/lib/rateLimit";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

function handleApiRequest(request) {
  if (shouldBlockLocalFileDropsApi(request.nextUrl.pathname)) {
    return NextResponse.json(
      { error: FILEDROPS_STORAGE_UNAVAILABLE_MESSAGE },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }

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

/* Compose Clerk once at module level to avoid repeated development rewrites. */
const proxy = clerkEnabled
  ? clerkMiddleware((_auth, request) => handleApiRequest(request))
  : handleApiRequest;

export default proxy;

export const config = {
  matcher: ["/api/:path*"],
};
