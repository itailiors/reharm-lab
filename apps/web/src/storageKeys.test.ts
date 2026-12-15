/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/*
 * Every localStorage key the app reads or writes, pinned. These keys hold a player's settings,
 * lesson progress and mixer between visits: renaming one silently resets it for everyone. If this
 * test fails, a key changed: put it back, or (deliberately) add a migration and update the list.
 */
const KEYS = [
  "reharm.bandStyle",
  "reharm.bandTone",
  "reharm.catcher",
  "reharm.changes",
  "reharm.channelVolumes",
  "reharm.countIn",
  "reharm.explain",
  "reharm.handcam", // Harmonic X-Ray keyboard calibration
  "reharm.hero",
  "reharm.improvOctaves",
  "reharm.improvView",
  "reharm.key:", // + tune id: the key each tune was last in
  "reharm.lessons",
  "reharm.line.hintSeen",
  "reharm.line.shown",
  "reharm.line.tourDone",
  "reharm.masterVolume",
  "reharm.midiMonitor",
  "reharm.mixer",
  "reharm.mode",
  "reharm.moreTools",
  "reharm.pageCrop:", // + file name, size, page, turn: the frame round one line on a melody page
  "reharm.panelOpens",
  "reharm.pedal",
  "reharm.qwerty",
  "reharm.reveal.", // + panel name (useRevealState)
  "reharm.reveal.hint.", // + tip name: a dismissed tip
  "reharm.swing",
  "reharm.theme",
  "reharm.tune",
  "reharm.tune.title",
  "reharm.versions",
  "reharm.voicingStyle",
  "reharm.voicings",
  "reharm:v1:history", // Reharm Daily's own key, read only
];

const SRC = fileURLToPath(new URL(".", import.meta.url));
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

describe("localStorage keys", () => {
  it("are exactly the pinned list (a renamed key would reset every player's setting)", () => {
    const found = new Set<string>();
    for (const f of sources(SRC)) for (const m of readFileSync(f, "utf8").matchAll(/["`](reharm[.:][A-Za-z0-9_.:-]*)/g)) found.add(m[1]);
    expect([...found].sort()).toEqual([...KEYS].sort());
  });
});
