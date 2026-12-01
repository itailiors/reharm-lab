import { prettyNote, simplifyNote, symbol, type ChordEvent, type LineCheck, type LineStop } from "@reharm/theory-core";
import { useMemo, useRef } from "react";
import { SketchBox, useRough } from "../../design/rough";
import { ink, paper, pen, seedOf, wash } from "../../design/tokens";
import { VerdictMark } from "../../design/VerdictMark";
import { ChordText } from "../ChordName";
import { NODE_DX, NODE_R } from "./lineGeometry";
import { RIBBON, RIBBON_LANE, ribbonLayout, ribbonY, type RibbonSystem } from "./lineRibbon";
import { GHOST_STROKE, LANE_FILL, LINE_INK, NOW_STROKE, PLAY_STROKE } from "./lineStyle";

/*
 * The 4-bar phrase ribbon (docs/DESIGN.md §5, the Option B look as a fallback only): one crowded
 * system's line, drawn in its own strip under the lead sheet with the chord symbols repeated above a
 * pitch-contour band, so the line never threads through a gutter full of size-16 symbols. Same marks
 * as the gutter line: ties on holds, nib ticks on half steps, the dashed L0 ghost, blots, red pen.
 */

export interface PhraseRibbonProps {
  rib: RibbonSystem;
  /** The changes the lead sheet shows (the ribbon repeats this system's symbols). */
  chords: ChordEvent[];
  stops: LineStop[];
  ghost: LineStop[][];
  bpb: number;
  /** Ribbon width in its own units: wide on a desktop, narrower on a phone so the text stays readable. */
  W: number;
  lo: number;
  hi: number;
  playMode: boolean;
  check: LineCheck;
  steps: number[];
  stepAt: number | undefined;
  blotIdx: number | null;
  namesOn: boolean;
  /** Re-key the nodes when the dial or the voice changes, so they snap in like the gutter's. */
  nodeKey: string;
}

type P = { x: number; y: number };

export function PhraseRibbon({ rib, chords, stops, ghost, bpb, W, lo, hi, playMode, check, steps, stepAt, blotIdx, namesOn, nodeKey }: PhraseRibbonProps) {
  const { from, to } = rib;
  const inside = (s: LineStop) => s.at.bar >= from && s.at.bar <= to;
  const here = chords.filter((c) => c.at.bar >= from && c.at.bar <= to);
  const hereKey = here.map((c) => `${c.id}@${c.at.bar}.${c.at.beat}`).join(",");
  const lay = useMemo(() => ribbonLayout(here, from, to, bpb, W), [hereKey, from, to, bpb, W]);
  const left = lay.bars[0].x;
  const right = lay.bars[lay.bars.length - 1].x + lay.bars[lay.bars.length - 1].w;
  const pt = (s: LineStop): P => ({ x: lay.beatX(s.at.bar, s.at.beat) + NODE_DX, y: ribbonY(s.midi, lo, hi) });

  /** A run as the ribbon shows it: resumes at the left edge at its first note's height, runs on to the right edge. */
  const edged = (run: LineStop[]): P[] => {
    const inn = run.filter(inside);
    const before = run.some((s) => s.at.bar < from);
    const after = run.some((s) => s.at.bar > to);
    if (!inn.length) {
      const last = [...run].reverse().find((s) => s.at.bar < from);
      return before && after && last ? [{ x: left, y: ribbonY(last.midi, lo, hi) }, { x: right, y: ribbonY(last.midi, lo, hi) }] : [];
    }
    const pts = inn.map(pt);
    if (before) pts.unshift({ x: left, y: pts[0].y });
    if (after) pts.push({ x: right, y: pts[pts.length - 1].y });
    return pts;
  };

  const idx = stops.map((s, i) => (inside(s) ? i : -1)).filter((i) => i >= 0);
  const lineKey = idx.map((i) => `${stops[i].chordId}:${stops[i].note}`).join(" ");
  const ghostKey = ghost.map((r) => r.map((s) => s.chordId).join(",")).join("|");
  const slipKey = idx.filter((i) => check.marks[i]?.slip).join(",");

  const roughRef = useRef<SVGGElement>(null);
  useRough(
    roughRef,
    (rc, add) => {
      // barlines, faint, so the stretched crowded bar still reads as one bar
      for (const b of lay.bars.slice(1)) add(rc.line(b.x, RIBBON.symbolY + 8, b.x, RIBBON.H - 6, { stroke: ink.faint, strokeWidth: 1, roughness: 0.6, seed: seedOf(`rib:bar:${b.bar}`) }));

      const before = { ...GHOST_STROKE, strokeLineDash: [...GHOST_STROKE.strokeLineDash] };
      ghost.forEach((run, r) => {
        const pts = edged(run);
        for (let i = 1; i < pts.length; i++) {
          const node = rc.line(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, { ...before, seed: seedOf(`rib:ghost:${rib.sys}:${r}:${i}`) });
          node.setAttribute("opacity", "0.65");
          add(node);
        }
      });

      const now: Record<string, unknown> & { stroke: string } = playMode ? { ...PLAY_STROKE, strokeLineDash: [...PLAY_STROKE.strokeLineDash] } : { ...NOW_STROKE };
      if (!idx.length) {
        const pts = edged(stops);
        if (pts.length === 2) add(rc.line(pts[0].x, pts[0].y, pts[1].x, pts[1].y, { ...now, seed: seedOf(`rib:line:${rib.sys}:through`) }));
        return;
      }
      const first = pt(stops[idx[0]]);
      const last = pt(stops[idx[idx.length - 1]]);
      if (idx[0] > 0) add(rc.line(left, first.y, first.x, first.y, { ...now, seed: seedOf(`rib:in:${stops[idx[0]].chordId}`) }));
      if (idx[idx.length - 1] < stops.length - 1) add(rc.line(last.x, last.y, right, last.y, { ...now, seed: seedOf(`rib:out:${stops[idx[idx.length - 1]].chordId}`) }));
      for (let k = 1; k < idx.length; k++) {
        const sa = stops[idx[k - 1]];
        const sb = stops[idx[k]];
        const a = pt(sa);
        const b = pt(sb);
        const o = { ...now, seed: seedOf(`rib:line:${sb.chordId}:${sb.note}`) };
        if (sb.semitones === 0) add(rc.path(`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 8} ${b.x} ${b.y}`, o));
        else add(rc.line(a.x, a.y, b.x, b.y, o));
        if (Math.abs(sb.semitones) === 1) {
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          add(rc.line(mx - 2, my + 3, mx + 2, my - 3, { stroke: now.stroke, strokeWidth: 1.6, roughness: 0.6, seed: seedOf(`rib:tick:${sb.chordId}`) }));
        }
      }
      for (const i of idx) {
        if (!check.marks[i]?.slip) continue;
        const p = pt(stops[i]);
        add(rc.ellipse(p.x, p.y, 26, 20, { stroke: pen.red, strokeWidth: 2.2, roughness: 1.7, seed: seedOf(`rib:slip:${stops[i].chordId}`) }));
      }
    },
    [lineKey, ghostKey, lay, playMode, slipKey, lo, hi, left, right],
  );

  return (
    <SketchBox seed={seedOf(`hidden-line:ribbon:${rib.sys}`)} className="mt-2" innerClassName="px-1 py-1">
      <p className="px-2 font-hand text-sm text-ink-soft">
        Bars {from}–{to}: {rib.crowded.length > 1 ? "crowded bars" : `bar ${rib.crowded[0]} is crowded`}, so the line runs here instead.
      </p>
      <svg viewBox={`0 0 ${W} ${RIBBON.H}`} className="block h-auto w-full select-none" aria-hidden data-hidden-line-ribbon={rib.sys}>
        {here.map((c) => (
          <ChordText key={c.id} x={lay.beatX(c.at.bar, c.at.beat) - 4} y={RIBBON.symbolY} symbol={symbol(c)} size={17} />
        ))}
        <rect
          x={left - 4}
          y={RIBBON_LANE.top}
          width={right - left + 8}
          height={RIBBON_LANE.bottom - RIBBON_LANE.top}
          rx={(RIBBON_LANE.bottom - RIBBON_LANE.top) / 2}
          fill={LANE_FILL}
          data-hidden-line-lane="ribbon"
        />
        {lay.bars.map((b) => (
          <text key={`n${b.bar}`} x={b.x + 2} y={RIBBON.H - 2} className="fill-ink-faint font-hand" fontSize={10}>
            {b.bar}
          </text>
        ))}
        {blotIdx !== null && stops[blotIdx] && inside(stops[blotIdx]) && (
          <circle
            key={`blot${blotIdx}`}
            cx={pt(stops[blotIdx]).x}
            cy={pt(stops[blotIdx]).y}
            r={9}
            fill={wash.blue}
            className="beat-blot wash"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        )}
        {idx
          .filter((i) => check.marks[i]?.right)
          .map((i) => (
            <circle key={`ok${i}`} cx={pt(stops[i]).x} cy={pt(stops[i]).y} r={9} fill={wash.sage} opacity={0.7} className="wash" style={{ filter: "var(--wash-filter)" }} />
          ))}
        <g ref={roughRef} />
        {idx.map((i) => {
          const s = stops[i];
          const p = pt(s);
          const mark = check.marks[i];
          const dim = playMode && !(mark?.right ?? false);
          const plain = simplifyNote(s.note);
          return (
            <g key={`${s.chordId}@${nodeKey}`} className={s.changed ? "dial-snap" : undefined} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              {mark?.right ? (
                <VerdictMark verdict="chord-tone" cx={p.x} cy={p.y} r={4.5} />
              ) : mark?.slip ? (
                <VerdictMark verdict="avoid" cx={p.x} cy={p.y} r={4.5} />
              ) : (
                <circle cx={p.x} cy={p.y} r={NODE_R} fill={dim ? ink.soft : LINE_INK} />
              )}
              {playMode && i === stepAt && <circle cx={p.x} cy={p.y} r={7} fill="none" stroke={ink.deep} strokeWidth={1.2} strokeDasharray="2 2" />}
              {namesOn && steps.includes(i) && (
                <text x={p.x + 6} y={p.y + 4} className="font-marker" fontSize={12} fontWeight={700} fill={dim ? ink.soft : LINE_INK} stroke={paper.light} strokeWidth={3} paintOrder="stroke">
                  {prettyNote(s.note)}
                  {plain !== s.note && <tspan fill={ink.soft} fontSize={9} fontWeight={400}>{` =${prettyNote(plain)}`}</tspan>}
                </text>
              )}
              {mark?.slip && (
                <text x={p.x + 6} y={p.y + 15} className="font-marker" fontSize={11} fontWeight={700} fill={pen.red} stroke={paper.light} strokeWidth={3} paintOrder="stroke">
                  {`✕ ${prettyNote(mark.slip)}`}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </SketchBox>
  );
}
