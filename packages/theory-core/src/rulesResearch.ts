/**
 * The research pack: gospel and Barry Harris moves from `reharm-research/` that the standard
 * rule set lacks. Opt-in: pass `[...RULES, ...RESEARCH_RULES]` to the engine. They stay out of
 * `RULES` until each has a lesson, a canonical drill and Coach cues (those are pinned to RULES).
 *
 * Each rule records its source quality (`provenance`), and every melody breaker the report names
 * is a `MelodyGate`, so a breaker rejects the move through the engine's one filter.
 * Everything is interval-relative to the chord it works on, so it holds in all keys.
 */
import { isMajorQ, resolvesDownFifth, symbol } from "./chords";
import { chroma, mod, pitchClass, prettySymbol, transpose } from "./pitch";
import { distribute, mk, splitBeats, tidy, type MelodyGate, type NewChord, type Rule } from "./ruleKit";
import { eventSpan, melodyIn } from "./time";
import type { ChordEvent, MoveText, Provenance } from "./types";

/** Semitones from a up to b (0–11). */
const up = (a: { root: string }, b: { root: string }) => mod(chroma(b.root) - chroma(a.root), 12);

const ps = (c: NewChord | ChordEvent) => prettySymbol(symbol(c));

/** A plain chord a rule may rework: no slash bass and no display override already on it. */
const plain = (c?: ChordEvent): c is ChordEvent => !!c && !c.display && !c.bass;

/** The chart's tonic chord: tonic function when analysed, else the key's own root. */
const isTonic = (c: ChordEvent, key: { tonic: string }) => (c.analysis ? c.analysis.func === "T" : chroma(c.root) === chroma(key.tonic));

const text = (summary: string, theory: string, recreateRule: string): MoveText => ({ summary, theory, recreateRule });

// ── Sus dominant: V7 → V9sus4 (= IV/V); ii–V → one sus chord ────────────────
const SUS_BREAKERS = [1, 4, 6, 8, 11]; // ♭9, 3rd, ♯11, ♭13, major 7 over the sus chord's root
const SUS_REASON = "fights the sus chord: it lands on its root, 4th, 5th or ♭7 from a half step away";

const susProvenance: Provenance = {
  evidence: "verified",
  attribution: "tradition",
  sources: ["PianoWithJonny, Amazing Grace gospel lesson (V9sus4)", "PianoWithJonny, Shaun Martin: Yellow Jacket (V7sus4)"],
};
const susTwoFiveProvenance: Provenance = {
  evidence: "snippet",
  attribution: "player",
  sources: ["Herbie Hancock, Maiden Voyage (Am7/D; Wikipedia, JazzAdvice snippets, not re-verified)"],
};

export const susDominant: Rule = {
  id: "gospel.susDominant",
  name: "Sus dominant",
  provenance: susTwoFiveProvenance,
  pedagogy: {
    formula: "V7 → V9sus4 (= IV/V) → I; ii7 V7 → iim7/V → I",
    whenToUse: "A V7 resolving down a fifth for two beats or more, or a whole ii–V.",
    whyItWorks: "The 4th replaces the dominant's 3rd, so the leading tone is held back and the whole span leans into the resolution.",
    bandstandCue: "Play the major triad a whole step below the dominant's root over the dominant's bass, or the ii7 chord over it.",
  },
  propose({ chord, next, afterNext }) {
    // the whole ii–V folded into one sus chord (L2)
    if (chord.quality === "m7" && plain(chord) && next?.quality === "7" && plain(next) && afterNext && isMajorQ(afterNext.quality)) {
      if (resolvesDownFifth(chord, next) && resolvesDownFifth(next, afterNext) && !next.alterations.length) {
        const beats = chord.beats + next.beats;
        const display = `${chord.root}m7/${next.root}`;
        const sus: NewChord = { ...mk(next.root, "7sus4", beats, ["9"]), display };
        return {
          replaceCount: 2,
          title: "ii–V as one sus chord",
          level: 2,
          category: "gospel",
          styleTags: ["hancock", "modal", "gospel"],
          chords: [sus],
          provenance: susTwoFiveProvenance,
          melodyGates: [{ chord: 0, root: next.root, avoid: SUS_BREAKERS, reason: SUS_REASON }],
          facts: { variant: "ii-V", original: [ps(chord), ps(next)], sus: display, target: ps(afterNext) },
          text: text(
            `Fold ${ps(chord)} ${ps(next)} into one chord: ${display}.`,
            `${ps(chord)} over ${next.root} in the bass is ${next.root}9sus4: the same four tones as the ii–V together, without the leading tone. Hold it for the whole ii–V and let it resolve into ${ps(afterNext)}.`,
            "Play the ii7 chord over the V's bass note for the whole ii–V span.",
          ),
        };
      }
    }
    // V7 as V9sus4 (L1)
    if (chord.quality === "7" && plain(chord) && !chord.alterations.length && next && resolvesDownFifth(chord, next) && chord.beats >= 2) {
      const top = tidy(transpose(chord.root, "b7"));
      const display = `${top}/${chord.root}`;
      const sus: NewChord = { ...mk(chord.root, "7sus4", chord.beats, ["9"]), display };
      return {
        title: "Sus dominant (V9sus4)",
        level: 1,
        category: "gospel",
        styleTags: ["gospel", "neo-soul", "modal"],
        chords: [sus],
        provenance: susProvenance,
        melodyGates: [{ chord: 0, root: chord.root, avoid: SUS_BREAKERS, reason: SUS_REASON }],
        facts: { variant: "V", original: ps(chord), sus: display, target: ps(next) },
        text: text(
          `Suspend ${ps(chord)}: play ${display} into ${ps(next)}.`,
          `${display} is ${chord.root}9sus4: the 4th stands where the 3rd was, so the leading tone is held back until ${ps(next)} arrives.`,
          "Play the major triad a whole step below the dominant's root over the dominant's bass.",
        ),
      };
    }
    return null;
  },
};

// ── First-inversion tonic beside IV: I → I/3 ────────────────────────────────
export const firstInversionTonic: Rule = {
  id: "gospel.firstInversionTonic",
  name: "First-inversion tonic",
  provenance: { evidence: "verified", attribution: "player", sources: ["Shaun Martin, The Yellow Jacket (PianoWithJonny): I/3 approaching or leaving IV"] },
  pedagogy: {
    formula: "I → I/3 beside IV",
    whenToUse: "A tonic chord directly before or after the IV chord.",
    whyItWorks: "The 3rd in the bass climbs or falls by step to the IV's root, and the bass runs in tenths under the melody.",
    bandstandCue: "Keep the tonic chord and put its 3rd in the bass when it touches the 4th degree.",
  },
  propose({ tune, chord, prev, next }) {
    if (!isMajorQ(chord.quality) || !plain(chord) || !isTonic(chord, tune.key)) return null;
    const beside = [prev, next].some((n) => n && isMajorQ(n.quality) && !n.display && up(chord, n) === 5);
    if (!beside) return null;
    const third = tidy(transpose(chord.root, "3"));
    const inv: NewChord = { root: chord.root, quality: chord.quality, extensions: chord.extensions, alterations: chord.alterations, beats: chord.beats, bass: third, ...(chord.analysis ? { analysis: chord.analysis } : {}) };
    const [s, e] = eventSpan(chord, tune.meter[0]);
    const doublesBass = melodyIn(tune, s, e).some((n) => chroma(pitchClass(n.pitch)) === chroma(third));
    return {
      title: "First-inversion tonic",
      level: 1,
      category: "gospel",
      styleTags: ["gospel", "contemporary"],
      chords: [inv],
      provenance: firstInversionTonic.provenance,
      facts: { original: ps(chord), inversion: ps(inv), bass: third, doublesBass },
      text: text(
        `Put ${third} in the bass: ${ps(inv)}.`,
        `${ps(chord)} keeps its tones; ${third}, its 3rd, takes the bass, so the line steps into or out of the IV instead of leaping.${doublesBass ? " The melody sits on that 3rd, which doubles the bass." : ""}`,
        "Play the tonic chord with its 3rd in the bass next to the IV.",
      ),
    };
  },
};

// ── Gospel 1–4 walk-up: I → ii7 → I9/3 → IV ─────────────────────────────────
export const gospelWalkUp: Rule = {
  id: "gospel.walkUp",
  name: "Gospel 1–4 walk-up",
  provenance: {
    evidence: "verified",
    attribution: "tradition",
    sources: ["PianoWithJonny, Amazing Grace gospel lesson (F → Gm7 → F9/A → B♭)", "Hear and Play, the classic 1-4 walk-up (variants unread)"],
  },
  pedagogy: {
    formula: "I – ii7 – I9/3 → IV",
    whenToUse: "A tonic chord of a bar or more moving up a fourth to the IV chord.",
    whyItWorks: "The bass climbs 1, 2, 3 into the 4th, each step harmonised, and the dominant colour on the 3rd pushes into the IV.",
    bandstandCue: "Walk the bass up the scale to the IV: tonic, ii7 on the 2nd, a dominant 9 on the 3rd.",
  },
  propose({ tune, chord, next }) {
    if (!isMajorQ(chord.quality) || !plain(chord) || !isTonic(chord, tune.key) || chord.beats < 4) return null;
    if (!next || !isMajorQ(next.quality) || up(chord, next) !== 5) return null;
    const ii: NewChord = mk(tidy(transpose(chord.root, "2")), "m7", 1);
    const third = tidy(transpose(chord.root, "3"));
    const dom: NewChord = { ...mk(chord.root, "7", 1, ["9"]), bass: third };
    const lead: NewChord = { root: chord.root, quality: chord.quality, extensions: chord.extensions, alterations: chord.alterations, beats: chord.beats - 2, ...(chord.analysis ? { analysis: chord.analysis } : {}) };
    return {
      title: "Gospel 1–4 walk-up",
      level: 1,
      category: "gospel",
      styleTags: ["gospel", "walk-up"],
      chords: [lead, ii, dom],
      provenance: gospelWalkUp.provenance,
      facts: { original: ps(chord), ii: ps(ii), dominant: ps(dom), target: ps(next), bassLine: [chord.root, ii.root, third, next.root] },
      text: text(
        `Walk up to ${ps(next)}: ${ps(ii)} then ${ps(dom)}.`,
        `The bass climbs ${chord.root}, ${ii.root}, ${third} into ${next.root}. ${ps(ii)} harmonises the 2nd, and ${ps(dom)} is a dominant of ${ps(next)} with its 7th in the bass, which pushes the line forward.`,
        "Walk the bass 1, 2, 3 into the 4th: tonic, ii7, then the tonic as a dominant 9 over its 3rd.",
      ),
    };
  },
};

// ── Barry Harris 6–diminished alternation: I6 – vii°7 – I6 – vii°7 ─────────
const SIX_ONLY_MAJOR = [0, 4, 7, 9]; // 1 3 5 6
const SIX_ONLY_MINOR = [0, 3, 7, 9]; // 1 ♭3 5 6
const DIM_ONLY = [2, 5, 8, 11]; // 2 4 ♭6 7

export const sixDiminished: Rule = {
  id: "harris.sixDiminished",
  name: "6–diminished alternation",
  provenance: {
    evidence: "verified",
    attribution: "tradition",
    sources: ["Barry Harris Companion, Scales of Chords / Six-Chords", "PianoGroove, Barry Harris voicings seminar (secondary teaching, not Harris himself)"],
  },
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
    return {
      title: "6–diminished alternation",
      level: 2,
      category: "chromatic",
      styleTags: ["bebop", "barry-harris"],
      chords,
      provenance: sixDiminished.provenance,
      melodyGates,
      facts: { original: ps(chord), six: ps(six(1)), dim: ps(dim(1)), minor, slots },
      text: text(
        `Alternate ${ps(six(1))} and ${ps(dim(1))} over ${ps(chord)}.`,
        `${ps(six(1))} and ${ps(dim(1))}, the diminished chord a half step below the root, share the eight-note scale: one beat each, with the melody on the 6th chord's tones on its beats and the diminished chord's on its own.`,
        "Alternate the 6th chord with the diminished chord a half step below its root, one beat each.",
      ),
    };
  },
};

/** The research pack, in priority order. Opt-in: see the file comment. */
export const RESEARCH_RULES: Rule[] = [susDominant, firstInversionTonic, gospelWalkUp, sixDiminished];
