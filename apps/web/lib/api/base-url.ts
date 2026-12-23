/**
 * Centralized API base URL resolution for IdeaGPT web client.
 *
 * Rules:
 * - Always prefers NEXT_PUBLIC_API_URL when configured (trimmed, no trailing slash).
 * - Allows localhost:8000/api/v1 ONLY in non-production environments (development/test).
 * - Never silently falls back to localhost in deployed production/preview builds.
 */

const LOCAL_DEV_API_URL = "http://localhost:8000/api/v1";

export function isApiUrlConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_URL?.trim());
}

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  if (process.env.NODE_ENV !== "production") {
    return LOCAL_DEV_API_URL;
  }

  return "";
}

export function getApiConfigErrorMessage(): string {
  return "API endpoint is not configured (missing NEXT_PUBLIC_API_URL). Please contact the administrator.";
}
