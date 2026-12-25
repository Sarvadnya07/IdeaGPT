import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getApiBaseUrl,
  getApiConfigErrorMessage,
  isApiUrlConfigured,
} from "../lib/api/base-url";
import { normalizeApiError } from "../lib/api/errors";

describe("API base URL resolution", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("preserves a valid HTTPS production API URL and trims trailing slashes", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.ideagpt.dev/api/v1/");
    expect(getApiBaseUrl()).toBe("https://api.ideagpt.dev/api/v1");
  });

  it("preserves a valid Preview API URL in production builds", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://ideagpt-api-preview.onrender.com/api/v1");
    expect(getApiBaseUrl()).toBe("https://ideagpt-api-preview.onrender.com/api/v1");
  });

  it("rejects localhost in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "http://localhost:8000/api/v1",
      "https://localhost/api/v1",
      "http://api.localhost:8000/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe("");
    }
  });

  it("rejects IPv4 loopback and unspecified addresses in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "http://127.0.0.1:8000/api/v1",
      "http://127.0.0.2/api/v1",
      "http://0.0.0.0:8000/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe("");
    }
  });

  it("rejects IPv6 loopback in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "http://[::1]:8000/api/v1",
      "http://[0:0:0:0:0:0:0:1]/api/v1",
      "http://[::ffff:127.0.0.1]/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe("");
    }
  });

  it("rejects dotted-decimal IPv4-mapped IPv6 loopback in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "http://[::ffff:127.0.0.1]/api/v1",
      "http://[::ffff:127.0.0.2]/api/v1",
      "http://[::ffff:127.255.255.255]/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe("");
    }
  });

  it("rejects hexadecimal IPv4-mapped IPv6 loopback in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "http://[::ffff:7f00:1]/api/v1",
      "http://[::ffff:7f00:2]/api/v1",
      "http://[::ffff:7fff:ffff]/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe("");
    }
  });

  it("rejects IPv4-mapped unspecified 0.0.0.0 in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "http://[::ffff:0.0.0.0]/api/v1",
      "http://[::ffff:0:0]/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe("");
    }
  });

  it("allows valid IPv4-mapped public addresses in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "https://[::ffff:8.8.8.8]/api/v1",
      "https://[::ffff:808:808]/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe(url);
    }
  });

  it("rejects production URLs with a username only", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://user@example.com/api/v1");
    expect(getApiBaseUrl()).toBe("");
  });

  it("rejects production URLs with a password only", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://:pass@example.com/api/v1");
    expect(getApiBaseUrl()).toBe("");
  });

  it("rejects production URLs with both username and password", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://user:pass@example.com/api/v1");
    expect(getApiBaseUrl()).toBe("");
  });

  it("does not leak rejected credentials in the configuration diagnostic", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://leakuser:leakpass@example.com/api/v1");
    const result = normalizeApiError(new Error("Network Error"));
    expect(result.isNetworkError).toBe(true);
    expect(result.message).toBe(getApiConfigErrorMessage());
    expect(result.message).not.toContain("leakuser");
    expect(result.message).not.toContain("leakpass");
    expect(result.message).not.toContain("example.com");
  });

  it("rejects malformed and unsupported production URLs safely", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const url of [
      "not a url",
      "ftp://api.example.com/api/v1",
      "//api.example.com/api/v1",
    ]) {
      vi.stubEnv("NEXT_PUBLIC_API_URL", url);
      expect(getApiBaseUrl()).toBe("");
    }
  });

  it("keeps localhost development configuration working", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:8000/api/v1/");
    expect(getApiBaseUrl()).toBe("http://localhost:8000/api/v1");
  });

  it("uses the local development fallback when the variable is missing outside production", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    expect(getApiBaseUrl()).toBe("http://localhost:8000/api/v1");
  });

  it("returns an empty URL when production configuration is missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    expect(getApiBaseUrl()).toBe("");
    expect(isApiUrlConfigured()).toBe(false);
  });

  it("reports a useful configuration diagnostic without echoing the rejected URL", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:8123/api/v1");
    expect(isApiUrlConfigured()).toBe(true);
    const result = normalizeApiError(new Error("Network Error"));
    expect(result.isNetworkError).toBe(true);
    expect(result.message).toBe(getApiConfigErrorMessage());
    expect(result.message).toContain("NEXT_PUBLIC_API_URL");
    expect(result.message).not.toContain("localhost");
    expect(result.message).not.toContain("8123");
  });

  it("reports configured only when the variable has content", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "   ");
    expect(isApiUrlConfigured()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.ideagpt.dev/api/v1");
    expect(isApiUrlConfigured()).toBe(true);
  });

  it("still reports the configured URL for a network error in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:8000/api/v1");
    const result = normalizeApiError(new Error("Network Error"));
    expect(result.message).toContain("Cannot connect to API server at http://localhost:8000/api/v1");
  });
});
