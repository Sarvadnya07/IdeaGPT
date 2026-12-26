import { describe, it, expect } from "vitest";
import { deriveIdeaTitle } from "@/hooks/useIdea";
import { normalizeApiError } from "@/lib/api/errors";

describe("DEF-03: deriveIdeaTitle word-boundary truncation", () => {
  it("preserves short titles and falls back for empty input", () => {
    expect(deriveIdeaTitle("ZeroPhish")).toBe("ZeroPhish");
    expect(deriveIdeaTitle("")).toBe("Untitled Idea");
    expect(deriveIdeaTitle("   ")).toBe("Untitled Idea");
  });

  it("never cuts mid-word on long multiword elevator pitches", () => {
    const pitch =
      "ZeroPhish is an AI-powered cybersecurity and phishing threat-forensics platform that detects malicious URLs and emails.";
    const title = deriveIdeaTitle(pitch, 80);
    expect(title.length).toBeLessThanOrEqual(80);
    expect(title.endsWith("phish")).toBe(false);
    expect(title).toBe(
      "ZeroPhish is an AI-powered cybersecurity and phishing threat-forensics platform"
    );
  });

  it("handles long unbroken words and Unicode safely", () => {
    expect(deriveIdeaTitle("a".repeat(120), 50).length).toBe(50);
    expect(deriveIdeaTitle("🚀 ZeroPhish AI Defence", 80)).toBe("🚀 ZeroPhish AI Defence");
  });
});

describe("DEF-07: transient cold-start gateway errors", () => {
  it.each([502, 503, 504])("maps HTTP %i to wake-up retry message", (status) => {
    const result = normalizeApiError({ response: { status, data: {} } });
    expect(result.status).toBe(status);
    expect(result.isNetworkError).toBe(true);
    expect(result.message).toMatch(/waking up or temporarily unavailable/i);
  });
});
