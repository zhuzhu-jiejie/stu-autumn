import { expect, test } from "@playwright/test";

test("core pages render", async ({ page }) => {
  for (const path of ["/", "/auth", "/companies", "/jobs", "/experiences", "/experiences/new", "/applications", "/admin", "/register", "/onboarding/profile?userId=smoke", "/register/success"]) {
    await page.goto(path);
    await expect(page.locator("body")).toContainText("Student Autumn");
  }
});

test("company and job pages expose core intelligence", async ({ page }) => {
  await page.goto("/companies");
  await expect(page.locator("body")).toContainText(/官网|瀹樼綉/);

  await page.goto("/jobs");
  await expect(page.locator("body")).toContainText(/Student Autumn/);
});

test("auth page renders the night-sky recruitment atmosphere", async ({ page }) => {
  await page.goto("/auth");

  await expect(page.locator(".milky-way")).toBeVisible();
  await expect(page.locator(".job-star")).toHaveCount(12);
  await expect(page.locator(".shooting-star")).toHaveCount(3);
  await expect(page.locator(".auth-showcase")).toContainText("把分散的秋招信息");
});
