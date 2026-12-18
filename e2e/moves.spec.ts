import { referenceTune, scramble } from "@reharm/theory-core";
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

test("a first visit opens on the hero ii–V–I: as written, then the tritone sub, twice, then the dial", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/");
  const card = page.locator("[data-hero-demo]");
  await expect(card).toContainText("Hear one move first");
  // the demo's one-line hint waits while the card is up
  await expect(page.locator('[data-first-run-hint="study"]')).toHaveCount(0);
  await card.getByRole("button", { name: /Hear the tritone sub/ }).click();
  const sounding = card.locator("[data-hero-sounding]");
  await expect(sounding).toHaveAttribute("data-hero-sounding", "original", { timeout: 15_000 });
  await expect(sounding).toHaveAttribute("data-hero-sounding", "reharm", { timeout: 15_000 });
  await expect(card).toContainText("G♭");
  // the demo's own flips don't count as yours: the extra tools wait until it finishes
  expect(await page.evaluate(() => localStorage.getItem("reharm.moreTools"))).toBeNull();
  await expect(card.getByRole("heading")).toHaveText(/half-step in the bass is the tritone sub/, { timeout: 45_000 });
  expect(await page.evaluate(() => [localStorage.getItem("reharm.hero"), localStorage.getItem("reharm.moreTools")])).toEqual(["done", "heard"]);
  // the band stopped and the sheet is back to the whole tune, reharmonized
  await expect(page.getByRole("button", { name: "Reharm", exact: true })).toHaveAttribute("aria-pressed", "true");
  await card.getByRole("button", { name: /Close/ }).click();
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(page.locator("[data-hero-demo]")).toHaveCount(0);
});

test("the hero demo ends cleanly when the dial moves", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("[data-hero-demo]");
  await card.getByRole("button", { name: /Hear the tritone sub/ }).click();
  await expect(card.locator("[data-hero-sounding]")).toHaveAttribute("data-hero-sounding", "original", { timeout: 15_000 });
  await page.getByRole("radiogroup", { name: "Reharm level" }).getByRole("radio", { name: /L3/ }).click();
  await expect(card.getByRole("button", { name: /Hear the tritone sub/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reharm", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("reharm.hero"))).toBeNull();
});

test("a first visit has two tabs, Study and Coach; the other tools wait under More tools, none locked", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: referenceTune.title })).toBeVisible();
  const tabs = page.getByRole("tablist", { name: "Mode" }).getByRole("tab");
  await expect(tabs).toHaveText(["Study", "Coach"]);
  // the heatmap panel joins Study after the first reharm you hear; until then it's a More tools item
  await expect(page.getByRole("button", { name: /Solo over it/ })).toHaveCount(0);
  await page.getByRole("button", { name: /More tools/ }).click();
  const menu = page.getByRole("dialog", { name: "More tools" });
  for (const tool of [/^Practice/, /^Voicings/, /^Changes/, /^Engine X-ray/, /^Solo heatmap/]) await expect(menu.getByRole("button", { name: tool })).toBeVisible();
  await menu.getByRole("button", { name: /^Solo heatmap/ }).click();
  const solo = page.getByRole("button", { name: /Solo over it/ });
  await expect(solo).toHaveAttribute("aria-expanded", "true");
  // once it's on the page, folding it keeps it there
  await solo.click();
  await expect(solo).toHaveAttribute("aria-expanded", "false");
  // a page from More tools shows as a third tab while you're on it
  await page.getByRole("button", { name: /More tools/ }).click();
  await menu.getByRole("button", { name: /^Changes/ }).click();
  await expect(tabs).toHaveText(["Study", "Coach", "Changes"]);
  await expect(page.getByRole("tab", { name: "Changes" })).toHaveAttribute("aria-selected", "true");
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

test("importing a chart offers to add its melody, and opens the melody entry on that tune", async ({ page }) => {
  // an original, made-up chart (no copyrighted songs in the suite)
  const chart = ["Import Test", "Lior Itai", "", "Medium Swing", "C", "", "1r34LbKcu7" + scramble("[T44C^7 |D-7 G7 |C^7 Z"), "", "0", "3"].join("=");
  await page.goto("/");
  await page.getByRole("button", { name: /Setlist \(library/ }).click();
  await page.getByPlaceholder(/Paste an irealb/).fill("irealb://" + encodeURIComponent(chart));
  await page.getByRole("button", { name: "Import", exact: true }).click();
  await expect(page.getByText(/iReal charts carry chords only. Add the melody/)).toBeVisible();
  await page.locator("[data-add-melody-after-import]").click();
  await expect(page.getByRole("heading", { level: 1, name: "Import Test" })).toBeVisible();
  await expect(page.locator("#melody-panel")).toBeVisible();
});

const FILE_XML =`<?xml version="1.0"?><score-partwise><work><work-title>Test head</work-title></work><part-list><score-part id="P1"><part-name>Melody</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><key><fifths>-2</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>D</step><octave>5</octave></pitch><duration>2</duration></note><note><pitch><step>F</step><octave>5</octave></pitch><duration>2</duration></note></measure><measure number="2"><note><pitch><step>B</step><alter>-1</alter><octave>4</octave></pitch><duration>4</duration></note></measure></part></score-partwise>`;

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
  // text that isn't music is refused in plain words, and leaves the earlier file alone
  await page.locator("[data-melody-panel] input[type=file]").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("just some words") });
  await expect(page.getByRole("alert")).toContainText("isn't a MusicXML");
  await page.getByRole("button", { name: "Save melody" }).click();
  await expect(page.getByText("Melody saved on I Got Rhythm: 3 notes.")).toBeVisible();
});

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const PDF = Buffer.from(
  "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R 4 0 R]/Count 2>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 100]>>endobj\n4 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 100]>>endobj\ntrailer<</Root 1 0 R/Size 5>>\n%%EOF",
);

test("a PDF opens one page at a time beside the note boxes; a photo does too", async ({ page }) => {
  await page.goto("/?tune=i-got-rhythm&level=2");
  await expect(page.getByRole("heading", { level: 1, name: "I Got Rhythm" })).toBeVisible();
  await page.locator("[data-add-melody]").click();
  const input = page.locator("[data-melody-panel] input[type=file]");
  await input.setInputFiles({ name: "fakebook.pdf", mimeType: "application/pdf", buffer: PDF });
  const score = page.locator("[data-score-page]");
  await expect(score.getByText(/of 2$/)).toBeVisible();
  await expect(score.getByRole("img", { name: "Page 1 of fakebook.pdf" })).toBeVisible();
  await score.getByRole("button", { name: "Next page" }).click();
  await expect(score.getByRole("img", { name: "Page 2 of fakebook.pdf" })).toBeVisible();
  await expect(score.getByRole("button", { name: "Next page" })).toBeDisabled();
  // the entry box is open next to it
  await expect(page.getByRole("textbox", { name: "The melody" })).toBeVisible();
  // the page can be read for notes on the device (the read itself downloads a model: not run in CI)
  await expect(score.locator("[data-read-notes]")).toBeEnabled();
  // frame one line: only that part is shown, the frame is remembered for this page, and "Whole page" lets go of it
  await score.getByRole("button", { name: /Frame a line/ }).click();
  const overlay = score.locator("[data-crop-overlay]");
  const r = (await overlay.boundingBox())!;
  await page.mouse.move(r.x + r.width * 0.1, r.y + r.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width * 0.6, r.y + r.height * 0.5, { steps: 4 });
  await page.mouse.up();
  const view = score.locator("[data-crop-view]");
  await expect(view).toBeVisible();
  const frame = JSON.parse((await page.evaluate(() => Object.entries(localStorage).find(([k]) => k.startsWith("reharm.pageCrop:"))?.[1])) ?? "null");
  expect(frame.w).toBeCloseTo(0.5, 1);
  await score.getByRole("button", { name: "Previous page" }).click(); // another page has its own (no) frame
  await expect(view).toHaveCount(0);
  await score.getByRole("button", { name: "Next page" }).click();
  await expect(view).toBeVisible();
  await score.getByRole("button", { name: "Whole page" }).click();
  await expect(view).toHaveCount(0);
  await score.getByRole("button", { name: "Close page" }).click();
  await expect(score).toHaveCount(0);

  await input.setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: PNG });
  await expect(score.getByRole("img", { name: "Photo photo.png" })).toBeVisible();
  await score.getByRole("button", { name: /turn/ }).click();
  await expect(score.getByRole("alert")).toHaveCount(0);
});
