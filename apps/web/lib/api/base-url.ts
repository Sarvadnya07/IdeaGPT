/**
 * Centralized API base URL resolution for IdeaGPT web client.
 *
 * Rules:
 * - Always prefers NEXT_PUBLIC_API_URL when configured (trimmed, no trailing slash).
 * - Allows localhost:8000/api/v1 ONLY in non-production environments (development/test).
 * - Never silently falls back to localhost in deployed production/preview builds.
 * - Rejects loopback and malformed API URLs in production builds.
 */

const LOCAL_DEV_API_URL = "http://localhost:8000/api/v1";

function parseMappedIpv4(suffix: string): number[] | null {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(suffix)) {
    const octets = suffix.split(".").map(Number);
    return octets.every((octet) => octet <= 255) ? octets : null;
  }

  const groups = suffix.split(":");
  if (
    groups.length === 2 &&
    groups.every((group) => /^[0-9a-f]{1,4}$/i.test(group))
  ) {
    const high = parseInt(groups[0], 16);
    const low = parseInt(groups[1], 16);
    return [(high >> 8) & 0xff, high & 0xff, (low >> 8) & 0xff, low & 0xff];
  }

  return null;
}

function isLoopbackIpv4(octets: number[]): boolean {
  return octets[0] === 127 || octets.every((octet) => octet === 0);
}

function isLoopbackHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || host.endsWith(".localhost")) {
    return true;
  }

  const ip = host.startsWith("[") && host.endsWith("]") ? host.slice(1, -1) : host;

  const octets = ip.split(".");
  if (
    octets.length === 4 &&
    octets.every((octet) => /^\d{1,3}$/.test(octet) && Number(octet) <= 255)
  ) {
    return isLoopbackIpv4(octets.map(Number));
  }

  if (ip === "::1" || ip === "::" || ip === "0:0:0:0:0:0:0:1" || ip === "0:0:0:0:0:0:0:0") {
    return true;
  }

  if (ip.startsWith("::ffff:")) {
    const mappedOctets = parseMappedIpv4(ip.slice("::ffff:".length));
    return mappedOctets !== null && isLoopbackIpv4(mappedOctets);
  }

  return false;
}

function resolveConfiguredApiUrl(configured: string): string {
  if (process.env.NODE_ENV !== "production") {
    return configured.replace(/\/+$/, "");
  }

  try {
    const parsed = new URL(configured);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    if (parsed.username || parsed.password) {
      return "";
    }
    if (!parsed.hostname || isLoopbackHostname(parsed.hostname)) {
      return "";
    }
    return configured.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

export function isApiUrlConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_URL?.trim());
}

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return resolveConfiguredApiUrl(configured);
  }

  if (process.env.NODE_ENV !== "production") {
    return LOCAL_DEV_API_URL;
  }

  return "";
}

export function getApiConfigErrorMessage(): string {
  return "API endpoint is not configured correctly (missing or invalid NEXT_PUBLIC_API_URL). Please contact the administrator.";
}
