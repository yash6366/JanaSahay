import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/categories", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items: [
        { id: "00000000-0000-4000-8000-000000000001", name: "Agriculture and Farmers" },
        { id: "00000000-0000-4000-8000-000000000002", name: "Education and Scholarships" },
      ] }),
    });
  });
  await page.route("**/api/announcements", async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) });
  });
  await page.route("**/api/schemes?*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [{
          id: "00000000-0000-4000-8000-000000000010",
          name: "Example Education Support",
          summary: "A verified example for browser testing.",
          level: "CENTRAL",
        }],
        total: 1,
      }),
    });
  });
});

test("public discovery, language switch, and scheme search", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /A little support/i })).toBeVisible();
  await expect(page.getByText("Agriculture & farmers")).toBeVisible();
  await expect(page.getByText("Example Education Support")).toBeVisible();

  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) await menu.click();
  await page.getByLabel("Language").selectOption("kn");
  await expect(page.locator("html")).toHaveAttribute("lang", "kn");
  await expect(page.getByRole("heading", { name: /ಸ್ವಲ್ಪ ನೆರವು/i })).toBeVisible();

  const search = page.getByPlaceholder(/ಯೋಜನೆ|Search/i);
  await search.fill("Education");
  await expect(page.getByText("Example Education Support")).toBeVisible();
});

test("login shows API validation and unavailable account service clearly", async ({ page }) => {
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "DATABASE_UNAVAILABLE", message: "Account services are temporarily unavailable. Please try again later." } }),
    });
  });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("button", { name: "Sign in" }).first().click();
  await page.getByLabel("Email address").fill("citizen@example.com");
  await page.getByLabel("Password").fill("testing-password");
  await page.locator("main").getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(/temporarily unavailable|unable/i);
});
