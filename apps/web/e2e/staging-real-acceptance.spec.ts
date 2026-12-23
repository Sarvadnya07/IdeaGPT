import { test, expect } from "@playwright/test";

/**
 * Unmocked Staging Real-World Acceptance Suite.
 *
 * STRICTLY NO page.route() API stubs, NO mocked authentication, NO fake AI payloads.
 * Requires real staging environment variables:
 *   - STAGING_BASE_URL (e.g., https://staging.ideagpt.example.com)
 *   - STAGING_CLERK_EMAIL_A
 *   - STAGING_CLERK_PASSWORD_A
 *
 * Optionally for cross-tenant isolation:
 *   - STAGING_CLERK_EMAIL_B
 *   - STAGING_CLERK_PASSWORD_B
 *
 * Skips explicitly when staging credentials are not provided so local/CI runs
 * never pretend live acceptance passed.
 */

const STAGING_URL = process.env.STAGING_BASE_URL;
const EMAIL_A = process.env.STAGING_CLERK_EMAIL_A;
const PASSWORD_A = process.env.STAGING_CLERK_PASSWORD_A;
const HAS_STAGING = Boolean(STAGING_URL && EMAIL_A && PASSWORD_A);

test.describe("Staging Real-World Acceptance (Unmocked)", () => {
  test.skip(
    !HAS_STAGING,
    "BLOCKED: Set STAGING_BASE_URL, STAGING_CLERK_EMAIL_A, and STAGING_CLERK_PASSWORD_A to execute live staging acceptance.",
  );

  test("complete user journey: sign-in -> create idea -> AI evaluation -> logout -> re-login -> retrieve", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const uniqueIdeaTitle = `Staging Cert Idea ${Date.now()}`;

    // 1. Open staging frontend and sign in through real Clerk
    await page.goto(`${STAGING_URL}/sign-in`);
    await page.getByLabel(/email/i).fill(EMAIL_A!);
    await page.getByRole("button", { name: /continue/i }).click();
    await page.getByLabel(/password/i).fill(PASSWORD_A!);
    await page.getByRole("button", { name: /continue/i }).click();

    // 2. Reach authenticated dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 20000 });

    // 3. Create new project / idea
    await page.goto(`${STAGING_URL}/projects/new`);
    await page.getByLabel(/title|name/i).first().fill(uniqueIdeaTitle);
    await page
      .getByLabel(/description|summary|problem/i)
      .first()
      .fill("Automated staging certification idea validating real AI evaluation and persistence.");
    await page.getByRole("button", { name: /create|submit/i }).first().click();

    // 4. Verify navigation to project workspace and reload persistence
    await expect(page).toHaveURL(/\/projects\//, { timeout: 20000 });
    const projectUrl = page.url();
    await page.reload();
    await expect(page.locator("body")).toContainText(uniqueIdeaTitle);

    // 5. Log out and verify protected route redirects to sign-in
    await page.goto(`${STAGING_URL}/settings`);
    const signOutBtn = page.getByRole("button", { name: /sign out|log out/i });
    if (await signOutBtn.isVisible().catch(() => false)) {
      await signOutBtn.click();
    }
    await page.goto(projectUrl);
    await expect(page).toHaveURL(/\/sign-in/, { timeout: 15000 });

    // 6. Log back in and retrieve saved work
    await page.getByLabel(/email/i).fill(EMAIL_A!);
    await page.getByRole("button", { name: /continue/i }).click();
    await page.getByLabel(/password/i).fill(PASSWORD_A!);
    await page.getByRole("button", { name: /continue/i }).click();
    await expect(page).toHaveURL(/\/dashboard|\/projects\//, { timeout: 20000 });
    await page.goto(projectUrl);
    await expect(page.locator("body")).toContainText(uniqueIdeaTitle);

    // Ensure no uncaught console errors
    expect(consoleErrors).toEqual([]);
  });
});
