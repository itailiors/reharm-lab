import { expect, test } from "./fixtures";

// a returning visit (the hero demo already ran) opens on the start card
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reharm.hero", "done"));
});

test("type the changes on the start card: the line reads the chart, a bad chord names its bar, and Open it puts the tune on the stand", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("[data-start-card]");
  await expect(card).toBeVisible();
  await card.locator("[data-bring=type]").click();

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

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test("Bring a tune: every way in is one tap from the start card, and the setlist drawer's photo opens beside the box", async ({ page }) => {
  // a public-domain tune left on the stand (the original that opens by default takes no melody)
  await page.goto("/?tune=i-got-rhythm");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await page.goto("/");
  const card = page.locator("[data-start-card]");
  const bring = card.locator("[data-bring-a-tune]");
  for (const way of ["ireal", "page", "type", "melody"]) await expect(bring.locator(`[data-bring=${way}]`)).toBeVisible();
  await expect(bring.locator("[data-bring=melody]")).toHaveText("🎵 Add the melody to I Got Rhythm");

  // a photo straight from the start card: the page opens beside the typed box (the demo has no reader: copy only)
  await bring.locator("input[type=file]").setInputFiles({ name: "chart.png", mimeType: "image/png", buffer: PNG });
  await expect(card.locator("[data-score-page]").getByRole("img", { name: "Photo chart.png" })).toBeVisible();
  await expect(card.locator("[data-type-changes]")).toBeVisible();
  await card.getByRole("button", { name: "Never mind" }).click();

  // the melody chip opens the melody entry for the tune on the stand
  await bring.locator("[data-bring=melody]").click();
  await expect(card).toHaveCount(0);
  await expect(page.locator("[data-melody-panel]")).toBeVisible();

  // the setlist drawer offers the same ways; a photo there opens the start card on it, and while the
  // box is open with typing in it, the drawer's "Type the changes" keeps what was typed
  await page.getByRole("button", { name: /Setlist \(library/ }).click();
  await page.locator("[data-drawer-bring] [data-bring=type]").click();
  await card.getByRole("textbox", { name: "Tune title" }).fill("Half Typed");
  await page.getByRole("button", { name: /Setlist \(library/ }).click();
  await page.locator("[data-drawer-bring] [data-bring=type]").click();
  await expect(card.getByRole("textbox", { name: "Tune title" })).toHaveValue("Half Typed");
  await page.getByRole("button", { name: /Setlist \(library/ }).click();
  const drawer = page.locator("[data-drawer-bring]");
  await drawer.locator("input[type=file]").setInputFiles({ name: "drawer.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(card.locator("[data-score-page]").getByRole("img", { name: "Photo drawer.png" })).toBeVisible();
});
