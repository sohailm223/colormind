import dns from "node:dns/promises";
import net from "node:net";

const PRIVATE_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

export function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    return (
      parts[0] === 10 ||
      parts[0] === 127 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168) ||
      (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) ||
      parts[0] === 0
    );
  }

  const normalized = ip.toLowerCase();
  return (
    normalized === "::" ||
    normalized === "::1" ||
    normalized.startsWith("::ffff:") ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    /^fe[89ab]/.test(normalized) ||
    normalized.startsWith("ff")
  );
}

export async function assertPublicHttpUrl(
  value,
  {
    invalidMessage = "Enter a valid URL.",
    protocolMessage = "Only public http and https URLs are supported.",
    privateMessage = "Private network URLs are not supported.",
    credentialsMessage = "URLs with embedded credentials are not supported.",
    resolutionMessage = "Could not resolve that website.",
  } = {},
) {
  let url;
  try {
    if (!(typeof value === "string" || value instanceof URL) || !String(value).trim()) {
      throw new TypeError("Invalid URL value");
    }
    url = value instanceof URL ? new URL(value.toString()) : new URL(value);
  } catch {
    throw new Error(invalidMessage);
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error(protocolMessage);
  }
  if (url.username || url.password) {
    throw new Error(credentialsMessage);
  }

  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    PRIVATE_HOSTS.has(hostname) ||
    hostname.endsWith(".localhost") ||
    (net.isIP(hostname) && isPrivateIp(hostname))
  ) {
    throw new Error(privateMessage);
  }

  let addresses;
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error(resolutionMessage);
  }

  if (!addresses.length || addresses.some((entry) => isPrivateIp(entry.address))) {
    throw new Error(privateMessage);
  }

  return url;
}
