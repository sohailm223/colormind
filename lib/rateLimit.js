/* ------------------------------------------------------------------ *
 * A small in-memory token bucket for the public API routes.
 *
 * Every image endpoint here is CPU-heavy (sharp re-encodes, the downloader
 * scrapes remote pages, FileDrops writes to disk) and none of them had any
 * throttle, so a single client could occupy the worker. This runs in the
 * middleware, so new routes are covered by default.
 *
 * State lives in the process: correct for a single instance, and deliberately
 * dependency-free (no Redis to configure). Swap `buckets` for Upstash if the
 * app ever runs on more than one instance.
 * ------------------------------------------------------------------ */

const WINDOW_MS = 60_000;

/* Heavy routes re-encode or fetch remote content. Everything else is cheap. */
/* A chunked FileDrops upload is thousands of 4 MB requests on purpose. Give it
   a bucket of its own: 4000 chunks a minute is 16 GB/min of throughput, which is
   generous for a browser and still bounded. */
const CHUNKED = ["/api/filedrops/upload-chunk"];

const HEAVY = [
  "/api/optimize-sharp",
  "/api/image-converter",
  "/api/image-downloader",
  "/api/image-from-url",
  "/api/filedrops/upload",
];

const LIMITS = {
  chunked: { points: 4000, windowMs: WINDOW_MS },
  heavy: { points: 120, windowMs: WINDOW_MS }, // Accommodates 20-file batches and rapid quality adjustments
  default: { points: 300, windowMs: WINDOW_MS },
};

const buckets = new Map();

const isHeavy = (pathname) => HEAVY.some((prefix) => pathname.startsWith(prefix));
const isChunked = (pathname) => CHUNKED.some((prefix) => pathname.startsWith(prefix));

const clientKey = (request) => {
  // Respect user session cookie or authorization header when available to prevent shared IP collisions
  const authSession = request.cookies?.get?.("__session")?.value;
  if (authSession) return `sess:${authSession.slice(-16)}`;
  const authHeader = request.headers.get("authorization");
  if (authHeader) return `auth:${authHeader.slice(-16)}`;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "anonymous";
};

const prune = (now) => {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (now - bucket.start > bucket.windowMs) buckets.delete(key);
  }
};

/**
 * @returns {null | { retryAfter: number, limit: number }} null when allowed.
 */
export function checkRateLimit(request) {
  if (process.env.RATE_LIMIT_DISABLED === "1") return null;

  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/api/")) return null;

  const type = isChunked(pathname) ? "chunked" : isHeavy(pathname) ? "heavy" : "default";
  const { points, windowMs } = LIMITS[type];
  const key = `${clientKey(request)}:${type}`;
  const now = Date.now();

  prune(now);

  const bucket = buckets.get(key);

  if (!bucket || now - bucket.start >= windowMs) {
    buckets.set(key, { count: 1, start: now, windowMs });
    return null;
  }

  bucket.count += 1;

  if (bucket.count > points) {
    return { retryAfter: Math.ceil((bucket.start + windowMs - now) / 1000), limit: points };
  }

  return null;
}
