import { expect, test } from "./fixtures";

test("tap a chord on the lead sheet: its shape shows under the page, in three styles, and closes", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm&level=0");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await expect(page.locator("[data-voicing-dock]")).toHaveCount(0);
  await page.locator("[data-chord-target]").first().click();
  const dock = page.locator("[data-voicing-dock]");
  await expect(dock).toBeVisible();
  await expect(dock.locator("[data-dock-style=shell]")).toHaveAttribute("aria-pressed", "true");
  await expect(dock.locator("[data-dock-hands]")).toContainText("Right hand");
  await dock.locator("[data-dock-style=close]").click();
  await expect(dock.locator("[data-dock-style=close]")).toHaveAttribute("aria-pressed", "true");
  await dock.getByRole("button", { name: "Close how to play" }).click();
  await expect(page.locator("[data-voicing-dock]")).toHaveCount(0);
});
