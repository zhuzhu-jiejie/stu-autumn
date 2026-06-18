import { expect, test } from "@playwright/test";

test("core pages render", async ({ page }) => {
  for (const path of ["/", "/auth", "/companies", "/jobs", "/experiences", "/experiences/new", "/applications", "/admin", "/register", "/onboarding/profile?userId=smoke", "/register/success"]) {
    await page.goto(path);
    await expect(page.locator("body")).toContainText("Student Autumn");
  }
});

test("health and readiness endpoints respond", async ({ request }) => {
  const health = await request.get("/api/health");
  expect(health.ok()).toBe(true);
  await expect(await health.json()).toEqual(expect.objectContaining({ status: "ok" }));

  const ready = await request.get("/api/ready");
  expect(ready.ok()).toBe(true);
  await expect(await ready.json()).toEqual(expect.objectContaining({ status: "ok" }));
});

test("company and job pages expose core intelligence", async ({ page }) => {
  await page.goto("/companies");
  await expect(page.locator("body")).toContainText("Student Autumn");

  await page.goto("/jobs");
  await expect(page.locator("body")).toContainText("Student Autumn");
});

test("auth route redirects to the home auth shell", async ({ page }) => {
  await page.goto("/auth");

  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("body")).toContainText("Student Autumn");
  await expect(page.locator(".auth-modal")).toBeAttached();
  await expect(page.locator(".premium-info-flow")).toHaveCount(0);
  await expect(page.locator(".shooting-star")).toHaveCount(0);
  await expect(page.locator(".milky-way")).toHaveCount(0);
});

test("protected navigation explains that login is required", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("protected-nav-companies").click();
  await expect(page.locator(".auth-modal")).toHaveClass(/is-open/);
  await expect(page.locator(".auth-required-toast")).toContainText("\u8bf7\u5148\u767b\u5f55\u54e6");

  await page.waitForTimeout(5_200);
  await expect(page.locator(".auth-required-toast")).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(page.locator(".auth-modal")).not.toHaveClass(/is-open/);

  await page.getByTestId("auth-nav-trigger").click();
  await expect(page.locator(".auth-modal")).toHaveClass(/is-open/);
  await expect(page.locator(".auth-required-toast")).toHaveCount(0);
});

test("completed login keeps navigation authenticated and shows the user menu", async ({ page }) => {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;

  await page.goto("/");
  await page.getByTestId("auth-nav-trigger").click();
  await page.locator('input[name="identifier"]').fill(email);
  await page.locator('input[name="code"]').fill("246810");
  await page.locator(".auth-code-form button").click();

  await expect(page).toHaveURL(/\/onboarding\/profile/);
  await page.getByTestId("profile-school").fill("Example University");
  await page.getByTestId("profile-major").fill("Computer Science");
  await page.getByTestId("profile-graduation-year").fill("2027");
  await page.locator('input[name="targetIndustries"]').fill("Internet, Finance");
  await page.locator('input[name="targetCities"]').fill("Shanghai, Shenzhen");
  await page.locator('input[name="skills"]').fill("React, SQL");
  await page.locator('form[action="/api/onboarding/profile"] button[type="submit"]').click();

  await expect(page).toHaveURL(/\/register\/success/);
  await expect(page.getByTestId("user-menu")).toBeVisible();
  await expect(page.getByTestId("auth-nav-trigger")).toHaveCount(0);

  await page.goto("/");
  await page.getByTestId("home-primary-cta").click();
  await expect(page).toHaveURL(/\/jobs/);
  await expect(page.locator(".auth-modal")).not.toHaveClass(/is-open/);

  await page.goto("/");
  await page.getByTestId("home-secondary-cta").click();
  await expect(page).toHaveURL(/\/applications/);
  await expect(page.locator(".auth-modal")).not.toHaveClass(/is-open/);

  await page.goto("/");
  await page.getByTestId("user-menu-trigger").click();
  await expect(page.getByRole("menuitem", { name: /\u6211\u7684\u4e3b\u9875/ })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: /\u6211\u7684\u8d44\u6599/ })).toBeVisible();

  await page.getByTestId("nav-jobs").click();
  await expect(page).toHaveURL(/\/jobs/);
  await expect(page.locator(".auth-modal")).not.toHaveClass(/is-open/);

  const userMenu = page.getByTestId("user-menu");
  const isUserMenuOpen = await userMenu.evaluate((element) => (element as HTMLDetailsElement).open);
  if (!isUserMenuOpen) {
    await page.getByTestId("user-menu-trigger").click();
  }
  await expect(userMenu).toHaveJSProperty("open", true);
  await page.getByTestId("menu-profile").click();
  await expect(page).toHaveURL(/\/profile/);
  await expect(page.locator("body")).toContainText("Example University");
});

test("profile form validates structured inputs before submit", async ({ page }) => {
  await page.goto("/onboarding/profile?userId=smoke&new=1");

  await page.getByTestId("profile-school").fill("11");
  await page.getByTestId("profile-school").blur();
  await expect(page.getByTestId("profile-school-error")).toBeVisible();

  await page.getByTestId("profile-major").fill("1");
  await page.getByTestId("profile-major").blur();
  await expect(page.getByTestId("profile-major-error")).toBeVisible();

  await page.getByTestId("profile-graduation-year").fill("1");
  await page.getByTestId("profile-graduation-year").blur();
  await expect(page.getByTestId("profile-graduation-year-error")).toBeVisible();

  await page.locator('form[action="/api/onboarding/profile"] button[type="submit"]').click();
  await expect(page.locator(".form-error-toast")).toBeVisible();

  await page.waitForTimeout(2_200);
  await expect(page.locator(".form-error-toast")).toHaveCount(0);
});
