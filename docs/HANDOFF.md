# Handoff (2026-12-01, lab unit u206: The Hidden Line, first slice)

Previous handoff (Harmony Catcher, session 25): `git show def4dcc:docs/HANDOFF.md`.

## Goal
Build The Hidden Line (docs/DESIGN.md, Option A "Pencil-Margin Thread") behind `?line=1` in Study, additive only.
Itai approved the design 2026-11-30 (lab DECISIONS.md): line over the lead sheet, behind `?line=1`, 2-marked-line mount.

## Done (branch `lab/hidden-line`, local only, not pushed)
- 05e8870 theory-core `src/hiddenLine.ts` (+63 tests in `test/hiddenLine.test.ts`):
  - `threadLine` / `hiddenLine`: guide-tone line (start on 3rd or 7th, nearest motion, ties go down) over the shown changes;
    on chords the reharm leaves alone it rejoins the written line when that note is a step or less away.
  - L0 ghost runs = where the shown line leaves the written one (with a shared stop each side). Empty at L0.
  - `lineSentence` (plain idea), `lineRoles` (expert layer), `checkLineNote` / `lineCheckReadout` (play-it reducer, pitch class).
- 41356ae web `apps/web/src/components/line/` (+23 tests):
  - `lineFlag.ts` latches `?line=1` at module load (writeDeepLink strips unknown params later).
  - `HiddenLineSlot.tsx` returns null when off; lazy-loads `HiddenLine.tsx` inside PanelBoundary when on.
  - `HiddenLine.tsx`: portal SVG overlay into `#lead-sheet-bars` (sets position: relative only when on), Rough.js thread,
    tie arcs on holds, nib ticks on half steps, dashed L0 ghost, red-pen ellipse + VerdictMark on slips, sage wash on
    right notes, dial-snap on changed nodes, beat-blot under the band playhead or the audition step, CLEAN stamp.
    Strip: voice pills (3rd→7th, 7th→3rd), Hear the line (player.playScore: shell + line forward), Now you play it
    (noteBus, step by step, shell sounds under each right note), Hide note names, Why this line (GlossaryChips), PenKeyboard.
  - `lineGeometry.ts` copies LeadSheet.tsx layout; `lineGeometry.test.ts` reads LeadSheet.tsx and fails on drift.
  - `lineScore.ts`: audition events (pure).
  - App.tsx: exactly 2 lines, both marked `[hidden-line]` (import + mount after the fold button). LeadSheet.tsx untouched.
- Checks: root typecheck clean; tests 1274 core + 54 api + 282 web = 1610 (baseline 1211 + 54 + 259 = 1524).

## Not checked
- NOT checked in a browser (free RAM 0.33-0.73 GB, no dev server this run). Collisions with ledger-line melody notes,
  wash labels and crowded 4-chord bars are unverified; note-name halos and the stamp's look too.

## Next 3 steps
1. Browser check: `npm run dev:demo`, open Study with `?line=1`; dial L0-L4, both voices, phone width (2 bars/line, fold),
   Ink / Northgate / Panam themes, Hear the line, Now you play it with on-screen keys (Study only: nothing is saved).
2. Design gaps: Tenor voice pill (chromatic tenor line at L3/L4); 4-bar ribbon fallback when a bar holds >= 4 chords;
   ghost carried across a line break (now skipped there).
3. Pass 2 in time: drop the voice from the band itself (engine/player change, so REWORK territory: ask Itai first).

## Decisions + why
- Mount after the fold button (DESIGN §8 phone sketch puts the strip under "Show all 12 bars"), still inside the lead sheet box.
- JSX comment glued to the element (`{/* [hidden-line] */}<HiddenLineSlot …/>`) so no whitespace text node is added.
- "Hear the line" is a player.playScore audition, not a band change: keeps the feature additive (band/engine untouched).
- Play-it is step by step (each new note, holds not replayed), so it works without the band and with any keyboard range.
- Rejoin rule (<= 2 semitones) keeps now-vs-before contrast to the bars the reharm really changes.
- Nothing is written anywhere (no storage, no /api), so demo mode needs no special case; a test scans the folder.

## Gotchas
- `lineGeometry.ts` must change with LeadSheet.tsx layout; the drift test names the exact formulas.
- `HiddenLineSlot` must keep `if (!LINE_ON) return null;` first (a test checks the text) so flag-off mounts nothing.
- Vitest here is node-only (no DOM); the flag-on test stubs `window` and re-imports the module.
