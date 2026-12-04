import { referenceTune } from "@reharm/theory-core";
import { expect, test } from "./fixtures";

// a fresh browser: Study shows one move at a time
test.use({ allMoves: false });

const tricks = (page: import("@playwright/test").Page) => page.getByRole("complementary").filter({ has: page.getByRole("heading", { name: /Reharm & tricks/i }) });

test("Study shows one move at a time; ‹ › and the arrow keys step, and Show all lists them", async ({ page }) => {
  await page.goto("/?level=2");
  await expect(page.getByRole("heading", { level: 1, name: referenceTune.title })).toBeVisible();
  const panel = tricks(page);
  const pager = panel.getByRole("navigation", { name: "Moves" });
  const cards = panel.locator("[data-move-id]");
  await expect(cards).toHaveCount(1);
  const label = pager.locator("[aria-live]");
  await expect(label).toHaveText(/^Move 1 of (\d+)$/);
  const total = Number((await label.textContent())!.match(/of (\d+)/)![1]);
  expect(total).toBeGreaterThan(1);
  await expect(pager.getByRole("button", { name: /^Previous move/ })).toBeDisabled();

  const first = await cards.first().getAttribute("data-move-id");
  await pager.getByRole("button", { name: /^Next move/ }).click();
  await expect(label).toHaveText(`Move 2 of ${total}`);
  await expect(cards).toHaveCount(1);
  expect(await cards.first().getAttribute("data-move-id")).not.toBe(first);

  await page.keyboard.press("ArrowLeft");
  await expect(label).toHaveText(`Move 1 of ${total}`);
  expect(await cards.first().getAttribute("data-move-id")).toBe(first);

  await pager.getByRole("button", { name: "Show all" }).click();
  await expect(cards).toHaveCount(total);
  await pager.getByRole("button", { name: "One at a time" }).click();
  await expect(cards).toHaveCount(1);
});

test("a tune with no melody: the lead sheet offers to add one, and a saved melody stays in the browser (no API)", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm&level=2");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await page.locator("[data-add-melody]").click();
  await page.getByText("Know the tune? Play it in or type it").click();
  const box = page.getByRole("textbox", { name: "The melody" });
  await expect(box).toBeVisible();
  await box.fill("| r D5 F5 D5 | Bb4:2 C5:2 |");
  await expect(page.getByText(/^5 notes · part of the 32 bars/)).toBeVisible();
  await box.fill("| r D5 F5 D5 | Bb4:2 H5 |");
  await expect(page.getByRole("alert")).toContainText("couldn't read “H5”");
  await expect(page.getByRole("button", { name: "Save melody" })).toBeDisabled();
  await box.fill("| r D5 F5 D5 | Bb4:2 C5:2 |");
  await page.getByRole("button", { name: "Save melody" }).click();
  await expect(page.getByText("Melody saved on I Got Rhythm: 5 notes.")).toBeVisible();
  // it survives a reload, and the lead sheet now says only part of it is in
  await page.reload();
  await expect(page.getByText(/only part of it is entered/)).toBeVisible();
});

const FILE_XML = `<?xml version="1.0"?><score-partwise><work><work-title>Test head</work-title></work><part-list><score-part id="P1"><part-name>Melody</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><key><fifths>-2</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>D</step><octave>5</octave></pitch><duration>2</duration></note><note><pitch><step>F</step><octave>5</octave></pitch><duration>2</duration></note></measure><measure number="2"><note><pitch><step>B</step><alter>-1</alter><octave>4</octave></pitch><duration>4</duration></note></measure></part></score-partwise>`;

test("a MusicXML file: choose it, see it on the staff against the chords, then save", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm&level=2");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await page.locator("[data-add-melody]").click();
  // the file is the first thing the panel offers, with where to find one
  await expect(page.getByRole("button", { name: /Choose a melody file/ })).toBeVisible();
  await expect(page.getByText(/I Got Rhythm MusicXML/)).toBeVisible();
  await page.locator("[data-melody-panel] input[type=file]").setInputFiles({ name: "head.musicxml", mimeType: "application/xml", buffer: Buffer.from(FILE_XML) });
  await expect(page.getByText("“Test head”")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "The file has 2 bars and this chart has 32" })).toBeVisible();
  await expect(page.locator("[data-melody-preview] svg").first()).toBeVisible();
  await expect(page.getByText(/^3 notes · part of the 32 bars/)).toBeVisible();
  // a picture is refused in plain words, and leaves the earlier file alone
  await page.locator("[data-melody-panel] input[type=file]").setInputFiles({ name: "page.png", mimeType: "image/png", buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]) });
  await expect(page.getByRole("alert")).toContainText("picture");
  await page.getByRole("button", { name: "Save melody" }).click();
  await expect(page.getByText("Melody saved on I Got Rhythm: 3 notes.")).toBeVisible();
});
