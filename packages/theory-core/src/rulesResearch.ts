/**
 * The research pack: gospel and Barry Harris moves from `reharm-research/` that the standard
 * rule set lacked. Each rule records its source quality (`provenance`), and every melody breaker
 * the report names is a `MelodyGate`, so a breaker rejects the move through the engine's one
 * filter. Everything is interval-relative to the chord it works on, so it holds in all keys.
 * The words come from the lessons (`learn/lessons/rules.ts`), fed by `facts.learn`.
 */
import { chordTones, guideTones, isMajorQ, resolvesDownFifth, symbol } from "./chords";
import type { FirstInversionTonicLearn, GospelWalkUpLearn, SixDiminishedLearn, SusDominantLearn, SusTwoFiveLearn } from "./learn/facts";
import { chroma, mod, pitchClass, prettySymbol, transpose } from "./pitch";
import { dimTones, distribute, mk, splitBeats, tidy, type MelodyGate, type NewChord, type Rule } from "./ruleKit";
import { eventSpan, melodyIn } from "./time";
import type { ChordEvent, Provenance } from "./types";
import { nearestMotion } from "./voiceLeading";

/** Semitones from a up to b (0–11). */
const up = (a: { root: string }, b: { root: string }) => mod(chroma(b.root) - chroma(a.root), 12);

const ps = (c: NewChord | ChordEvent) => prettySymbol(symbol(c));

/** A plain chord a rule may rework: no slash bass and no display override already on it. */
const plain = (c?: ChordEvent): c is ChordEvent => !!c && !c.display && !c.bass;

/** The chart's tonic chord: tonic function when analysed, else the key's own root. */
const isTonic = (c: ChordEvent, key: { tonic: string }) => (c.analysis ? c.analysis.func === "T" : chroma(c.root) === chroma(key.tonic));

/** A chord's 3rd (major or minor), or undefined for a sus chord. */
const thirdOf = (c: ChordEvent) => chordTones(c).filter((t) => t.degree === "3" || t.degree === "b3");

const keepShape = (c: ChordEvent, beats: number): NewChord => ({
  root: c.root,
  quality: c.quality,
  extensions: c.extensions,
  alterations: c.alterations,
  beats,
  ...(c.analysis ? { analysis: c.analysis } : {}),
});

// ── Sus dominant: V7 → V9sus4 (= IV/V) ──────────────────────────────────────
const SUS_BREAKERS = [1, 4, 6, 8, 11]; // ♭9, 3rd, ♯11, ♭13, major 7 over the sus chord's root
const SUS_REASON = "fights the sus chord: it lands a half step from its root, 4th, 5th or ♭7";

const susProvenance: Provenance = {
  evidence: "verified",
  attribution: "tradition",
  sources: ["PianoWithJonny, Amazing Grace gospel lesson (V9sus4)", "PianoWithJonny, Shaun Martin: Yellow Jacket (V7sus4)"],
};

export const susDominant: Rule = {
  id: "gospel.susDominant",
  name: "Sus dominant",
  provenance: susProvenance,
  pedagogy: {
    formula: "V7 → V9sus4 (= IV/V) → I",
    whenToUse: "A V7 resolving down a fifth for two beats or more.",
    whyItWorks: "The 4th replaces the dominant's 3rd, so the leading tone is held back and the whole span leans into the resolution.",
    bandstandCue: "Play the major triad a whole step below the dominant's root over the dominant's bass.",
  },
  propose({ chord, next }) {
    if (chord.quality !== "7" || !plain(chord) || chord.alterations.length || !next || chord.beats < 2) return null;
    if (!resolvesDownFifth(chord, next)) return null;
    const [third] = thirdOf(next);
    if (!third) return null;
    const top = tidy(transpose(chord.root, "b7"));
    const display = `${top}/${chord.root}`;
    const sus: NewChord = { ...mk(chord.root, "7sus4", chord.beats, ["9"]), display };
    const fourth = tidy(transpose(chord.root, "4"));
    const learn: SusDominantLearn = {
      original: ps(chord),
      sus: display,
      target: ps(next),
      root: chord.root,
      targetRoot: next.root,
      triad: [top, tidy(transpose(top, "3")), tidy(transpose(top, "5"))],
      fourth,
      third: guideTones(chord)[0].note,
      hold: nearestMotion(fourth, chordTones(next).filter((t) => t.degree === "1")),
      fall: nearestMotion(top, [third]),
    };
    return {
      title: "Sus dominant (V9sus4)",
      level: 1,
      category: "gospel",
      styleTags: ["gospel", "neo-soul", "modal"],
      chords: [sus],
      provenance: susProvenance,
      melodyGates: [{ chord: 0, root: chord.root, avoid: SUS_BREAKERS, reason: SUS_REASON }],
      facts: { variant: "V", original: ps(chord), sus: display, target: ps(next), learn },
    };
  },
};

// ── ii–V folded into one sus chord ──────────────────────────────────────────
const susTwoFiveProvenance: Provenance = {
  evidence: "snippet",
  attribution: "player",
  sources: ["Herbie Hancock, Maiden Voyage (Am7/D; Wikipedia, JazzAdvice snippets, not re-verified)"],
};

export const susTwoFive: Rule = {
  id: "modal.susTwoFive",
  name: "ii–V as one sus chord",
  provenance: susTwoFiveProvenance,
  pedagogy: {
    formula: "ii7 V7 → iim7/V → I",
    whenToUse: "A ii–V into a major chord that lasts a bar or more.",
    whyItWorks: "The ii7 chord over the V's bass holds the same four notes as the V's sus chord, so one chord carries the whole ii–V.",
    bandstandCue: "Play the ii7 chord over the V's bass note and hold it for the whole ii–V.",
  },
  propose({ chord, next, afterNext }) {
    if (chord.quality !== "m7" || !plain(chord) || next?.quality !== "7" || !plain(next) || next.alterations.length) return null;
    if (!afterNext || !isMajorQ(afterNext.quality) || !resolvesDownFifth(chord, next) || !resolvesDownFifth(next, afterNext)) return null;
    const display = `${chord.root}m7/${next.root}`;
    const sus: NewChord = { ...mk(next.root, "7sus4", chord.beats + next.beats, ["9"]), display };
    const [third] = thirdOf(afterNext);
    const iiTones = ["b3", "5", "b7"].map((d) => tidy(transpose(chord.root, d)));
    const learn: SusTwoFiveLearn = {
      ii: ps(chord),
      V: ps(next),
      sus: display,
      target: ps(afterNext),
      iiRoot: chord.root,
      VRoot: next.root,
      targetRoot: afterNext.root,
      iiGrip: [iiTones[0], iiTones[1], iiTones[2]],
      third: guideTones(next)[0].note,
      hold: nearestMotion(iiTones[2], chordTones(afterNext).filter((t) => t.degree === "1")),
      fall: nearestMotion(iiTones[0], [third]),
    };
    return {
      replaceCount: 2,
      title: "ii–V as one sus chord",
      level: 2,
      category: "modal",
      styleTags: ["hancock", "modal", "gospel"],
      chords: [sus],
      provenance: susTwoFiveProvenance,
      melodyGates: [{ chord: 0, root: next.root, avoid: SUS_BREAKERS, reason: SUS_REASON }],
      facts: { variant: "ii-V", original: [ps(chord), ps(next)], sus: display, target: ps(afterNext), learn },
    };
  },
};

// ── First-inversion tonic beside IV: I → I/3 ────────────────────────────────
const firstInversionProvenance: Provenance = {
  evidence: "verified",
  attribution: "player",
  sources: ["Shaun Martin, The Yellow Jacket (PianoWithJonny): I/3 approaching or leaving IV"],
};

export const firstInversionTonic: Rule = {
  id: "gospel.firstInversionTonic",
  name: "First-inversion tonic",
  provenance: firstInversionProvenance,
  pedagogy: {
    formula: "I → I/3 beside IV",
    whenToUse: "A tonic chord directly before or after the IV chord.",
    whyItWorks: "The 3rd in the bass climbs or falls by step to the IV's root, and the bass runs in tenths under the melody.",
    bandstandCue: "Keep the tonic chord and put its 3rd in the bass when it touches the 4th degree.",
  },
  propose({ tune, chord, prev, next }) {
    if (!isMajorQ(chord.quality) || !plain(chord) || !isTonic(chord, tune.key)) return null;
    const isIV = (n?: ChordEvent) => !!n && isMajorQ(n.quality) && !n.display && up(chord, n) === 5;
    const neighbour = isIV(next) ? "next" : isIV(prev) ? "prev" : null;
    if (!neighbour) return null;
    const third = tidy(transpose(chord.root, "3"));
    const fourth = tidy(transpose(chord.root, "4"));
    const inv: NewChord = { ...keepShape(chord, chord.beats), bass: third };
    const [s, e] = eventSpan(chord, tune.meter[0]);
    const learn: FirstInversionTonicLearn = {
      chord: ps(chord),
      inversion: ps(inv),
      root: chord.root,
      third,
      neighbour,
      step: neighbour === "next" ? nearestMotion(third, [{ degree: "1", note: fourth }]) : nearestMotion(fourth, [{ degree: "3", note: third }]),
      doublesBass: melodyIn(tune, s, e).some((n) => chroma(pitchClass(n.pitch)) === chroma(third)),
    };
    return {
      title: "First-inversion tonic",
      level: 1,
      category: "gospel",
      styleTags: ["gospel", "contemporary"],
      chords: [inv],
      provenance: firstInversionProvenance,
      facts: { original: ps(chord), inversion: ps(inv), bass: third, doublesBass: learn.doublesBass, learn },
    };
  },
};

// ── Gospel 1–4 walk-up: I → ii7 → I9/3 → IV ─────────────────────────────────
const walkUpProvenance: Provenance = {
  evidence: "verified",
  attribution: "tradition",
  sources: ["PianoWithJonny, Amazing Grace gospel lesson (F → Gm7 → F9/A → B♭)", "Hear and Play, the classic 1-4 walk-up (variants unread)"],
};

export const gospelWalkUp: Rule = {
  id: "gospel.walkUp",
  name: "Gospel 1–4 walk-up",
  provenance: walkUpProvenance,
  pedagogy: {
    formula: "I – ii7 – I9/3 → IV",
    whenToUse: "A tonic chord of a bar or more moving up a fourth to the IV chord.",
    whyItWorks: "The bass climbs 1, 2, 3 into the 4th, each step harmonised, and the dominant colour on the 3rd pushes into the IV.",
    bandstandCue: "Walk the bass up the scale to the IV: tonic, ii7 on the 2nd, a dominant 9 on the 3rd.",
  },
  propose({ tune, chord, next }) {
    if (!isMajorQ(chord.quality) || !plain(chord) || !isTonic(chord, tune.key) || chord.beats < 4) return null;
    if (!next || !isMajorQ(next.quality) || up(chord, next) !== 5) return null;
    const [targetThird] = thirdOf(next);
    if (!targetThird) return null;
    const second = tidy(transpose(chord.root, "2"));
    const third = tidy(transpose(chord.root, "3"));
    const ii: NewChord = mk(second, "m7", 1);
    const dom: NewChord = { ...mk(chord.root, "7", 1, ["9"]), bass: third };
    const seventh = tidy(transpose(chord.root, "b7"));
    const learn: GospelWalkUpLearn = {
      chord: ps(chord),
      ii: ps(ii),
      dominant: ps(dom),
      target: ps(next),
      root: chord.root,
      second,
      third,
      fourth: next.root,
      seventh,
      fall: nearestMotion(seventh, [targetThird]),
    };
    return {
      title: "Gospel 1–4 walk-up",
      level: 1,
      category: "gospel",
      styleTags: ["gospel", "walk-up"],
      chords: [keepShape(chord, chord.beats - 2), ii, dom],
      provenance: walkUpProvenance,
      facts: { original: ps(chord), ii: ps(ii), dominant: ps(dom), target: ps(next), bassLine: [chord.root, second, third, next.root], learn },
    };
  },
};

// ── Barry Harris 6–diminished alternation: I6 – vii°7 – I6 – vii°7 ─────────
const SIX_ONLY_MAJOR = [0, 4, 7, 9]; // 1 3 5 6
const SIX_ONLY_MINOR = [0, 3, 7, 9]; // 1 ♭3 5 6
const DIM_ONLY = [2, 5, 8, 11]; // 2 4 ♭6 7

const sixDimProvenance: Provenance = {
  evidence: "verified",
  attribution: "tradition",
  sources: ["Barry Harris Companion, Scales of Chords / Six-Chords", "PianoGroove, Barry Harris voicings seminar (secondary teaching, not Harris himself)"],
};

export const sixDiminished: Rule = {
  id: "harris.sixDiminished",
  name: "6–diminished alternation",
  provenance: sixDimProvenance,
  pedagogy: {
    formula: "I6 – vii°7 – I6 – vii°7 (minor: im6 – vii°7)",
    whenToUse: "A tonic chord held two beats or more, with the melody inside the chord scale.",
    whyItWorks: "The 6th chord and the diminished chord a half step below its root split the eight-note scale between them. The chord moves; the harmony stays.",
    bandstandCue: "Alternate the 6th chord with the diminished chord a half step below its root, one beat each.",
  },
  propose({ tune, chord }) {
    const major = chord.quality === "maj7" || chord.quality === "6";
    const minor = chord.quality === "m6" || chord.quality === "m7";
    if (!(major || minor) || !plain(chord) || !isTonic(chord, tune.key) || chord.beats < 2) return null;
    const slots = chord.beats >= 4 ? distribute(chord.beats, 4) : splitBeats(chord.beats);
    if (!slots) return null;
    const dimRoot = tidy(transpose(chord.root, "7"));
    const six = (beats: number): NewChord => ({ ...mk(chord.root, minor ? "m6" : "6", beats), ...(chord.analysis ? { analysis: chord.analysis } : {}) });
    const dim = (beats: number): NewChord => mk(dimRoot, "dim7", beats);
    const chords = slots.map((b, i) => (i % 2 === 0 ? six(b) : dim(b)));
    const sixOnly = minor ? SIX_ONLY_MINOR : SIX_ONLY_MAJOR;
    const melodyGates: MelodyGate[] = chords.map((_, i) =>
      i % 2 === 0
        ? { chord: i, root: chord.root, only: sixOnly, reason: `isn't one of the 6th chord's four scale tones (1, ${minor ? "♭3" : "3"}, 5, 6)` }
        : { chord: i, root: chord.root, only: DIM_ONLY, reason: "isn't one of the diminished chord's four scale tones (2, 4, ♭6, 7)" },
    );
    const four = (c: NewChord) => chordTones(c).map((t) => t.note) as [string, string, string, string];
    const learn: SixDiminishedLearn = {
      chord: ps(chord),
      six: ps(six(1)),
      dim: ps(dim(1)),
      root: chord.root,
      dimRoot,
      minor,
      sixTones: four(six(1)),
      dimTones: dimTones(dim(1)).map((t) => t.note) as [string, string, string, string],
    };
    return {
      title: "6–diminished alternation",
      level: 2,
      category: "chromatic",
      styleTags: ["bebop", "barry-harris"],
      chords,
      provenance: sixDimProvenance,
      melodyGates,
      facts: { original: ps(chord), six: ps(six(1)), dim: ps(dim(1)), minor, slots, learn },
    };
  },
};

/** The research pack, in priority order. */
export const RESEARCH_RULES: Rule[] = [susDominant, susTwoFive, firstInversionTonic, gospelWalkUp, sixDiminished];
