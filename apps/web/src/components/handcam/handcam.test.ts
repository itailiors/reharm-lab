import { describe, expect, it } from "vitest";
import { DEMO_STRIKES } from "./demo";
import { drawOverlay } from "./draw";
import { EXPORT_CAMERA_BAND, EXPORT_W, exportFrame, nextFocus, pickMime } from "./exportLayout";
import { keyPosition, noteToPoint, type Calibration } from "./keyMap";
import { EMPTY_SCENE, MAX_FLASHES_PER_SECOND, strike } from "./scene";
import { describeVoicing, detectEvents, voicing, type HandcamEvent } from "./voiceEvents";

const kinds = (evs: HandcamEvent[]) => evs.map((e) => e.kind);

describe("key map: a MIDI note's place on the camera image", () => {
  const cal: Calibration = { low: { x: 0.1, y: 0.6 }, high: { x: 0.9, y: 0.7 }, lowNote: 36, highNote: 96 };

  it("puts the calibrated keys exactly under the two handles", () => {
    expect(noteToPoint(cal, 36)).toEqual({ x: 0.1, y: 0.6 });
    const top = noteToPoint(cal, 96)!;
    expect(top.x).toBeCloseTo(0.9);
    expect(top.y).toBeCloseTo(0.7);
  });

  it("spaces white keys evenly and puts a black key between its neighbours", () => {
    const x = (n: number) => noteToPoint(cal, n)!.x;
    expect(x(38) - x(36)).toBeCloseTo(x(40) - x(38)); // C→D = D→E
    expect(x(37)).toBeCloseTo((x(36) + x(38)) / 2); // C# halfway
    expect(x(40) - x(36)).toBeCloseTo((x(41) - x(40)) * 2); // E→F is one white key
    expect(keyPosition(48) - keyPosition(36)).toBe(7);
  });

  it("follows a tilted keyboard and ignores keys out of range", () => {
    expect(noteToPoint(cal, 66)!.y).toBeGreaterThan(0.6);
    expect(noteToPoint(cal, 35)).toBeNull();
    expect(noteToPoint(cal, 97)).toBeNull();
  });
});

describe("voice-leading events between two strikes", () => {
  const Dm7 = voicing([50, 53, 57, 60]); // D F A C
  const G7 = voicing([43, 53, 59]); // G | F B
  const Db7 = voicing([37, 53, 59]); // Db | F Cb
  const Cmaj7 = voicing([36, 52, 59]); // C | E B

  it("Dm7 → G7: C falls to B (7→3) and F stays as the new 7th (3→7)", () => {
    const ev = detectEvents(Dm7, G7).filter((e) => e.kind === "guide-tone");
    expect(ev).toContainEqual({ kind: "guide-tone", from: 60, to: 59, fromLabel: "7", toLabel: "3" });
    expect(ev).toContainEqual({ kind: "guide-tone", from: 53, to: 53, fromLabel: "3", toLabel: "7" });
  });

  it("G7 → D♭7 is a tritone sub: the same two keys, their names swapped", () => {
    const ev = detectEvents(G7, Db7);
    expect(ev).toContainEqual({ kind: "tritone-sub", fromRoot: 7, toRoot: 1 });
    expect(ev).toContainEqual({ kind: "guide-tone", from: 53, to: 53, fromLabel: "7", toLabel: "3" });
    expect(ev).toContainEqual({ kind: "guide-tone", from: 59, to: 59, fromLabel: "3", toLabel: "7" });
    expect(kinds(ev)).not.toContain("resolution");
  });

  it("a dominant landing on its tonic, down a 5th or the sub's half step, is a resolution", () => {
    expect(kinds(detectEvents(G7, Cmaj7))).toContain("resolution");
    expect(kinds(detectEvents(Db7, Cmaj7))).toContain("resolution");
    expect(kinds(detectEvents(Dm7, G7))).not.toContain("resolution");
  });

  it("an E triad over a G7 shell is an upper structure, with its ♭9 and 13 as tensions", () => {
    const v = voicing([43, 53, 59, 64, 68, 71]);
    const view = describeVoicing(v);
    expect(view.upper).toEqual({ notes: [64, 68, 71], triad: "E" });
    expect(view.tensions).toEqual([
      { note: 64, label: "13" },
      { note: 68, label: "b9" },
    ]);
    expect(kinds(detectEvents(G7, v))).toEqual(expect.arrayContaining(["chord-change", "upper-structure", "tension"]));
  });

  it("a triad on top of a tonic (G over Cmaj9) is not an upper structure: those belong to dominants", () => {
    expect(describeVoicing(voicing([36, 52, 59, 62, 67])).upper).toBeNull();
  });

  it("restriking the same chord changes nothing (no motion without a musical event)", () => {
    expect(detectEvents(G7, voicing([43, 53, 59]))).toEqual([]);
  });
});

describe("the 9:16 export frame", () => {
  const band = EXPORT_CAMERA_BAND;

  it("zooms a two-octave keyboard to fill the phone's width and keeps it in the camera band", () => {
    const cal: Calibration = { low: { x: 0.3, y: 0.6 }, high: { x: 0.7, y: 0.6 }, lowNote: 48, highNote: 72 };
    const f = exportFrame(cal, 1280, 720);
    const keyL = f.x + 0.3 * f.w;
    const keyR = f.x + 0.7 * f.w;
    expect(keyR - keyL).toBeGreaterThan(EXPORT_W * 0.85); // a margin each side for the end labels
    expect(keyL).toBeGreaterThanOrEqual(0);
    expect(keyR).toBeLessThanOrEqual(EXPORT_W);
    const lineY = f.y + 0.6 * f.h;
    expect(lineY).toBeGreaterThan(band.top);
    expect(lineY).toBeLessThan(band.bottom);
  });

  it("never leaves an empty side, even with the keys at the frame's edge", () => {
    const cal: Calibration = { low: { x: 0.7, y: 0.6 }, high: { x: 0.98, y: 0.6 }, lowNote: 60, highNote: 77 };
    const f = exportFrame(cal, 1280, 720);
    expect(f.x).toBeLessThanOrEqual(0);
    expect(f.x + f.w).toBeGreaterThanOrEqual(EXPORT_W - 0.001);
  });

  it("zooms onto the keys being played and moves only when a strike falls outside them", () => {
    const cal: Calibration = { low: { x: 0.05, y: 0.6 }, high: { x: 0.95, y: 0.6 }, lowNote: 36, highNote: 96 };
    const f1 = nextFocus(null, [43, 53, 59, 64, 68, 71], cal);
    expect(f1.low).toBeLessThanOrEqual(43);
    expect(f1.high).toBeGreaterThanOrEqual(71);
    expect(f1.high - f1.low).toBeLessThan(40); // not the whole 61 keys
    expect(nextFocus(f1, [50, 53, 60, 64], cal)).toBe(f1); // inside: no motion
    expect(nextFocus(f1, [84, 88, 91], cal).high).toBeGreaterThanOrEqual(91);
    const whole = exportFrame(cal, 1280, 720);
    const zoomed = exportFrame(cal, 1280, 720, f1);
    expect(zoomed.w).toBeGreaterThan(whole.w * 1.5);
  });

  it("records MP4 where the browser can, WebM otherwise", () => {
    expect(pickMime((t) => t.startsWith("video/mp4"))?.ext).toBe("mp4");
    expect(pickMime((t) => t === "video/webm")).toEqual({ mime: "video/webm", ext: "webm" });
    expect(pickMime(() => false)).toBeNull();
  });
});

describe("the overlay scene", () => {
  it("plays the demo's ii–V–I with every headline event", () => {
    let s = EMPTY_SCENE;
    const all: string[] = [];
    DEMO_STRIKES.forEach((d, i) => {
      s = strike(s, d.notes, d.velocity, i * 2000);
      all.push(...s.anims.map((a) => a.ev.kind));
    });
    expect(new Set(all)).toEqual(new Set(["chord-change", "guide-tone", "tension", "upper-structure", "tritone-sub", "resolution"]));
    expect(s.now?.chord?.symbol).toBe("Cmaj9");
  });

  it("never flashes more than 3 times in a second, however fast the changes come", () => {
    let s = EMPTY_SCENE;
    let flashes = 0;
    for (let i = 0; i < 12; i++) {
      s = strike(s, DEMO_STRIKES[i % 4].notes, 100, i * 50);
      flashes += s.anims.filter((a) => a.flash).length;
    }
    expect(flashes).toBe(MAX_FLASHES_PER_SECOND);
  });

  it("names a moving guide tone once, on its arc, so the two labels can't collide", () => {
    const texts: string[] = [];
    const ctx = new Proxy({} as Record<string, unknown>, {
      get: (t, k: string) =>
        k in t ? t[k] : k === "fillText" ? (s: string) => texts.push(s) : k === "measureText" ? () => ({ width: 10 }) : () => {},
    }) as unknown as CanvasRenderingContext2D;
    const cal: Calibration = { low: { x: 0.05, y: 0.6 }, high: { x: 0.95, y: 0.6 }, lowNote: 36, highNote: 96 };
    const s = strike(strike(EMPTY_SCENE, [50, 53, 57, 60], 90, 0), [43, 53, 59], 90, 2000); // Dm7 → G7: C falls to B
    const box = { x: 0, y: 0, w: 1280, h: 720 };
    drawOverlay(ctx, s, { cal, frame: box, hud: box, now: 3000, reduced: true });
    expect(texts).toContain("7→3");
    expect(texts).not.toContain("3"); // B's rail stays bare: the arc already says it's the 3rd
    expect(texts).toContain("7"); // F didn't move, so its rail keeps its label
  });

  it("keeps the last chord when a strike names nothing", () => {
    const s = strike(EMPTY_SCENE, [43, 53, 59], 90, 0);
    expect(strike(s, [60, 61], 90, 100)).toBe(s);
  });
});
