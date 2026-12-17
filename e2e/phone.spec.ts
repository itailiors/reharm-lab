import type { Page } from "@playwright/test";
import { referenceTune } from "@reharm/theory-core";
import { expect, openTool, test } from "./fixtures";

/**
 * The phone pass (Duet item 11), on the mobile project only: every tap target is at least 44 px
 * (chips inside a sentence excepted, WCAG 2.5.8), and the voicing keyboard is two octaves of
 * full-size keys that scroll to the shape.
 */

/** Visible buttons, tabs, radios, selects and sliders under 44 px in either direction, by name. */
const smallTargets = (page: Page) =>
  page.evaluate(() => {
    const sel = 'button, a[href], [role="button"], [role="radio"], [role="tab"], input:not([type=hidden]), select, summary';
    return [...document.querySelectorAll<HTMLElement>(sel)]
      .filter((el) => !el.matches("[data-chip], [data-circle-key], input[type=checkbox], input[type=radio]") && !el.closest("[aria-hidden=true], [inert]"))
      .filter((el) => getComputedStyle(el).visibility !== "hidden")
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5))
      .map(({ el, r }) => `${Math.round(r.width)}x${Math.round(r.height)} ${(el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40)}`);
  });

test("every tap target on the start card, Study and Voicings is at least 44 px", async ({ page }) => {
  // a returning visit (the hero demo already ran) opens on the start card
  await page.addInitScript(() => localStorage.setItem("reharm.hero", "done"));
  await page.goto("/");
  await expect(page.locator("[data-start-card]")).toBeVisible();
  expect(await smallTargets(page)).toEqual([]);

  await page.goto("/?level=0");
  await expect(page.getByRole("heading", { level: 1, name: referenceTune.title })).toBeVisible();
  await page.locator("[data-chord-target]").first().click();
  await expect(page.locator("[data-voicing-dock]")).toBeVisible();
  expect(await smallTargets(page)).toEqual([]);

  await openTool(page, "Voicings");
  await expect(page.locator("[data-scroll-keys]")).toBeVisible();
  expect(await smallTargets(page)).toEqual([]);
});

/** How many of the shape's keys are drawn, and how many of them sit outside the visible strip. */
const shapeFit = (page: Page) =>
  page.locator("[data-scroll-keys]").evaluate((box) => {
    const b = box.getBoundingClientRect();
    const shape = [...box.querySelectorAll("[data-target]")].map((k) => ({ midi: Number(k.getAttribute("data-midi")), r: k.getBoundingClientRect() }));
    const out = shape.filter(({ r }) => r.left < b.left - 1 || r.right > b.right + 1).map(({ midi }) => midi);
    return { notes: shape.map(({ midi }) => midi).sort((x, y) => x - y), out };
  });

test("Voicings: the docked keys hold the whole shape in view; a shape too wide for the strip lets only its bass go", async ({ page }) => {
  await page.goto("/");
  await openTool(page, "Voicings");
  await expect(page.locator("[data-scroll-keys]")).toBeVisible();
  const shell = await shapeFit(page);
  expect(shell.notes.length).toBeGreaterThanOrEqual(3);
  expect(shell.out).toEqual([]);

  await page.locator("button").filter({ hasText: /^Drop 2$/ }).click();
  await expect.poll(async () => (await shapeFit(page)).notes.length).toBeGreaterThanOrEqual(4);
  await page.waitForTimeout(600); // the strip glides to the new shape
  const drop2 = await shapeFit(page);
  expect(drop2.out.filter((m) => m !== drop2.notes[0])).toEqual([]);
});

test("the voicing dock: two octaves of keys that scroll, with the whole shape in view", async ({ page }) => {
  await page.goto("/?level=0");
  await page.locator("[data-chord-target]").first().click();
  const keys = page.locator("[data-voicing-dock] [data-scroll-keys]");
  await expect(keys).toBeVisible();
  const [low, high] = (await keys.getAttribute("data-scroll-keys"))!.split("-").map(Number);
  expect(high - low + 1).toBeGreaterThanOrEqual(24);
  const fit = await keys.evaluate((box) => {
    const b = box.getBoundingClientRect();
    const labels = [...box.querySelectorAll("[data-key-label]")].map((t) => t.getBoundingClientRect());
    return {
      scrolls: box.scrollWidth > box.clientWidth,
      labels: labels.length,
      inView: labels.every((r) => r.left >= b.left - 1 && r.right <= b.right + 1),
    };
  });
  expect(fit.scrolls).toBe(true);
  expect(fit.labels).toBeGreaterThanOrEqual(3);
  expect(fit.inView).toBe(true);
});
