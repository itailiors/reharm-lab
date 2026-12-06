import { chroma, isMinorQ, resolvesDownFifth, sortedHarmony, symbol, type ChordEvent, type ReharmMove, type TimePos, type Tune } from "@reharm/theory-core";
import { readItem, writeItem } from "../storage";
import type { DeepLink } from "../deepLink";

/*
 * The hero demo (v1-focus item 3): a first visit hears one ii–V–I as written, then with the
 * tritone sub, back and forth, before touching anything. On Co-op Blues that's bars 9–11,
 * Gm7 | C7 | F6 → Gm7 | G♭7 | F6: the bass slides G–G♭–F. Nothing here picks a note; the
 * move is the engine's own (rule dominant.tritoneSub), found in its accepted list.
 */

export interface HeroDemo {
  move: ReharmMove;
  /** The ii, the V the move replaces, and the I it lands on, as written. */
  ii: ChordEvent;
  v: ChordEvent;
  target: ChordEvent;
  /** The sub as the move plays it. */
  sub: ChordEvent;
}

/**
 * The tune's hero ii–V–I: the first accepted tritone sub whose V is preceded by its ii (a minor
 * 7th a fifth above) and resolves to the tonic. null when the tune has none.
 */
export function findHeroMove(tune: Tune, accepted: readonly ReharmMove[]): HeroDemo | null {
  const chords = sortedHarmony(tune);
  for (const move of accepted) {
    if (move.ruleId !== "dominant.tritoneSub" || move.replaces.length !== 1 || move.chords.length !== 1) continue;
    const i = chords.findIndex((c) => c.id === move.replaces[0]);
    const [ii, v, target] = [chords[i - 1], chords[i], chords[i + 1]];
    if (!ii || !v || !target) continue;
    if (!isMinorQ(ii.quality) || !resolvesDownFifth(ii, v)) continue;
    if (chroma(target.root) !== chroma(tune.key.tonic)) continue;
    return { move, ii, v, target, sub: move.chords[0] };
  }
  return null;
}

/** What the card says while each pass plays: the chord in the V's place, and the bass under ii–V–I. */
export function heroLabels(h: HeroDemo) {
  return {
    original: symbol(h.v),
    reharm: symbol(h.sub),
    bassOriginal: [h.ii.root, h.v.root, h.target.root],
    bassReharm: [h.ii.root, h.sub.root, h.target.root],
  };
}

/** Original, reharm, original, reharm: two rounds of A/B. */
export const HERO_PASSES = ["original", "reharm", "original", "reharm"] as const;
export type HeroView = (typeof HERO_PASSES)[number];

/** Where the demo is: which pass is sounding. `pass === HERO_PASSES.length` means it has finished. */
export interface HeroRun {
  pass: number;
}

/**
 * One step of the A/B on the audio clock (driven by the band's own beat positions, which arrive
 * through Tone.Draw). On the loop's last beat the next pass's chords are swapped in, so they land
 * on the next downbeat: `next` says which view to show, or "done" after the last pass.
 */
export function heroStep(run: HeroRun, pos: TimePos, loop: { endBar: number }, beatsPerBar: number): { run: HeroRun; next: HeroView | "done" | null } {
  if (pos.bar !== loop.endBar || pos.beat !== beatsPerBar) return { run, next: null };
  const pass = run.pass + 1;
  return { run: { pass }, next: pass >= HERO_PASSES.length ? "done" : HERO_PASSES[pass] };
}

const KEY = "reharm.hero";

/** The hero card shows once per browser: until you've heard it through or dismissed it. */
export const heroDone = () => readItem(KEY) === "done";
export const markHeroDone = () => writeItem(KEY, "done");

/**
 * A shared or deliberate link opens on what it names, not the demo. The app's own address bar
 * (just `?tune=…&level=…` for the reference tune) doesn't count: a first visitor who reloads
 * still gets the demo.
 */
export function linkSkipsHero(link: DeepLink | null, referenceId: string): boolean {
  if (!link) return false;
  return link.play || !!link.move || !!link.key || link.picks.length > 0 || link.keep.length > 0 || (!!link.tune && link.tune !== referenceId);
}
