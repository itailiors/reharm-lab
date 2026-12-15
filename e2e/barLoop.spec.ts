import { expect, test } from "./fixtures";

test("tap a chord, loop its bar slowly, step up a rung, and stop", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm&level=0");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await expect(page.locator("[data-loop-bar]")).toHaveCount(0);
  await page.locator("[data-chord-target]").first().click();
  await page.locator("[data-loop-bar]").click();
  const card = page.locator("[data-bar-ladder]");
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute("data-ladder-rung", "0");
  await expect(card).toContainText(/Looping bar \d+/);
  await card.locator("[data-ladder-nailed]").click();
  await expect(card).toHaveAttribute("data-ladder-rung", "1");
  await card.locator("[data-ladder-slower]").click();
  await expect(card).toHaveAttribute("data-ladder-rung", "0");
  await card.getByRole("button", { name: "Stop looping this bar" }).click();
  await expect(page.locator("[data-bar-ladder]")).toHaveCount(0);
});
