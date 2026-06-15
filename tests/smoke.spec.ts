import { expect, test } from "@playwright/test";

test("core pages render", async ({ page }) => {
  for (const path of ["/", "/auth", "/companies", "/jobs", "/experiences", "/experiences/new", "/applications", "/admin", "/register", "/onboarding/profile?userId=smoke", "/register/success"]) {
    await page.goto(path);
    await expect(page.locator("body")).toContainText("Student Autumn");
  }
});

test("company and job pages expose core intelligence", async ({ page }) => {
  await page.goto("/companies");
  await expect(page.locator("body")).toContainText("企业汇总");
  await expect(page.locator("body")).toContainText("官网入口");

  await page.goto("/jobs");
  await expect(page.locator("body")).toContainText("岗位库");
  await expect(page.locator("body")).toContainText("规则匹配度");
});
