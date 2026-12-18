import { expect, test } from "./fixtures";

test("More tools opens the before-and-after clip card, which names the bars it will record and closes", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm&level=3");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await page.getByRole("button", { name: /More tools/ }).click();
  await page.getByRole("dialog", { name: "More tools" }).getByRole("button", { name: /^🎧 ?Before & after clip|Before & after clip/ }).click();
  const card = page.locator("[data-clip-card]");
  await expect(card).toBeVisible();
  await expect(card).toContainText(/Bars \d+–\d+, first as written, then your version/);
  await expect(card.locator("[data-clip-record]")).toBeVisible();
  await card.getByRole("button", { name: "Close the clip" }).click();
  await expect(page.locator("[data-clip-card]")).toHaveCount(0);
});
