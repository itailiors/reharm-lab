# Handoff (2026-12-01, lab task hl2-ribbon-qwerty-check: The Hidden Line, third slice)

Earlier handoffs: `git show c6cc9ab:docs/HANDOFF.md` (tenor + ghost), `git show 1cea208:docs/HANDOFF.md` (first slice).
Design: docs/DESIGN.md (Option A, ribbon fallback in §5, play-it input §7-8).

## Goal
Build The Hidden Line behind `?line=1` in Study, additive only. Itai approved the design 2026-11-30 (lab DECISIONS.md):
line over the lead sheet, behind `?line=1`, 2-marked-line mount. This slice: the 4-bar ribbon fallback, QWERTY
letters on the play-it keys, and a browser check (skipped, see below).

## Done (branch `lab/hidden-line`, local only, not pushed)
- 05e8870, 41356ae, 1cea208: first slice. 78e2a59, bedb784, c6cc9ab: tenor voice, ghost across breaks.
- 416fe1b Phrase ribbon: `lineRibbon.ts` (pure) `ribbonSystems(chords, perSystem, lastBar)` picks the shown systems
  with a bar of >= 4 chords (counted like LeadSheet's size-16 rule; a drift test reads LeadSheet.tsx for it);
  `ribbonLayout` gives a crowded bar enough slots that no two onsets sit closer than one slot. `PhraseRibbon.tsx`
  draws that system's line in a SketchBox strip under the sheet: chord symbols repeated above a contour band,
  ties, nib ticks, dashed L0 ghost, blots, red pen, step ring. The gutter overlay skips that system and runs the
  neighbours to its edges. Ribbon = the crowded system (4 bars on desktop, 2 on a phone).
- 8f8e5e5 QWERTY letters: `playItKeys.ts` (pure) `playItRange` (moved out of HiddenLine) and `playItLetters`
  (qwerty.ts `QWERTY_LABELS` + live `base`, so Z / X moves them; none when QWERTY is off or on touchFirst).
  PenKeyboard's existing `keyLetters` prop prints them. qwerty.ts unchanged.
- lineFlag guard: HiddenLine may import exactly `{ QWERTY_LABELS, useQwerty }` from qwerty.ts (display only);
  writes-nothing and no-hex guards now cover the new files.
- Checks: typecheck clean; tests 1320 core + 54 api + 309 web = 1683 (previous slice 1666; +17 web).
- App.tsx still exactly 2 `[hidden-line]` lines; LeadSheet.tsx, player.ts, engine.ts, midi/ untouched.

## Not checked
- Browser check SKIPPED: free RAM was 1.34 GB (< 1.5 GB lab floor), twice. No screenshots, nothing in the
  browser verified: ribbon look and phone width, letters on the keys, L0/L4, 3rd->7th vs Tenor, collisions
  (ledger-line melody notes vs the gutter line, wash labels, CLEAN stamp).
- Unknown whether any bundled tune at L0-L4 actually reaches 4 chords a bar (so whether the ribbon ever shows
  without an iReal import). Count `text[font-size="16"]` in `#lead-sheet-bars` per level to find one.

## Next 3 steps
1. Browser check when RAM allows: `npm run dev:demo -w @reharm/web` (static demo, no /api), Study `?line=1`;
   L0 and L4, 3rd->7th and Tenor, a crowded-bar ribbon, ~400 px, play-it with QWERTY on (press M). Screenshots to
   `_lab/runs/2026-12-01-hidden-line-2/shots/`. Never the Coach page.
2. Fix whatever the screenshots show (gutter collisions with ledger-line notes and wash labels are the risk).
3. REWORK awaiting Itai: pass 2 "drop the voice from the band" (engine/player change). Do not build without his yes.

## Decisions + why
- Ribbon covers the crowded system, not a fixed 4-bar window: on a phone a 4-bar ribbon at ~360 px would be more
  cramped than the gutter it replaces; on desktop the system is the 4-bar phrase anyway.
- Ribbon spacing by slots per bar (tightest onset gap), not by time alone: the whole point is room per chord.
- `PhraseRibbon.tsx`, not `LineRibbon.tsx`: Windows' case-insensitive resolver would clash with `lineRibbon.ts`.

## Gotchas
- `lineGeometry.ts` and `lineRibbon.ts` mirror LeadSheet.tsx; the drift tests name the exact strings.
- `HiddenLineSlot` must keep `if (!LINE_ON) return null;` first (a test checks the text).
- Vitest is node-only: keep logic in pure helpers. playItKeys.test mocks `audio/player` to import qwerty.ts.
