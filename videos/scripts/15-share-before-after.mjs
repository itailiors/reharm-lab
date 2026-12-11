// Clip 15: the share clip for r/jazzpiano and Shorts (v1-focus item 8). A first visit's hero demo:
// Co-op Blues bars 9-11 as written, then with the tritone sub, twice. The captions follow the band's
// own passes (the card's `data-hero-sounding`), so they stay in time with the sound.
//
// With sound: run headed and record the screen (OBS, window capture); the captions are drawn into the
// page, so they are in the recording.   HEADED=1 node videos/scripts/15-share-before-after.mjs
// Vertical for Shorts/Reels (9:16 phone layout):   VERTICAL=1 node videos/scripts/15-share-before-after.mjs
// Without HEADED the clip is silent (Playwright records no audio), like the others.
import { clip, PHONE } from "./lib.mjs";

const vertical = !!process.env.VERTICAL;
const name = vertical ? "15-share-before-after-vertical" : "15-share-before-after";

await clip(name, { device: vertical ? PHONE : undefined, headed: !!process.env.HEADED }, async (page, h) => {
  const card = page.locator("[data-hero-demo]");
  await card.waitFor();
  await h.caption("A ii–V–I, the way the chart is written", 2200);
  await h.click(card.getByRole("button", { name: /Hear the tritone sub/ }));

  const CAPTIONS = {
    original: "As written: the bass lands on the V",
    reharm: "Tritone sub: the bass slides down a half step",
  };
  let last = "";
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    const sounding = (await card.locator("[data-hero-sounding]").getAttribute("data-hero-sounding")) ?? "";
    if (sounding && sounding !== last) {
      last = sounding;
      await h.caption(CAPTIONS[sounding]);
    }
    // the run is over once the card's heading says so
    if (await card.getByRole("heading", { name: /tritone sub\./ }).count()) break;
    await h.wait(120);
  }
  if (Date.now() >= deadline) throw new Error("the hero demo never finished");
  await h.caption("Same guide tones, new root. Drag the dial to hear it across a whole tune.", 3200);
});
