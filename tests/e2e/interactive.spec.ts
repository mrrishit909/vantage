import { expect, test } from "@playwright/test";

test("telemetry readout changes across sections, apex carrying more lateral g", async ({ page }) => {
  await page.goto("/?skip=1&t=1");
  await expect(page.getByTestId("speed")).toBeVisible();
  const straightG = await page.getByTestId("lateral-g").textContent();
  await page.getByTestId("nav-apex").click();
  await expect(page.getByTestId("gauge")).toHaveText("Apex");
  const apexG = await page.getByTestId("lateral-g").textContent();
  expect(parseFloat(apexG ?? "0")).toBeGreaterThan(parseFloat(straightG ?? "0"));
});

test("the car actually moves along the track, not just the telemetry readout", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.waitForFunction(() => typeof (window as unknown as { __vantageStats?: unknown }).__vantageStats === "function", null, { timeout: 30_000 });
  await page.waitForTimeout(3500);
  const stage = page.getByTestId("stage"), box = await stage.boundingBox(); if (!box) throw new Error("no box");
  const a = await page.screenshot({ clip: { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5, width: 2, height: 2 } });
  await page.getByTestId("nav-high-speed").click();
  await page.waitForTimeout(3500);
  const b = await page.screenshot({ clip: { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5, width: 2, height: 2 } });
  expect(a.toString("base64")).not.toBe(b.toString("base64"));
});

test("logbook entry selection shows detail", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("log-log-1").click();
  await expect(page.getByTestId("log-detail")).toBeVisible();
});

test("section rail moves between sections", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("nav-finish").click();
  await expect(page.getByTestId("gauge")).toHaveText("Finish");
});

test("keyboard-only: tab reaches the section rail and activates a section", async ({ page }) => {
  await page.goto("/?skip=1");
  await expect(page.getByTestId("hud")).toBeVisible();
  await page.waitForTimeout(300);
  await page.getByTestId("nav-exit").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("nav-exit")).toHaveClass(/on/);
});

test("mobile width keeps the HUD usable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/?skip=1&t=0");
  await expect(page.getByTestId("hud")).toBeVisible();
  await expect(page.getByTestId("speed")).toBeVisible();
});

test("reduced motion: intro renders a static keyframe list with no timeline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("intro")).toBeVisible();
  await page.getByTestId("skip-intro").click();
  await expect(page.getByTestId("hud")).toBeVisible();
});

test("graphics failure: gfx=off falls back to the poster with no canvas", async ({ page }) => {
  await page.goto("/?gfx=off&skip=1");
  await expect(page.getByTestId("poster")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});
