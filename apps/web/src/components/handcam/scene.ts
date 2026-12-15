import { describeVoicing, detectEvents, voicing, type HandcamEvent, type Voicing, type VoicingView } from "./voiceEvents";

/**
 * The overlay's state: the strike on the keys now, the one before it, and the animations its
 * events started. It changes only on a strike (motion only on musical events); between strikes
 * the drawing is still.
 */
export interface Anim {
  ev: HandcamEvent;
  t0: number;
  /** 0–1, how hard the strike was: a tension's shake grows with it. */
  force: number;
  /** This event may flash (a white hit or the mint frame): false once 3 flashes fell in the last second. */
  flash: boolean;
}
export interface Scene {
  now: Voicing | null;
  prev: Voicing | null;
  view: VoicingView;
  anims: Anim[];
  /** When the current strike landed (ms, performance clock). */
  t0: number;
  /** Recent flash times, for the 3-a-second cap. */
  flashes: number[];
}

export const EMPTY_SCENE: Scene = { now: null, prev: null, view: { guides: [], tensions: [], upper: null }, anims: [], t0: 0, flashes: [] };

/** At most this many flashes in any second (photosensitivity guidance). */
export const MAX_FLASHES_PER_SECOND = 3;
const FLASHY = new Set<HandcamEvent["kind"]>(["chord-change", "upper-structure", "resolution"]);

/** A new strike: what it reads as, and which animations it starts. A strike with no chord name keeps the last chord. */
export function strike(scene: Scene, notes: readonly number[], velocity: number, now: number): Scene {
  const next = voicing(notes);
  if (!next.chord) return scene;
  const events = detectEvents(scene.now, next);
  const flashes = scene.flashes.filter((t) => now - t < 1000);
  const anims = events.map((ev) => {
    const flash = FLASHY.has(ev.kind) && flashes.length < MAX_FLASHES_PER_SECOND;
    if (flash) flashes.push(now);
    return { ev, t0: now, force: Math.min(1, Math.max(0, velocity / 127)), flash };
  });
  return { now: next, prev: scene.now, view: describeVoicing(next), anims, t0: now, flashes };
}
