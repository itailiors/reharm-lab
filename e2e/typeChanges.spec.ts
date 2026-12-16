import { expect, test } from "./fixtures";

// a returning visit (the hero demo already ran) opens on the start card
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reharm.hero", "done"));
});

test("type the changes on the start card: the line reads the chart, a bad chord names its bar, and Open it puts the tune on the stand", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("[data-start-card]");
  await expect(card).toBeVisible();
  await card.locator("[data-start-type]").click();

  const form = card.locator("[data-type-changes]");
  const open = form.getByRole("button", { name: "Open it" });
  await expect(open).toBeDisabled();
  await form.getByRole("textbox", { name: "Tune title" }).fill("Typed Test Tune");
  const chords = form.getByRole("textbox", { name: "Chords" });

  await chords.fill("Am7 | Dm7 | Hm7 |");
  await expect(form.locator("[data-type-reading=bad]")).toContainText("bar 3: “Hm7”");
  await expect(open).toBeDisabled();

  // original, made-up changes
  await chords.fill("Am7 | Dm7 | G7 | Cmaj7 C7 | Fmaj7 | Bm7b5 E7(b9) | Am7 | % |");
  await expect(form.locator("[data-type-reading=ok]")).toHaveText("8 bars in A minor");
  await open.click();

  await expect(page.getByRole("heading", { level: 1, name: "Typed Test Tune" })).toBeVisible();
  await expect(card).toHaveCount(0);

  // the address bar follows the stand (debounced), and the tune stays in this browser: a reload brings it back
  await expect(page).toHaveURL(/[?&]tune=typed-typed-test-tune\b/);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Typed Test Tune" })).toBeVisible();
});
