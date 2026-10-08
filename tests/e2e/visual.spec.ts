import { expect, test } from "@playwright/test";
const SECTIONS = ["start", "acceleration", "braking", "turn-in", "apex", "exit", "high-speed", "finish"];
for (let i = 0; i < SECTIONS.length; i++) {
  test(`visual: ${SECTIONS[i]}`, async ({ page }) => {
    await page.goto(`/?gfx=off&skip=1&t=${i}`); await page.addStyleTag({ content: "*{animation:none!important;transition:none!important}" });
    await expect(page.getByTestId("hud")).toBeVisible(); await page.waitForTimeout(300);
    await expect(page).toHaveScreenshot(`${SECTIONS[i]}.png`, { maxDiffPixelRatio: 0.05 });
  });
}
