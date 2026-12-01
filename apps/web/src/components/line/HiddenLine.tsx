import {
  checkLineNote,
  hiddenLine,
  LINE_VOICES,
  lineCheckReadout,
  lineClean,
  lineRoles,
  lineSentence,
  lineSteps,
  prettyNote,
  simplifyNote,
  spellChroma,
  startLineCheck,
  type LineCheck,
  type LineStop,
  type LineVoice,
} from "@reharm/theory-core";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { player } from "../../audio/player";
import { SketchBox, SketchRule, useRough } from "../../design/rough";
import { ink, paper, pen, seedOf, wash } from "../../design/tokens";
import { VerdictMark } from "../../design/VerdictMark";
import { noteBus, useNoteBus } from "../../midi/noteBus";
import { QWERTY_LABELS, useQwerty } from "../../midi/qwerty";
import { GlossaryChip } from "../learn/GlossaryChip";
import { PenKeyboard } from "../practice/PenKeyboard";
import type { HiddenLineProps } from "./HiddenLineSlot";
import { LineChip } from "./LineChip";
import { lineExplain, TOUR_HINT, TOUR_LINK, TOUR_STEPS } from "./lineCopy";
import { gutterY, laneRect, NODE_DX, NODE_R, sheetGeometry, splitAtBreaks, type RunPoint } from "./lineGeometry";
import { pill, VOICE_LABEL } from "./linePills";
import { readPrefs, writePref } from "./linePrefs";
import { ribbonSystems } from "./lineRibbon";
import { lineScore, shellMidis } from "./lineScore";
import { GHOST_STROKE, LANE_FILL, LINE_INK, NOW_STROKE, PLAY_STROKE } from "./lineStyle";
import { hintVisible, tourNext, tourOnLoad, tourOpen, tourSkip, type TourState } from "./lineTourState";
import { LineTour } from "./LineTour";
import { PhraseRibbon } from "./PhraseRibbon";
import { playItLetters, playItRange } from "./playItKeys";

/*
 * The Hidden Line, Option A "Pencil-Margin Thread" (docs/DESIGN.md §5): one inner voice inked in
 * the gutter between the chord symbols and the staff, over the L0 line as a dashed ghost where the
 * reharm leaves it; a control strip under the lead sheet to hear it and to play it yourself.
 * Only mounted behind `?line=1` (HiddenLineSlot). Writes nothing anywhere (demo-safe by design).
 */

/** On-screen keys go out on the note bus like any keyboard, and sound through the app's piano. */
function pressKey(m: number) {
  noteBus.emit({ type: "on", note: m, velocity: 0.7, source: "virtual" });
  void player.playNotes([m], 0.5);
  setTimeout(() => noteBus.emit({ type: "off", note: m, velocity: 0, source: "virtual" }), 150);
}

export default function HiddenLine({
  tune,
  original,
  chords,
  moves,
  level,
  view,
  perSystem,
  lastBar,
  playhead,
  playing,
  narrow,
  touchFirst,
  onHide,
}: HiddenLineProps & { onHide: () => void }) {
  const [voice, setVoice] = useState<LineVoice>("3rd");

  // the opt-in walkthrough: closed on load, always (it opens only from "How it works")
  const [tour, setTour] = useState<TourState>(() => tourOnLoad(readPrefs().tourDone));
  const endTour = (next: TourState) => {
    setTour(next);
    if (next.done && !tour.done) writePref("tourDone", true);
  };
  // the one-time "New here?" hint: decided once per mount, and marked seen as soon as it shows
  const [hint] = useState(() => hintVisible(readPrefs()));
  useEffect(() => {
    if (hint) writePref("hintSeen", true);
  }, [hint]);
  const [mode, setMode] = useState<"idle" | "hear" | "play">("idle");
  const [hearStep, setHearStep] = useState<number | null>(null);
  const [check, setCheck] = useState<LineCheck>(startLineCheck);
  const [lastHit, setLastHit] = useState<{ midi: number; right: boolean } | null>(null);
  const [why, setWhy] = useState(false);
  const [hideNames, setHideNames] = useState(false);

  const line = useMemo(() => hiddenLine(original, chords, voice), [original, chords, voice]);
  const { stops, ghost } = line;
  const steps = useMemo(() => lineSteps(stops), [stops]);
  const byId = useMemo(() => new Map(chords.map((c) => [c.id, c])), [chords]);
  const lineKey = stops.map((s) => `${s.chordId}:${s.note}`).join(" ");
  const ghostKey = ghost.map((r) => r.map((s) => s.chordId).join(",")).join("|");

  // A new line (the dial, the voice, another tune) starts the check over.
  const checkRef = useRef(check);
  useEffect(() => {
    const fresh = startLineCheck();
    checkRef.current = fresh;
    setCheck(fresh);
    setLastHit(null);
  }, [lineKey]);

  // ── the overlay sits in #lead-sheet-bars, on the lead sheet's own coordinates ──
  // The slot itself renders above the bars (right under the transport row), so this panel's
  // controls are there; the phrase ribbons belong under the sheet, so they go to a box placed
  // right after #lead-sheet-bars (a sibling, not a child: a child would stretch the overlay).
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [below, setBelow] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const el = document.getElementById("lead-sheet-bars");
    if (!el) return;
    const before = el.style.position;
    el.style.position = "relative";
    const under = document.createElement("div");
    under.setAttribute("data-hidden-line-below", "");
    el.after(under);
    setHost(el);
    setBelow(under);
    return () => {
      el.style.position = before;
      under.remove();
      setHost(null);
      setBelow(null);
    };
  }, []);

  const geo = useMemo(() => sheetGeometry(tune, perSystem, lastBar), [tune, perSystem, lastBar]);
  // a system with a crowded bar (4+ chords, size-16 symbols) moves its line to a ribbon under the sheet
  const ribbons = useMemo(() => ribbonSystems(chords, perSystem, lastBar), [chords, perSystem, lastBar]);
  const crowdedSys = new Set(ribbons.map((r) => r.sys));
  const inGutter = (sys: number) => !crowdedSys.has(sys);
  const ribbonKey = ribbons.map((r) => r.sys).join(",");
  const onSheet = (s: LineStop) => s.at.bar <= lastBar;
  const shown = (s: LineStop) => onSheet(s) && inGutter(geo.sys(s.at.bar));
  const midis = [...stops, ...ghost.flat()].map((s) => s.midi);
  const lo = Math.min(...midis);
  const hi = Math.max(...midis);
  const pt = (s: LineStop) => ({
    x: geo.beatX(s.at.bar, s.at.beat) + NODE_DX,
    y: gutterY(geo.y0(s.at.bar), s.midi, lo, hi),
    sys: geo.sys(s.at.bar),
    bar: s.at.bar,
  });
  const yOf = (top: number, midi: number) => gutterY(top, midi, lo, hi);
  const runPoints = (ss: LineStop[]): RunPoint[] => ss.map((s) => ({ bar: s.at.bar, beat: s.at.beat, midi: s.midi, key: s.chordId }));

  const playMode = mode === "play";
  const stepAt = steps[check.step];
  const slipKey = steps.filter((i) => check.marks[i]?.slip).join(",");

  const roughRef = useRef<SVGGElement>(null);
  useRough(
    roughRef,
    (rc, add) => {
      /** One stretch of line between two stops: a tie arc on a held note, else a stroke (split at a line break). */
      const seg = (sa: LineStop, sb: LineStop, opts: Record<string, unknown>, hold: boolean, key: string) => {
        const a = pt(sa);
        const b = pt(sb);
        if (a.sys !== b.sys) {
          splitAtBreaks(geo, runPoints([sa, sb]), yOf).forEach((part, k) => {
            if (!inGutter(part.sys)) return; // that system's piece is drawn in its ribbon
            for (let i = 1; i < part.points.length; i++) {
              const p = part.points[i - 1];
              const q = part.points[i];
              add(rc.line(p.x, p.y, q.x, q.y, { ...opts, seed: seedOf(`${key}:${k}:${i}`) }));
            }
          });
          return;
        }
        const o = { ...opts, seed: seedOf(key) };
        if (hold) add(rc.path(`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 8} ${b.x} ${b.y}`, o));
        else add(rc.line(a.x, a.y, b.x, b.y, o));
      };

      // the written line, dashed and faint, only where the reharm leaves it; a run that crosses a
      // line break ends at the right edge and picks up again at the start of the next line
      const before = { ...GHOST_STROKE, strokeLineDash: [...GHOST_STROKE.strokeLineDash] };
      for (const run of ghost) {
        for (const part of splitAtBreaks(geo, runPoints(run.filter(onSheet)), yOf)) {
          if (!inGutter(part.sys)) continue;
          for (let i = 1; i < part.points.length; i++) {
            const p = part.points[i - 1];
            const q = part.points[i];
            const node = rc.line(p.x, p.y, q.x, q.y, { ...before, seed: seedOf(`ghost:${p.key}-${q.key}`) });
            node.setAttribute("opacity", "0.65");
            add(node);
          }
        }
      }

      // the line as it is now: solid ink, dimmed to a dashed trace while you play it
      const now: Record<string, unknown> & { stroke: string } = playMode ? { ...PLAY_STROKE, strokeLineDash: [...PLAY_STROKE.strokeLineDash] } : { ...NOW_STROKE };
      for (let i = 1; i < stops.length; i++) {
        if (!onSheet(stops[i])) continue;
        const a = pt(stops[i - 1]);
        const b = pt(stops[i]);
        if (a.sys === b.sys && !inGutter(a.sys)) continue;
        seg(stops[i - 1], stops[i], now, stops[i].semitones === 0, `line:${stops[i].chordId}:${stops[i].note}`);
        // a chromatic step gets a small pen nib tick across its middle
        if (Math.abs(stops[i].semitones) === 1 && a.sys === b.sys) {
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          add(rc.line(mx - 2, my + 3, mx + 2, my - 3, { stroke: now.stroke, strokeWidth: 1.6, roughness: 0.6, seed: seedOf(`tick:${stops[i].chordId}`) }));
        }
      }

      // red teacher's pen round a stop you missed
      for (const i of steps) {
        if (!check.marks[i]?.slip || !shown(stops[i])) continue;
        const p = pt(stops[i]);
        add(rc.ellipse(p.x, p.y, 26, 20, { stroke: pen.red, strokeWidth: 2.2, roughness: 1.7, seed: seedOf(`slip:${stops[i].chordId}`) }));
      }
    },
    [lineKey, ghostKey, geo, playMode, slipKey, lo, hi, ribbonKey],
  );

  // the stop under the band's playhead (or under the audition's step), blotted on the beat
  const playheadIdx = useMemo(() => {
    if (!playing || !playhead) return null;
    let idx: number | null = null;
    stops.forEach((s, i) => {
      if (s.at.bar < playhead.bar || (s.at.bar === playhead.bar && s.at.beat <= playhead.beat)) idx = i;
    });
    return idx;
  }, [playing, playhead, stops]);
  const blotIdx = mode === "hear" ? hearStep : playheadIdx;

  // ── pass 1: hear the line (an audition through the player facade; the band is left alone) ──
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const stopHearing = () => {
    player.stopScore();
    setHearStep(null);
    setMode((m) => (m === "hear" ? "idle" : m));
  };
  const hear = async () => {
    if (mode === "hear") return stopHearing();
    const { events, steps: times } = lineScore(stops, chords, tune.tempo, tune.meter[0], true);
    setMode("hear");
    await player.playScore(events, times, (i) => {
      if (i === null) {
        setHearStep(null);
        setMode((m) => (m === "hear" ? "idle" : m));
      } else setHearStep(i);
    });
  };
  useEffect(() => {
    if (playing && modeRef.current === "hear") stopHearing();
  }, [playing]);
  useEffect(
    () => () => {
      if (modeRef.current === "hear") player.stopScore();
    },
    [],
  );

  // ── pass 2: the voice dropped, you play it (noteBus only: MIDI, on-screen keys, QWERTY) ──
  const onNote = (midi: number) => {
    const c = checkRef.current;
    const next = checkLineNote(stops, c, midi);
    const right = next.step > c.step;
    if (right) {
      // your note completes the chord: the shell sounds under it, the line's voice left out
      const s = stops[steps[c.step]];
      const chord = byId.get(s.chordId);
      if (chord) void player.playNotes(shellMidis(s, chord), 1.2, 0, 0.4);
    }
    checkRef.current = next;
    setCheck(next);
    setLastHit({ midi, right });
  };
  useNoteBus((m) => {
    if (m.type === "on") onNote(m.note);
  }, playMode);
  const togglePlay = () => {
    if (mode === "hear") stopHearing();
    const fresh = startLineCheck();
    checkRef.current = fresh;
    setCheck(fresh);
    setLastHit(null);
    setMode(playMode ? "idle" : "play");
  };

  const clean = lineClean(check);
  const readout = lineCheckReadout(stops, check, voice);
  const sentence = lineSentence(line);
  // "Original" view shows the written changes whatever the dial says, so the level sentence follows what is shown
  const explain = lineExplain(voice, view === "original" ? 0 : level, ghost.some((run) => run.some(onSheet)));
  const firstChanged = stops.findIndex((s) => s.changed);
  const roles = lineRoles(stops, Math.max(0, firstChanged - 1), 5, voice);
  const hasSub = moves.some((m) => m.category === "dominant-sub");
  const namesOn = !(playMode && hideNames);

  // the keys for "Now you play it": the line's own register, a white key either side
  const { low: kLo, high: kHi } = playItRange(stops.map((s) => s.midi));
  // with QWERTY on, the computer key on each piano key (follows Z / X); never on a touch-first device
  const qw = useQwerty();
  const letters = playItLetters(qw, touchFirst, kLo, kHi, QWERTY_LABELS);
  const rightMidis = steps.filter((i) => check.marks[i]?.right).map((i) => stops[i].midi);

  const overlay = (
    <svg
      viewBox={`0 0 ${geo.W} ${geo.H}`}
      preserveAspectRatio="xMidYMid meet"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      aria-hidden
      data-hidden-line-overlay
    >
      {/* the line's own lane: a faint band per system, between the chord symbols and the staff */}
      {Array.from({ length: Math.ceil(lastBar / perSystem) }, (_, k) => k)
        .filter(inGutter)
        .map((k) => {
          const r = laneRect(geo, k);
          return <rect key={`lane${k}`} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill={LANE_FILL} data-hidden-line-lane={k} />;
        })}
      {blotIdx !== null && stops[blotIdx] && shown(stops[blotIdx]) && (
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
      {steps
        .filter((i) => check.marks[i]?.right && shown(stops[i]))
        .map((i) => (
          <circle key={`ok${i}`} cx={pt(stops[i]).x} cy={pt(stops[i]).y} r={9} fill={wash.sage} opacity={0.7} className="wash" style={{ filter: "var(--wash-filter)" }} />
        ))}
      <g ref={roughRef} />
      {stops.map((s, i) => {
        if (!shown(s)) return null;
        const p = pt(s);
        const mark = check.marks[i];
        const isStep = steps.includes(i);
        const dim = playMode && !(mark?.right ?? false);
        const plain = simplifyNote(s.note);
        return (
          <g key={`${s.chordId}@${level}@${voice}`} className={s.changed ? "dial-snap" : undefined} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            {mark?.right ? (
              <VerdictMark verdict="chord-tone" cx={p.x} cy={p.y} r={4.5} />
            ) : mark?.slip ? (
              <VerdictMark verdict="avoid" cx={p.x} cy={p.y} r={4.5} />
            ) : (
              <circle cx={p.x} cy={p.y} r={NODE_R} fill={dim ? ink.soft : LINE_INK} />
            )}
            {playMode && i === stepAt && <circle cx={p.x} cy={p.y} r={7} fill="none" stroke={ink.deep} strokeWidth={1.2} strokeDasharray="2 2" />}
            {namesOn && isStep && (
              <text
                x={p.x + 6}
                y={p.y + 4}
                className="font-marker"
                fontSize={12}
                fontWeight={700}
                fill={dim ? ink.soft : LINE_INK}
                stroke={paper.light}
                strokeWidth={3}
                paintOrder="stroke"
              >
                {prettyNote(s.note)}
                {plain !== s.note && (
                  <tspan fill={ink.soft} fontSize={9} fontWeight={400}>
                    {` =${prettyNote(plain)}`}
                  </tspan>
                )}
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
  );

  return (
    <div className="mt-3" data-hidden-line>
      {host && createPortal(overlay, host)}
      {below &&
        ribbons.length > 0 &&
        createPortal(
          ribbons.map((r) => (
            <PhraseRibbon
              key={r.sys}
              rib={r}
              chords={chords}
              stops={stops}
              ghost={ghost}
              bpb={tune.meter[0]}
              W={perSystem === 4 ? 1000 : 400}
              lo={lo}
              hi={hi}
              playMode={playMode}
              check={check}
              steps={steps}
              stepAt={stepAt}
              blotIdx={blotIdx}
              namesOn={namesOn}
              nodeKey={`${level}@${voice}`}
            />
          )),
          below,
        )}
      <SketchRule seed={seedOf("hidden-line")} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="ink-wobble font-marker text-lg font-bold uppercase md:text-xl">The Hidden Line</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {clean && <CleanStamp />}
          <LineChip shown onToggle={onHide} touchFirst={touchFirst} />
        </div>
      </div>
      {!playMode && (
        <p className="mt-1 font-hand text-sm text-ink-soft" data-hidden-line-explain>
          {explain.join(" ")}
        </p>
      )}
      <div role="group" aria-label="Which voice the line follows" className="mt-2 flex flex-wrap gap-2">
        {LINE_VOICES.map((v) => (
          <button key={v} type="button" aria-pressed={voice === v} onClick={() => setVoice(v)} className={pill(voice === v, touchFirst)}>
            {voice === v ? "● " : "○ "}
            {VOICE_LABEL[v]}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => void hear()} disabled={playing || playMode} className={pill(mode === "hear", touchFirst)}>
          {mode === "hear" ? "■ Stop" : "▶ Hear the line"}
        </button>
        <button type="button" aria-pressed={playMode} onClick={togglePlay} className={pill(playMode, touchFirst)}>
          🎹 {playMode ? "Done playing" : "Now you play it"}
        </button>
        {playMode && (
          <button type="button" aria-pressed={hideNames} onClick={() => setHideNames((h) => !h)} className={pill(hideNames, touchFirst)}>
            {hideNames ? "Show note names" : "Hide note names"}
          </button>
        )}
      </div>
      <p className="mt-2 font-hand">{sentence}</p>
      {playMode && (
        <p key={readout} aria-live="polite" className={`animate-ink-in mt-1 font-marker ${clean ? "text-sage-ink" : check.marks[stepAt]?.slip || (check.done && !clean) ? "text-pen" : ""}`}>
          {readout}
        </p>
      )}
      <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <button
          type="button"
          aria-expanded={tour.open}
          onClick={() => setTour(tourOpen(tour))}
          className="cursor-pointer font-marker text-ink-soft underline decoration-dotted"
          data-hidden-line-tour-link
        >
          {TOUR_LINK} {tour.open ? "▾" : "▸"}
        </button>
        {hint && !tour.done && !tour.open && <span className="font-hand text-sm text-ink-soft">{TOUR_HINT}</span>}
        <button type="button" aria-expanded={why} onClick={() => setWhy((w) => !w)} className="cursor-pointer font-marker text-ink-soft underline decoration-dotted">
          Why this line {why ? "▾" : "▸"}
        </button>
      </div>
      <LineTour tour={tour} onNext={() => endTour(tourNext(tour, TOUR_STEPS.length))} onSkip={() => endTour(tourSkip(tour))} />
      {why && (
        <div className="animate-ink-in mt-1">
          <SketchRule seed={seedOf("hidden-line:why")} strokeWidth={1.1} />
          <p className="mt-1 text-sm">
            {voice === "tenor" ? (
              <>
                The tenor is an inner voice under the <GlossaryChip term="guide tones" />: it may sit on any note of the chord or a tension it lists (never the root,
                which the bass has), and it moves to the nearest one on each change, so it holds or slides a half step wherever it can.
              </>
            ) : (
              <>
                The line walks the <GlossaryChip term="guide tones" />: each note is the chord's 3rd or 7th, and it moves to the nearest one on the next change.
              </>
            )}
            {hasSub && voice !== "tenor" && (
              <>
                {" "}Over a <GlossaryChip term="tritone sub" /> the same two notes swap jobs: the old 7th becomes the new 3rd, so the line can hold still.
              </>
            )}
          </p>
          {roles.length > 0 && <p className="mt-1 font-marker text-sm text-ink-soft">{roles.join(" → ")}</p>}
        </div>
      )}
      {playMode && (
        <SketchBox seed={seedOf("hidden-line:keys")} className="mt-3" innerClassName="p-2">
          <PenKeyboard
            low={kLo}
            high={kHi}
            slim
            short={narrow}
            showSplit={false}
            played={lastHit ? [lastHit.midi] : []}
            ticks={rightMidis}
            wrong={lastHit && !lastHit.right ? [{ midi: lastHit.midi, label: `✕ ${prettyNote(spellChroma(lastHit.midi))}` }] : []}
            check={clean}
            keyLetters={letters}
            onKey={pressKey}
          />
        </SketchBox>
      )}
      {/* the panel sits between the transport row and the bars: a closing rule keeps it its own lane */}
      <SketchRule seed={seedOf("hidden-line:end")} className="mt-3" />
    </div>
  );
}

/** A crooked red rubber stamp, like the Original Composition one (OriginalStamp.tsx). */
function CleanStamp() {
  const g = useRef<SVGGElement>(null);
  const seed = seedOf("stamp:clean");
  useRough(
    g,
    (rc, add) => {
      add(rc.rectangle(3, 3, 114, 40, { seed, stroke: pen.red, strokeWidth: 2.4, roughness: 1.3, bowing: 0.6 }));
      add(rc.rectangle(8, 8, 104, 30, { seed: seed + 1, stroke: pen.red, strokeWidth: 1.1, roughness: 1.1, bowing: 0.4 }));
    },
    [seed],
  );
  return (
    <svg role="img" aria-label="Clean" viewBox="0 0 120 46" className="animate-ink-in pointer-events-none w-28 -rotate-12 select-none overflow-visible opacity-90">
      <rect x={6} y={6} width={108} height={34} fill={wash.sage} opacity={0.5} className="wash" style={{ filter: "var(--wash-filter)" }} />
      <g ref={g} />
      <text x={60} y={31} textAnchor="middle" className="font-marker" fontSize={22} fontWeight={700} letterSpacing={3} fill={pen.red} style={{ filter: "var(--wobble-filter)" }}>
        CLEAN
      </text>
    </svg>
  );
}
