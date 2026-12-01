# Handoff (2026-12-01, lab task hl-0b-fixes: The Hidden Line, queue item 0b)

Earlier handoffs: `git show f5e50ed:docs/HANDOFF.md` (UX pass), `6a609e8` (ribbon + QWERTY), `c6cc9ab`, `1cea208`.
Design: docs/DESIGN.md §1 (mount, now 3 marked lines). Decision relied on (lab DECISIONS.md 2026-12-01): Itai said
"looks good" to the UX pass; the chip stays in the line's own slot, no toolbar change. Merge answer on record:
"no, wait until it has been checked in a browser".

## Done (branch `lab/hidden-line`, local only, not pushed, not merged)
- 6f7ecc3 fix(hidden-line): chip under the transport row; keep ?line=1 in the address
  - (a) The marked `<HiddenLineSlot ... />` line in App.tsx moved from after the bars/fold button to directly under
    the TransportBar wrapper, still inside the lead sheet box. TransportBar and the toolbar are untouched.
    Hidden: the chip is its own row (mt-3) between the transport and the bars.
    Shown: heading, Hide chip, explanation, voice pills, Hear / Play-it controls sit there, closed by a SketchRule.
    The overlay still portals into `#lead-sheet-bars`; the phrase ribbons now portal into a box inserted right
    after `#lead-sheet-bars` (`data-hidden-line-below`), so they stay under the sheet. Removed on hide.
  - (b) `withLineFlag(search, on = LINE_ON)` in `lineFlag.ts`, re-exported from `HiddenLineSlot.tsx`. Off: input
    unchanged. On: exactly one `line=1` (first `line` param rewritten in place, extras dropped, else appended),
    other params kept as written (no URLSearchParams re-encoding). `?line=0` with the flag on becomes `line=1`.
  - App.tsx now has 3 `[hidden-line]` lines: the import (now also names `withLineFlag`), the rewrite line
    `const next = withLineFlag(writeDeepLink(linkState)); // [hidden-line]`, and the moved slot line.
    Share link (`shareLink`) and `deepLink.ts` unchanged.
- Tests: lineFlag.test.ts +7 (withLineFlag off/empty/other params/already present/idempotent/`?line=0`, re-export;
  3 marked lines; slot after TransportBar and before LeadSheet; overlay + ribbon portals relative to the bars).
- Check: `npm run typecheck` clean; `npm test` 1320 core + 54 api + 344 web (was 337). `git grep -c` = 3.

## NOT checked: no browser check this run
- Free RAM was 0.5 GB (brief), 0.36 GB measured, under the lab's 1.5 GB floor: no dev server, no browser, no shots.
- So Itai's merge condition ("wait until it has been checked in a browser") is STILL OPEN. Do not merge yet.
- Unseen: the chip row under the transport at 400 px (2 bars a system), the shown panel pushing the bars down, the
  play-it keyboard now above the sheet, ribbons below the sheet and above the fold button, all 3 themes.

## Next 3 steps
1. Browser check when free RAM >= 1.5 GB: Study `?line=1`, chip off/on, reload keeps `?line=1`, tour, a crowded bar
   (ribbon under the sheet), fold button, 400 px, Ink / Northgate / Panam. Never the Coach page.
2. If the shown panel above the bars feels heavy, consider portalling the play-it keyboard below the bars too
   (inside components/line only).
3. Then Itai decides the merge of `lab/hidden-line` (the lab never merges or pushes).

## Decisions + why
- Ribbons portalled below the bars, not kept in the slot: they are labelled "the line runs here instead" for a
  system of the sheet and were designed as a strip under it. A child of #lead-sheet-bars would stretch the overlay
  (absolute inset-0), so the box is a sibling.
- Controls stay in the slot: the Hide chip stays where the user pressed Show.
- The import line changed too: the brief's route for naming `withLineFlag` without a 4th line.

## Gotchas
- `HiddenLineSlot` must keep `if (!LINE_ON) return null;` first (tests render it with react-dom/server).
- The inserted ribbon box is a foreign node in a React-owned div; React appends the fold button after it. Harmless.
- `lineTourState.ts`, not `lineTour.ts` (Windows case clash with `LineTour.tsx`). Vitest is node-only.
