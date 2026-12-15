import { expect, test } from "./fixtures";

test("a mood tune: the labelled mood row starts on 'as written', and a pick marks the changed chords", async ({ page }) => {
  await page.goto("/?tune=mood-jingle-bells");
  await expect(page.getByRole("heading", { level: 1, name: "Jingle Bells" })).toBeVisible();
  const row = page.getByRole("group", { name: /Hear it in another mood/ });
  await expect(row).toBeVisible();
  for (const id of ["sad", "dreamy", "spooky", "jazz", "bittersweet", "neosoul"]) await expect(row.locator(`[data-mood=${id}]`)).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-mood-changed]")).toHaveCount(0);
  await row.locator("[data-mood=sad]").click();
  await expect(row.locator("[data-mood=sad]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/chords changed, underlined in red/)).toBeVisible();
  expect(await page.locator("[data-mood-changed]").count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Back to as written" }).click();
  await expect(page.locator("[data-mood-changed]")).toHaveCount(0);
});

test("a mood link's ▶ card names the mood, not 'as written'", async ({ page }) => {
  await page.goto("/?tune=mood-jingle-bells&mood=sad&play=1");
  const card = page.getByRole("dialog");
  await expect(card).toContainText("Sad · in C");
  await expect(card).not.toContainText("As written");
});

test("a standard has no mood row", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await expect(page.getByRole("group", { name: /Hear it in another mood/ })).toHaveCount(0);
});

test("the pick-a-tune page: 12 tunes, chords first, melody on request, a link into the app", async ({ page }) => {
  await page.goto("/moods/#jingle-bells/spooky");
  await expect(page.getByRole("heading", { level: 1, name: "Same tune, new mood" })).toBeVisible();
  await expect(page.locator("article")).toHaveCount(12);
  const card = page.locator("[data-mood-tune=jingle-bells]");
  await expect(card.locator("[data-mood=spooky]")).toHaveAttribute("aria-pressed", "true");
  await card.getByRole("button", { name: "Show melody" }).click();
  await expect(card.getByRole("button", { name: "Hide melody" })).toBeVisible();
  await expect(card.getByRole("link", { name: /Play it in Reharm Lab/ })).toHaveAttribute("href", /tune=mood-jingle-bells&mood=spooky/);
});
