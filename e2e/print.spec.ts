import { expect, test } from "./fixtures";

test("Print or save as PDF puts the whole reharmed tune on the page, alone, and goes away after", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm&level=3");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  // a headless browser opens no print dialog: stand in for it with the event a real print fires first
  await page.evaluate(() => {
    window.print = () => window.dispatchEvent(new Event("beforeprint"));
  });
  await page.getByRole("button", { name: /More tools/ }).click();
  await page.getByRole("dialog", { name: "More tools" }).getByRole("button", { name: /Print or save as PDF/ }).click();

  const sheet = page.locator(".print-sheet");
  await expect(sheet).toHaveCount(1);
  // on paper the sheet is the only thing showing
  await page.emulateMedia({ media: "print" });
  await expect(sheet).toBeVisible();
  await expect(page.locator("#root")).toBeHidden();
  await expect(sheet.getByRole("heading", { level: 1 })).toHaveText("I Got Rhythm");
  await expect(sheet).toContainText("Level 3");
  // every bar of the form is engraved, not just the folded first lines
  await expect(sheet.getByRole("img", { name: "Lead sheet for I Got Rhythm" })).toHaveCount(1);
  // one line per move: where, what it was, what it is now
  const moves = sheet.getByRole("listitem");
  expect(await moves.count()).toBeGreaterThan(0);
  await expect(moves.first()).toContainText(/^Bars? \d+/);
  await expect(moves.first()).toContainText("→");

  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen" });
  await expect(sheet).toHaveCount(0);
  await expect(page.locator("#root")).toBeVisible();
});
