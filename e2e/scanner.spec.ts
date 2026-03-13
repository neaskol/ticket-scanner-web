import { test, expect } from "@playwright/test";

test.describe("Scanner page (unauthenticated)", () => {
  test("redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/scanner");
    await page.waitForURL("**/login");
    expect(page.url()).toContain("/login");
  });
});

test.describe("Onboarding page", () => {
  test("onboarding page loads", async ({ page }) => {
    await page.goto("/onboarding");
    // Onboarding may redirect if not first visit, but the page should load
    await page.waitForLoadState("networkidle");
    // Check we got a valid response (not 500)
    const title = await page.title();
    expect(title).toBeTruthy();
  });
});
