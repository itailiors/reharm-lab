# Handoff (2026-12-01, lab task hl2-tenor-ghost: The Hidden Line, second slice)

First-slice handoff: `git show 1cea208:docs/HANDOFF.md`. Design: docs/DESIGN.md (Option A).

## Goal
Build The Hidden Line behind `?line=1` in Study, additive only. Itai approved the design 2026-11-30 (lab DECISIONS.md):
line over the lead sheet, behind `?line=1`, 2-marked-line mount. This slice: HANDOFF step 2's Tenor pill and ghost gaps.

## Done (branch `lab/hidden-line`, local only, not pushed)
- 05e8870, 41356ae, 1cea208: first slice (guide-tone line, L0 ghost, overlay + play-it strip, handoff).
- 78e2a59 Tenor voice:
  - theory-core `LineVoice` = "3rd" | "7th" | "tenor". `lineTargets(c, "tenor")`: every chord tone and listed tension
    but the root. Starts on the 5th, always nearest motion (hold > half step > rest, ties down); rejoins the written
    tenor only when it is as near. `HiddenLine.voice` added.
  - Words: tenor sentence opens "The tenor creeps through the changes", half-step runs told as one "creep";
    `lineRoles(..., voice)` adds "½ step down" etc.; `lineCheckReadout(..., voice)` names the tenor on a clean pass and
    the direction on a slip. `checkLineNote` unchanged (voice-agnostic over `lineSteps`), tested on a tenor line.
  - Co-op Blues L3 tenor, hand-checked in the test: C B♭ B♭ A B♭ A A♭ A♭ A G G♭ F F F♭ D E♭ D E
    (bars 8-11 G → G♭ → F ~ F → F♭ → D, the DESIGN §3 L3 example).
  - web: `linePills.ts` (VOICE_LABEL + pill), (○ Tenor) pill; strip pills get `inline-flex min-h-11` on touchFirst.
    "Why this line" has tenor wording; the tritone-sub sentence shows for guide voices only.
- bedb784 Ghost across line breaks: `splitAtBreaks(geo, run, yOf)` in lineGeometry.ts (pure): one polyline per system,
  ends at the right edge, resumes at the next system's left edge, crosses a skipped system edge to edge.
  Used for the dashed ghost and for the solid line's cross-break strokes. `sysTop`/`sysLeft` added to SheetGeometry.
- Checks: typecheck clean; tests 1320 core + 54 api + 292 web = 1666 (baseline 1274 + 54 + 282 = 1610).
- App.tsx still exactly 2 `[hidden-line]` lines; LeadSheet.tsx, player.ts, engine.ts untouched.

## Not checked
- NOT checked in a browser (this task excluded it). Tenor pill wrap at 400 px, ghost pieces at the break, and the
  44 px pills on a touch-first device are unverified.

## Next 3 steps
1. Browser check: `npm run dev:demo`, Study with `?line=1`; dial L0-L4 x 3 voices, phone width (2 bars/line, fold),
   ghost at bars 4/5 (desktop) and 2/3, 4/5 (phone); Ink / Northgate / Panam; Hear the line; Now you play it.
2. Remaining design gap: 4-bar ribbon fallback when a bar holds >= 4 chords (DESIGN §5).
3. Pass 2 in time: drop the voice from the band itself (engine/player change = REWORK: ask Itai first).

## Decisions + why
- Tenor excludes the root: with it, over a chromatic bass (A♭9 Gm7 G♭13) the tenor shadowed the roots in octaves.
- Tenor rejoin = only as near as its nearest move, so the nearest-motion property holds strictly (tested).
- At L0-L2 and much of L3 the tenor coincides with the 3rd line once they meet; spec says that is fine. It differs at
  the start (5th) and wherever tensions/5ths are nearer (L3 bar 11-12: E♭ D E vs C B♭ B♭).
- A skipped system is crossed at the earlier note's height (matches the old end-at-a.y / resume-at-b.y rule).

## Gotchas
- `lineGeometry.ts` must change with LeadSheet.tsx layout; the drift test names the exact formulas.
- `HiddenLineSlot` must keep `if (!LINE_ON) return null;` first (a test checks the text).
- Vitest is node-only (no DOM): keep drawing logic in pure helpers (splitAtBreaks, linePills) to test it.
