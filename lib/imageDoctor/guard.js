import dns from "node:dns/promises";
import net from "node:net";

/*
 * SSRF guard for Website Image Doctor.
 *
 * The scanner fetches arbitrary public websites on a visitor's behalf, which
 * is SSRF with a friendly name unless every hop is re-validated. This follows
 * the image-downloader's proven pattern and tightens it per the Image Doctor
 * PRD: only http/https on default ports, hostnames must resolve exclusively
 * to public addresses, cloud metadata names are refused outright, and every
 * redirect target is validated again before it is followed.
 *
 * Known limit, stated honestly: validation resolves DNS and then `fetch`
 * resolves again, so a hostile record that flips between the two lookups
 * (DNS rebinding) is not fully closed without a pinning HTTP client. The
 * private-range rejection on every redirect still narrows the window a lot;
 * a pinning agent is the worker-era hardening step.
 */

export const DOCTOR_USER_AGENT =
  "Mozilla/5.0 (compatible; PixVitals/1.0; +https://www.pixholm.com/tools/website-image-audit)";

const PRIVATE_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);
const METADATA_HOSTS = new Set(["metadata.google.internal", "metadata", "instance-data"]);
const ALLOWED_PORTS = new Set(["", "80", "443"]);

export const isPrivateIp = (ip) => {
  if (!ip || typeof ip !== "string") return true;

  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || // "this host"
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) || // link-local, incl. cloud metadata 169.254.169.254
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) || // CGNAT
      (a === 192 && b === 0) || // IETF special registry / TEST-NET-1 neighbour
      (a === 198 && (b === 18 || b === 51)) || // benchmarking + TEST-NET-2
      (a === 203 && b === 0) || // TEST-NET-3 (203.0.113.0/24)
      a >= 224 // multicast + reserved
    );
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (normalized === "::1" || normalized === "::") return true;
    if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // unique local
    if (/^fe[89ab]/.test(normalized)) return true; // link-local fe80::/10
    const mapped = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIp(mapped[1]);
    return false;
  }

  return true;
};

const isBlockedHostname = (hostname) => {
  const host = hostname.toLowerCase();
  return (
    PRIVATE_HOSTS.has(host) ||
    METADATA_HOSTS.has(host) ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    !host.includes(".") // bare intranet names like "intranet" or "db"
  );
};

/** Normalize a typed address into an absolute URL, or null if it cannot be one. */
export const normalizeInputUrl = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048 || /\s/.test(trimmed)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withScheme);
  } catch {
    return null;
  }
};

/**
 * Validate that a URL is public http(s) on a standard port whose hostname
 * resolves only to public addresses. Returns the URL or throws an Error with
 * a visitor-safe message.
 */
export const assertPublicHttpUrl = async (value) => {
  let url;
  try {
    url = value instanceof URL ? value : new URL(String(value));
  } catch {
    throw new Error("Enter a valid website URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only public http and https URLs are supported.");
  }
  if (!ALLOWED_PORTS.has(url.port)) {
    throw new Error("Only standard web ports (80 and 443) can be scanned.");
  }
  if (url.username || url.password) {
    throw new Error("URLs with embedded credentials are not supported.");
  }

  const hostname = url.hostname.toLowerCase();
  if (isBlockedHostname(hostname)) {
    throw new Error("Local, private, and internal network URLs are not supported.");
  }

  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error("Private network URLs are not supported.");
    }
    return url;
  }

  let addresses;
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error("Could not resolve that website. Check the address and try again.");
  }
  if (!addresses.length || addresses.some((entry) => isPrivateIp(entry.address))) {
    throw new Error("Private network URLs are not supported.");
  }

  return url;
};

/**
 * Fetch a public URL, re-validating every redirect. Returns
 * `{ response, finalUrl }`; the caller owns reading/capping the body.
 */
export const fetchPublic = async (url, options = {}, redirects = 0) => {
  const safeUrl = await assertPublicHttpUrl(url.toString());
  const response = await fetch(safeUrl, {
    method: options.method || "GET",
    redirect: "manual",
    headers: {
      "user-agent": DOCTOR_USER_AGENT,
      accept: options.accept || "*/*",
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(options.timeout || 12_000),
  });

  if ([301, 302, 303, 307, 308].includes(response.status)) {
    // Drain nothing: redirect bodies are tiny and the socket is discarded.
    if (redirects >= 5) throw new Error("Too many redirects.");
    const location = response.headers.get("location");
    if (!location) throw new Error("That page redirected without a destination.");
    return fetchPublic(new URL(location, safeUrl), options, redirects + 1);
  }

  return { response, finalUrl: safeUrl };
};

/**
 * Read a response body into a Buffer with a hard cap. When the cap is hit
 * the stream is cancelled and an error with code TOO_LARGE is thrown, so a
 * 2 GB "image" can never occupy the worker.
 */
export const readLimitedBuffer = async (response, maxBytes) => {
  const reader = response.body?.getReader();
  if (!reader) {
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > maxBytes) {
      const error = new Error("Response too large.");
      error.code = "TOO_LARGE";
      error.byteLength = buffer.byteLength;
      throw error;
    }
    return buffer;
  }

  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      try {
        await reader.cancel();
      } catch {
        /* the stream may already be closed */
      }
      const error = new Error("Response too large.");
      error.code = "TOO_LARGE";
      error.byteLength = total;
      throw error;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks, total);
};

/* Minimal robots.txt understanding: the `*` group (and our own agent group
   when present) Disallow prefixes. Full RFC 9309 wildcard matching is more
   than a 3-page guest scan needs; prefix rules cover the overwhelming
   majority of real files, and anything ambiguous fails closed only for
   crawled links, never for the URL the visitor explicitly asked about. */
export const parseRobots = (text) => {
  const disallow = [];
  let applies = false;
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.split("#")[0].trim();
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const field = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (field === "user-agent") {
      applies = value === "*" || /pixholm|pixvitals/i.test(value);
    } else if (field === "disallow" && applies && value) {
      disallow.push(value);
    }
  }
  return {
    isAllowed(pathname) {
      return !disallow.some((prefix) => pathname.startsWith(prefix));
    },
  };
};
