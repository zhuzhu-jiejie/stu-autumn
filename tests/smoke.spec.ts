import { expect, test } from "@playwright/test";

test("core pages render", async ({ page }) => {
  for (const path of ["/", "/auth", "/companies", "/jobs", "/campus", "/internships", "/social", "/experiences", "/experiences/new", "/applications", "/admin", "/register", "/onboarding/profile?userId=smoke", "/register/success"]) {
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

test("home page exposes broad recruiting platform navigation", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("link", { name: /\u6821\u62db\u4e13\u533a/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /\u5b9e\u4e60\u4e13\u533a/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /\u793e\u62db\u4e13\u533a/ })).toBeVisible();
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
});

test("protected navigation explains that login is required", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("protected-nav-companies").click();
  await expect(page.locator(".auth-modal")).toHaveClass(/is-open/);
  await expect(page.locator(".auth-required-toast")).toContainText("\u8bf7\u5148\u767b\u5f55\u54e6");

  await page.keyboard.press("Escape");
  await expect(page.locator(".auth-modal")).not.toHaveClass(/is-open/);

  await page.getByTestId("auth-nav-trigger").click();
  await expect(page.locator(".auth-modal")).toHaveClass(/is-open/);
  await expect(page.locator(".auth-required-toast")).toHaveCount(0);
});

test("completed login keeps navigation authenticated and shows the user menu", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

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

  await page.getByRole("link", { name: /\u804c\u4f4d\u5e93/ }).click();
  await expect(page).toHaveURL(/\/jobs/);
  await expect(page.locator(".auth-modal")).not.toHaveClass(/is-open/);

  await page.getByTestId("user-menu-trigger").click();
  await page.getByRole("menuitem", { name: /\u6211\u7684\u4e3b\u9875/ }).click();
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
});
