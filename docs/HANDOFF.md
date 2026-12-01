# Handoff (2026-12-01, lab task hl3-ux-pass: The Hidden Line, UX pass)

Earlier handoffs: `git show 6a609e8:docs/HANDOFF.md` (ribbon + QWERTY), `c6cc9ab` (tenor + ghost), `1cea208` (first slice).
Design: docs/DESIGN.md. Decision relied on (lab DECISIONS.md 2026-12-01): Itai asked for better explanation, maybe a
tutorial, the ability to hide it ("shown only when people want it"), and a more separate line; goal "to not clog up the
app". CEO default, not Itai's: the chip lives in the line's own slot and the line starts hidden (no toolbar change).

## Done (branch `lab/hidden-line`, local only, not pushed)
- a621fe3 UX pass, all inside `apps/web/src/components/line/` (App.tsx, LeadSheet.tsx, toolbar untouched):
  - Hidden by default: with `?line=1` the slot is one chip, "○ Show the hidden line". Hidden = no overlay, ribbon,
    pills, play-it strip or text, and the HiddenLine chunk is not fetched. "● Hide line" sits in the line's heading.
    Remembered in localStorage `reharm.line.shown` (`linePrefs.ts`, every access in try/catch; hidden if it throws).
  - Plain words (`lineCopy.ts`): one sentence for what the line is (per voice), one per dial level ("Colour: more
    chords are swapped, ..."), one for the dashed ghost (only when drawn). Shown under the heading, hidden while playing.
  - Tour (`lineTourState.ts` pure, `LineTour.tsx`): 4 steps in the slot, opened only by "How it works ▸" (shown only
    when the line is on). Skip / Next / Done. `reharm.line.tourDone` on finish or skip. One-time hint "New here? Four
    short steps." next to the link, at most once (`reharm.line.hintSeen`). Never opens by itself.
  - Own lane (`lineStyle.ts`): line, dots and note names in sage ink (chords are ink, move labels ink-soft), stroke 2.6
    (staff 1.4, ghost 1.3), roughness 0.9. A faint sage band per system: LANE y0+65..83 (chord baseline 62, staff 84;
    GUTTER now 69..79 so every dot fits). The phrase ribbon gets the same band (35..73). No new colours, no loops.
- Tests: lineCopy (one sentence, <= 120 chars, no jargon, per level/voice/ghost), lineTourState (order, skip on every
  step, done persisted, never auto-opens, hint once), linePrefs (defaults, throwing store, lineStyle tokens),
  lineGeometry (lane clear of chords/staff/bar number, dots inside it, ribbon lane, 400-unit crowded bar), lineFlag
  (hidden slot = one button, no overlay/pills, also when storage throws; storage only in linePrefs.ts, 3 keys).
- Check: `npm run typecheck` clean; `npm test` 1320 core + 54 api + 337 web = 1711 (was 1683; +28 web).

## How to try it
`npm run dev:demo -w @reharm/web`, open Study with `?line=1`. You see one chip under the lead sheet. Press it: the
line, its lane, the plain sentences and "How it works ▸". Press "Hide line" and reload: it stays hidden.

## Not checked (no visual check at all)
- Free RAM was 0.32 GB (brief), 0.48 and 1.06 GB measured (lab floor 1.5 GB): no dev server, no browser, no screenshots, no e2e.
- Unseen: the sage line and lane band in Ink / Northgate / Panam, the band's tint strength (9%), chip and tour at
  400 px, the lane against ledger-line melody notes and sage (voicing/modal) move washes, the CLEAN stamp next to the
  chip on a phone. e2e specs were not run (a grep finds none that mention the line).

## For Itai: approve or ignore
- Merge `lab/hidden-line` (whole feature, still only behind `?line=1`, starts hidden), or ignore the branch.
- To judge: does the sage line read apart from the chords, and is the default-hidden chip enough "shown only when you want it"?

## Next 3 steps
1. Browser check when RAM >= 1.5 GB: Study `?line=1`, chip off/on, tour 1-4 and Skip, L0 vs L4, a crowded bar, 400 px,
   all 3 themes. Screenshots to `_lab/runs/2026-12-01-hidden-line-3/shots/`. Never the Coach page.
2. Tune what the shots show (band tint, sage vs a sage move wash, label halo).
3. REWORK still awaiting Itai: pass 2 "drop the voice from the band" (engine/player change). Not built.

## Decisions + why
- Prefs in localStorage even in the static demo: they are viewer preferences like the theme or Reveal panels, not
  practice data; DESIGN.md §7's "demo writes nothing" is about the play-it check, which still writes nothing.
- Sage ink for the line: the one existing token apart from the chord ink, move labels and red pen; it is also the
  tenor colour in the Northgate Glow video palette. In play mode the line still dims to dashed ink-soft.
- The explanation hides while you play (the readout is the focus there): show less when in doubt.
- One commit for steps 1-4: they share HiddenLine.tsx, and each split state would not typecheck.

## Gotchas
- `lineTourState.ts`, not `lineTour.ts`: Windows' case-insensitive resolver would clash with `LineTour.tsx`.
- `HiddenLineSlot` must keep `if (!LINE_ON) return null;` first; the hidden-state test renders it with react-dom/server.
- Vitest is node-only: keep logic in pure helpers. lineGeometry/lineRibbon mirror LeadSheet.tsx (drift tests).
