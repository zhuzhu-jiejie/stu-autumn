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
  await expect(page.locator("body")).toContainText(/官网|Student Autumn/);

  await page.goto("/jobs");
  await expect(page.locator("body")).toContainText(/Student Autumn/);
});

test("auth page keeps a premium login composition", async ({ page }) => {
  await page.goto("/auth");

  await expect(page.locator(".premium-info-flow")).toBeVisible();
  await expect(page.locator(".recruit-card")).toHaveCount(5);
  await expect(page.locator(".shooting-star")).toHaveCount(0);
  await expect(page.locator(".milky-way")).toHaveCount(0);
  await expect(page.locator(".auth-showcase")).toContainText("把分散的秋招信息，变成适合你的行动清单。");
});
