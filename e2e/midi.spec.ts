import { expect, installFakeMidi, openTool, test, type FakeMidi } from "./fixtures";

/*
 * MIDI without a keyboard (MVP P0 8, hardware checks): what a browser with no Web MIDI (Safari,
 * Firefox before 108) or one that refuses it (Firefox without its site permission) shows on every
 * page that wants MIDI, and the Harmony Catcher fed by a fake keyboard the way real hands play.
 */

test.describe("no Web MIDI in this browser", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => delete (Navigator.prototype as { requestMIDIAccess?: unknown }).requestMIDIAccess);
  });

  test("every MIDI button says so, and the computer keyboard still plays", async ({ page }) => {
    await page.goto("/?tune=i-got-rhythm");
    const pill = page.getByRole("button", { name: /No MIDI in this browser/ });
    await expect(pill).toBeVisible();
    await expect(pill).toBeDisabled();
    await expect(pill).toHaveAttribute("title", /Chrome or Edge/);

    // the fallback: ⌨ on, a key plays a note into the app (the toggle reports the range it plays)
    const keys = page.getByRole("button", { name: /No MIDI\? Play with your keyboard/ });
    await keys.click();
    await expect(page.getByRole("button", { name: /Keys on/ })).toBeVisible();

    for (const tool of ["Voicings", "Changes"] as const) {
      await page.goto("/?tune=i-got-rhythm");
      await openTool(page, tool);
      await expect(page.getByRole("button", { name: /No MIDI in this browser/ })).toBeDisabled();
    }
    await page.goto("/?tune=i-got-rhythm");
    await openTool(page, "Practice");
    await expect(page.getByText("🎹 No MIDI in this browser")).toBeVisible();
  });

  test("the Coach doesn't offer a Connect MIDI that does nothing", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tablist", { name: "Mode" }).getByRole("tab", { name: "Coach" }).click();
    await expect(page.getByRole("button", { name: /No MIDI in this browser/ })).toBeDisabled();
    await expect(page.getByRole("button", { name: /Connect MIDI/ })).toHaveCount(0);
  });
});

test("MIDI refused by the browser (Firefox without the site permission): the pill says blocked and how", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, "requestMIDIAccess", {
      configurable: true,
      value: () => Promise.reject(new DOMException("WebMIDI requires a site permission add-on to activate", "SecurityError")),
    }),
  );
  await page.goto("/?tune=i-got-rhythm");
  await page.getByRole("button", { name: /Connect MIDI/ }).click();
  const pill = page.getByRole("button", { name: /MIDI blocked by the browser/ });
  await expect(pill).toBeVisible();
  await expect(pill).toHaveAttribute("title", /address bar/);
  await expect(pill).toBeEnabled(); // allow it, then try again
});

test("Harmony Catcher: a tritone sub played hand by hand, under the pedal, with velocity-0 note-offs, is caught", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reharm.catcher", "on"));
  await page.addInitScript(installFakeMidi);
  await page.goto("/?tune=i-got-rhythm");
  // L0: the band plays the chart, so the B9 in bar 2 is the player's own idea
  await page.getByRole("radio", { name: /^L0\b/ }).first().click();
  await page.getByRole("button", { name: /Connect MIDI/ }).click();
  await expect(page.getByRole("button", { name: /MIDI: Fake Keys/ })).toBeVisible();
  await openTool(page, "Practice");
  await expect(page.locator('[title^="Harmony Catcher"]')).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /Play/ }).first().click();

  await page.evaluate(async () => {
    const w = window as unknown as { __fakeMidi: FakeMidi; __reharmPlayer: { currentBeat(): number | null } };
    const send = (b: number[]) => w.__fakeMidi.send(b);
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const at = async (beat: number) => {
      for (let i = 0; i < 4000 && (w.__reharmPlayer.currentBeat() ?? -1) < beat; i++) await sleep(5);
    };
    // bar 2, beat 3 (absolute beat 6): B9 for F7. Left hand B2 B3 first, right hand 80 ms later.
    await at(5.9);
    send([0xb0, 64, 127]);
    for (const n of [47, 59]) send([0x90, n, 70]);
    await sleep(80);
    for (const n of [63, 66, 69, 73]) send([0x90, n, 80]);
    await at(7.7);
    for (const n of [47, 59, 63, 66, 69, 73]) send([0x90, n, 0]); // keys up, pedal still down
    await at(8.6);
    send([0xb0, 64, 0]);
  });
  await expect(page.getByText(/Caught: Tritone sub · bar 2/)).toBeVisible();
});
