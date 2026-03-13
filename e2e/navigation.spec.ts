import { test, expect } from "@playwright/test";

test.describe("Navigation & route guards", () => {
  test("unauthenticated user on / redirects to /login", async ({ page }) => {
    await page.goto("/");
    await page.waitForURL("**/login");
    expect(page.url()).toContain("/login");
  });

  test("unauthenticated user on /scanner redirects to /login", async ({ page }) => {
    await page.goto("/scanner");
    await page.waitForURL("**/login");
    expect(page.url()).toContain("/login");
  });

  test("unauthenticated user on /dashboard redirects to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL("**/login");
    expect(page.url()).toContain("/login");
  });

  test("unauthenticated user on /admin redirects to /login", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL("**/login");
    expect(page.url()).toContain("/login");
  });

  test("unauthenticated user on /profile redirects to /login", async ({ page }) => {
    await page.goto("/profile");
    await page.waitForURL("**/login");
    expect(page.url()).toContain("/login");
  });

  test("login page is accessible without auth", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    // Should NOT redirect away
    expect(page.url()).toContain("/login");
  });

  test("signup page is accessible without auth", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    expect(page.url()).toContain("/signup");
  });
});
