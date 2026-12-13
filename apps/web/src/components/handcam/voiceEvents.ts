import { isDominant, isMajorQ, isMinorQ, mod, nameChord, resolvesDownFifth, chroma, spellChroma, type NamedChord } from "@reharm/theory-core";

/**
 * What the Hands cam draws, read from the notes alone: the chord's guide tones, its tensions and an
 * upper-structure triad (`describeVoicing`), and the musical events between two successive strikes
 * that each get an animation (`detectEvents`). Pure, so the overlay never decides any theory.
 */
export interface Voicing {
  /** Keys held (MIDI), any order. */
  notes: readonly number[];
  chord: NamedChord | null;
}

export type GuideLabel = "3" | "7";
export interface Mark {
  note: number;
  label: string;
}
export interface UpperStructure {
  /** The triad's three keys, low to high. */
  notes: [number, number, number];
  /** "E", "F#m"… */
  triad: string;
}
export interface VoicingView {
  guides: (Mark & { label: GuideLabel })[];
  tensions: Mark[];
  upper: UpperStructure | null;
}

export type HandcamEvent =
  | { kind: "chord-change"; symbol: string }
  | { kind: "guide-tone"; from: number; to: number; fromLabel: GuideLabel; toLabel: GuideLabel }
  | { kind: "tension"; note: number; label: string }
  | { kind: "upper-structure"; upper: UpperStructure }
  | { kind: "resolution"; from: string; to: string }
  | { kind: "tritone-sub"; fromRoot: number; toRoot: number };

export const voicing = (notes: readonly number[]): Voicing => ({ notes: [...notes].sort((a, b) => a - b), chord: nameChord(notes) });

const guideLabel = (degree: string): GuideLabel | null =>
  ["3", "b3", "4"].includes(degree) ? "3" : ["7", "b7", "bb7", "6"].includes(degree) ? "7" : null;
const TENSIONS = new Set(["b9", "9", "#9", "11", "#11", "b13", "13"]);

export function describeVoicing(v: Voicing): VoicingView {
  const c = v.chord;
  if (!c) return { guides: [], tensions: [], upper: null };
  const guides: VoicingView["guides"] = [];
  const tensions: Mark[] = [];
  for (const note of v.notes) {
    const d = c.degrees[mod(note, 12)];
    const g = d ? guideLabel(d) : null;
    // sus4 has no 3rd: its 4th plays the 3rd's part only when no 3rd is there to claim it
    if (g && !(d === "4" && c.quality !== "7sus4")) guides.push({ note, label: g });
    else if (d && TENSIONS.has(d)) tensions.push({ note, label: d });
  }
  return { guides, tensions, upper: upperStructure(v) };
}

/**
 * A major or minor triad in the top of a dominant voicing, rooted off the chord's root, carrying
 * at least one tension: E over G7 (13, ♭9, 3), A over G7 (9, ♯11, 13). Dominants only, as the
 * term is used: G over Cmaj9 is just the chord's own upper notes, and the I chord's moment is the
 * resolution. Only the four highest keys are searched, close position (within an octave), so an
 * inner-voice accident doesn't count.
 */
export function upperStructure(v: Voicing): UpperStructure | null {
  const c = v.chord;
  if (!c || !isDominant(c.quality) || v.notes.length < 4) return null;
  const top = [...v.notes].sort((a, b) => a - b).slice(-4);
  const rootPc = chroma(c.root);
  for (let i = top.length - 3; i >= 0; i--) {
    for (let j = i + 1; j < top.length; j++) {
      for (let k = j + 1; k < top.length; k++) {
        const tri: [number, number, number] = [top[i], top[j], top[k]];
        if (tri[2] - tri[0] > 12) continue;
        const name = triadName(tri);
        if (!name || name.root === rootPc) continue;
        if (!tri.some((n) => TENSIONS.has(c.degrees[mod(n, 12)] ?? ""))) continue;
        return { notes: tri, triad: spellChroma(name.root) + (name.minor ? "m" : "") };
      }
    }
  }
  return null;
}

/** The root of a major or minor triad in any inversion. */
function triadName(notes: readonly number[]): { root: number; minor: boolean } | null {
  const pcs = [...new Set(notes.map((n) => mod(n, 12)))];
  if (pcs.length !== 3) return null;
  for (const r of pcs) {
    const set = new Set(pcs.map((p) => mod(p - r, 12)));
    if (set.has(7) && set.has(4)) return { root: r, minor: false };
    if (set.has(7) && set.has(3)) return { root: r, minor: true };
  }
  return null;
}

/** Everything worth an animation between the last strike and this one. */
export function detectEvents(prev: Voicing | null, next: Voicing): HandcamEvent[] {
  const a = prev?.chord ?? null;
  const b = next.chord;
  if (!b) return [];
  const events: HandcamEvent[] = [];
  if (a?.symbol !== b.symbol) events.push({ kind: "chord-change", symbol: b.symbol });

  const was = prev ? describeVoicing(prev) : null;
  const now = describeVoicing(next);

  // each guide tone of the last chord goes to the nearest guide tone of this one, a step or less away
  if (a && was && a.symbol !== b.symbol) {
    const taken = new Set<number>();
    for (const g of was.guides) {
      const to = now.guides
        .filter((h) => Math.abs(h.note - g.note) <= 2 && !taken.has(h.note))
        .sort((x, y) => Math.abs(x.note - g.note) - Math.abs(y.note - g.note))[0];
      if (!to) continue;
      taken.add(to.note);
      events.push({ kind: "guide-tone", from: g.note, to: to.note, fromLabel: g.label, toLabel: to.label });
    }
  }

  const old = new Set(was?.tensions.map((t) => t.note));
  for (const t of now.tensions) if (!old.has(t.note)) events.push({ kind: "tension", note: t.note, label: t.label });

  if (now.upper && now.upper.notes.join() !== was?.upper?.notes.join()) events.push({ kind: "upper-structure", upper: now.upper });

  if (a && isDominant(a.quality) && isDominant(b.quality) && mod(chroma(a.root) - chroma(b.root), 12) === 6) {
    events.push({ kind: "tritone-sub", fromRoot: chroma(a.root), toRoot: chroma(b.root) });
  }

  const tonic = isMajorQ(b.quality) || isMinorQ(b.quality);
  const halfStepDown = a ? mod(chroma(a.root) - chroma(b.root), 12) === 1 : false;
  if (a && isDominant(a.quality) && tonic && (resolvesDownFifth(a, b) || halfStepDown)) {
    events.push({ kind: "resolution", from: a.symbol, to: b.symbol });
  }
  return events;
}
