import { expect, test } from "@playwright/test";

test("core pages render", async ({ page }) => {
  for (const path of [
    "/",
    "/auth",
    "/companies",
    "/jobs",
    "/experiences",
    "/experiences/new",
    "/applications",
    "/admin",
    "/register",
    "/onboarding/profile?userId=smoke",
    "/register/success",
  ]) {
    await page.goto(path);
    await expect(page.locator("body")).toContainText("Student Autumn");
  }
});

test("home page exposes broad recruiting platform navigation", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("link", { name: /校招专区/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /实习专区/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /社招专区/ })).toBeVisible();
  await expect(page.getByText("0-3 年职场新人")).toBeVisible();
});

test("company and job pages expose core intelligence", async ({ page }) => {
  await page.goto("/companies");
  await expect(page.locator("body")).toContainText("企业库");
  await expect(page.locator("body")).toContainText("官网入口");

  await page.goto("/jobs");
  await expect(page.locator("body")).toContainText("职位库");
  await expect(page.locator("body")).toContainText("规则匹配度");
});

test("dedicated recruitment sections render", async ({ page }) => {
  await page.goto("/campus");
  await expect(page.getByRole("heading", { name: "校招专区" })).toBeVisible();

  await page.goto("/internships");
  await expect(page.getByRole("heading", { name: "实习专区" })).toBeVisible();

  await page.goto("/social");
  await expect(page.getByRole("heading", { name: "社招专区" })).toBeVisible();
  await expect(page.getByText(/第一阶段只覆盖 0-3 年职场新人/)).toBeVisible();
});
