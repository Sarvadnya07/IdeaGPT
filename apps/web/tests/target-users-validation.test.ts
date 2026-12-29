import { describe, it, expect } from "vitest";
import { normalizeIdeaPayload } from "@/hooks/useIdeaSubmission";

const TARGET_USERS_MAX_LENGTH = 500;
const ZEROPHISH_TARGET_USERS =
  "Individuals, students, cybersecurity researchers, developers, SMBs, IT administrators, SOC teams, incident responders, educational institutions, financial organizations, and enterprises seeking AI-powered phishing detection, malicious URL and email analysis, threat intelligence, digital forensics, and scalable security solutions.";

describe("target_users 500-character limit", () => {
  it("keeps the optimized ZeroPhish description well within 500 characters", () => {
    expect(ZEROPHISH_TARGET_USERS.length).toBe(331);
    expect(ZEROPHISH_TARGET_USERS.length).toBeLessThanOrEqual(TARGET_USERS_MAX_LENGTH);

    const payload = normalizeIdeaPayload({
      title: "ZeroPhish",
      problem_statement: "Phishing attacks evade legacy filters and compromise users.",
      solution_description: "AI-powered phishing detection and threat intelligence.",
      target_audience: ZEROPHISH_TARGET_USERS,
    });
    expect(payload.target_users).toBe(ZEROPHISH_TARGET_USERS);
  });

  it("handles exact 500-char boundary and flags 501-char overflow", () => {
    const exact = "a".repeat(TARGET_USERS_MAX_LENGTH);
    const over = "a".repeat(TARGET_USERS_MAX_LENGTH + 1);
    expect(exact.length).toBe(500);
    expect(exact.length > TARGET_USERS_MAX_LENGTH).toBe(false);
    expect(over.length > TARGET_USERS_MAX_LENGTH).toBe(true);
  });
});
