import { expect, test } from "./fixtures";

// a returning visit (the hero demo already ran) opens on the start card
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reharm.hero", "done"));
});

test("the tune shelf: next is the easiest tune not yet kept; the whole shelf runs easy to advanced; a tap opens the tune", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "reharm.versions",
      JSON.stringify([{ tuneId: "mood-row-row-row-your-boat", title: "Row, Row, Row Your Boat", level: 2, picks: [], kept: [], moves: 1, savedAt: 1 }]),
    ),
  );
  await page.goto("/");
  const shelf = page.locator("[data-start-card] [data-shelf]");
  await expect(shelf).toContainText("Next on the shelf · easy");
  await expect(shelf).toContainText(/1 of \d+ made yours/);
  await expect(shelf.locator("[data-shelf-next-title]")).toHaveText("Mary Had a Little Lamb");

  await shelf.getByRole("button", { name: /^All \d+ tunes, easy to advanced$/ }).click();
  await expect(shelf.locator("[data-shelf-step]")).toHaveCount(3);
  const first = shelf.locator("[data-shelf-step=easy] [data-shelf-tune]").first();
  await expect(first).toHaveAttribute("data-kept", "true");
  await expect(first).toHaveAccessibleName("Row, Row, Row Your Boat, made yours");
  await expect(shelf.locator("[data-shelf-step=advanced]")).toContainText("I Got Rhythm");

  await shelf.locator("[data-shelf-step=advanced] [data-shelf-tune]").filter({ hasText: "I Got Rhythm" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await expect(page.locator("[data-start-card]")).toHaveCount(0);
});

test("a mood tune opened from the shelf plays the moves the shelf named (the dial at L2, not as written)", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("reharm.versions", JSON.stringify([{ tuneId: "coop-blues", title: "Co-op Blues", level: 2, picks: [], kept: [], moves: 3, savedAt: 1 }])),
  );
  await page.goto("/");
  const next = page.locator("[data-start-card] [data-shelf-next]");
  await expect(next).toContainText("New here:");
  await next.click();
  await expect(page.locator("[data-start-card]")).toHaveCount(0);
  await expect(page.getByRole("radiogroup", { name: "Reharm level" }).getByRole("radio", { checked: true })).toHaveAccessibleName(/^L2 /);
});
