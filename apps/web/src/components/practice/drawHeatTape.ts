import type { RoughCanvas, RoughMemo } from "../../design/rough";
import { ink, seedOf, VERDICT_COLOR, wash } from "../../design/tokens";
import type { HeatNote, StoredGhostNote } from "./heatTape";

/** Where things go on the tape: beat → x, MIDI → y, and the window and size every cached node is keyed on. */
export interface TapeFrame {
  x: (beat: number) => number;
  y: (midi: number) => number;
  /** The tape's MIDI range: Ghost harmony voices outside it aren't drawn. */
  low: number;
  high: number;
  winStart: number;
  winEnd: number;
  top: number;
  W: number;
  H: number;
}

/**
 * The finished notes on the loop tape, sketched with Rough.js: yours coloured by verdict (solid this
 * pass, hachured and fading for the two before, passing tones hachured, guide-tone landings
 * outlined), then the Ghost Master's answer in sage (mustard for an enclosure) with its block-chord
 * voices and an arc from your last call note. Nodes are memoised by everything that shapes them.
 */
export function drawHeatTape(
  rc: RoughCanvas,
  add: (node: SVGElement) => void,
  memo: RoughMemo,
  { done, doneGhost, pass, frame }: { done: readonly HeatNote[]; doneGhost: readonly StoredGhostNote[]; pass: number; frame: TapeFrame },
) {
  const { x, y, low, high, winStart, winEnd, top, W, H } = frame;
  for (const n of done) {
    const age = pass - n.pass;
    const fillStyle = n.passing ? "hachure" : age === 0 ? "solid" : "hachure";
    const key = `${n.id}:${n.end}:${fillStyle}:${winStart}:${winEnd}:${top}:${W}:${H}`;
    const node = memo(key, () => {
      const x1 = x(n.start);
      const w = Math.max(7, x(n.end!) - x1);
      const color = VERDICT_COLOR[n.ev.verdict];
      return rc.rectangle(x1, y(n.midi) - 5, w, 10, {
        seed: seedOf("n" + n.id),
        fill: color,
        fillStyle,
        hachureGap: 2.5,
        stroke: n.landing ? ink.deep : color,
        strokeWidth: n.landing ? 1.8 : 1,
        roughness: 1.1,
      });
    });
    node.setAttribute("opacity", String(age === 0 ? 1 : age === 1 ? 0.45 : 0.2));
    add(node);
  }

  // ── Ghost Master answer notes (Sage / Mustard wash + motif connector arc) ──
  for (const gn of doneGhost) {
    const age = pass - gn.pass;
    const opacity = String(age === 0 ? 0.95 : age === 1 ? 0.45 : 0.2);

    // If this is the first note of the Ghost Master's response, sketch a curved arrow from the user's call
    if (gn.callFrom && gn.callFrom.beat >= winStart && gn.start <= winEnd) {
      const arcKey = `arc:${gn.id}:${winStart}:${winEnd}:${top}:${W}:${H}`;
      const arcNode = memo(arcKey, () => {
        const x1 = x(gn.callFrom!.beat);
        const y1 = y(gn.callFrom!.midi);
        const x2 = x(gn.start);
        const y2 = y(gn.midi);
        const mx = (x1 + x2) / 2;
        const my = Math.max(top + 4, Math.min(y1, y2) - 18);
        return rc.curve(
          [
            [x1, y1],
            [mx, my],
            [x2, y2],
          ],
          {
            seed: seedOf("arc" + gn.id),
            stroke: wash.sage,
            strokeWidth: 1.5,
            roughness: 1.2,
          },
        );
      });
      arcNode.setAttribute("opacity", opacity);
      add(arcNode);
    }

    // For Block-Chord Harmonizer, draw the lower harmonized voices in soft sage underneath the melody
    if (gn.voicing.length > 1) {
      for (const vMidi of gn.voicing.slice(0, -1)) {
        if (vMidi < low || vMidi > high) continue;
        const vKey = `gv:${gn.id}:${vMidi}:${winStart}:${winEnd}:${top}:${W}:${H}`;
        const vNode = memo(vKey, () => {
          const x1 = x(gn.start);
          const w = Math.max(7, x(gn.end) - x1);
          return rc.rectangle(x1, y(vMidi) - 3.5, w, 7, {
            seed: seedOf(`gv${gn.id}:${vMidi}`),
            fill: wash.sage,
            fillStyle: "hachure",
            hachureGap: 3.5,
            stroke: wash.sage,
            strokeWidth: 0.9,
            roughness: 0.9,
          });
        });
        vNode.setAttribute("opacity", String(age === 0 ? 0.55 : 0.22));
        add(vNode);
      }
    }

    const gFill = gn.enclosure ? wash.mustard : wash.sage;
    const gKey = `gn:${gn.id}:${gn.end}:${winStart}:${winEnd}:${top}:${W}:${H}`;
    const gNode = memo(gKey, () => {
      const x1 = x(gn.start);
      const w = Math.max(8, x(gn.end) - x1);
      return rc.rectangle(x1, y(gn.midi) - 5.5, w, 11, {
        seed: seedOf("gn" + gn.id),
        fill: gFill,
        fillStyle: gn.enclosure ? "cross-hatch" : "solid",
        hachureGap: 2.5,
        stroke: ink.deep,
        strokeWidth: gn.landing ? 2 : 1.4,
        roughness: 1.2,
      });
    });
    gNode.setAttribute("opacity", opacity);
    add(gNode);
  }
}
