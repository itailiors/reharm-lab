# Handoff (2026-12-07, v1 item 3: hero demo)

## Goal
Work through the v1 plan (`docs/plans/v1-focus.md`) in order: make the reharm dial the hook. Melody import on real hardware is still waiting on Itai.

## Done
- This branch (see git log): v1 item 3, the hero demo.
  - `learn/heroDemo.ts`: `findHeroMove` derives the hero from the engine's accepted moves (first tritone sub whose V follows its ii and resolves to the tonic: Co-op Blues `dominant.tritoneSub@10.1`, bars 9–11); `heroStep` sequences the A/B (as written, reharm, twice); `linkSkipsHero`; `reharm.hero` = "done".
  - `components/learn/HeroDemoCard.tsx`: "Hear one move first" card above the toolbar in Study (it replaces the demo's one-line hint while shown). Live pill, the three bars with the V bar washed when reharmed, and the bass line.
  - `App.tsx`: start picks/selects the move, loops it, view "original", plays (restarting a band already playing). Swaps on the loop's last beat via `player.onPosition` (every Tone.Draw beat; React state would drop batched beats). After the last pass it stops on the next downbeat, marks heard (item 2) and done. Stop, Skip, the dial, another move or tune ends it; a stop during sample loading is honoured once the band starts.
  - e2e: two hero tests in `moves.spec.ts` (full A/B; the dial cancels it).
- v1 item 7, analytics events: `analytics.ts` `trackEvent` sends GoatCounter custom events (name only, no identifiers; no-op where the script isn't loaded, retries twice in production while it loads): "Today's reharm" (Daily pill and rail link), "Drill it in 12 keys" (Coach concept scope tab), "Listen-link open" (page opened from a deep link or Daily bridge), "Before/After" (move card and Coach lesson audition).
- v1 item 9, stale docs: Daily link in `docs/SEO.md` is `reharm-daily`; `STATE_OF_THE_UNION.md` counts now 22 rules, 10 claims, 32 concepts, tests 1531 + 54 + 400.
- v1 item 2, More tools (#64); item 1, "Drag the dial" (#59); PDF crop and OMR (#60); research notes (#61).

## In progress
- Nothing. Status-app task a71a8d917700 stays open until the iPad test.

## Next 3 steps
1. v1 item 4: iReal import in the first 60 seconds ("Try it on a tune you know"), chords only, kept in the browser; say plainly that melody checking applies where a melody exists.
2. v1 item 5: "Today's reharm" pill (date-seeded move, deep link into Study with Play ready; reuse `localPuzzleNumber` and the epoch in `dailyStatus.ts`).
3. Try "Read the notes" on an iPad (Itai), then mirror the model files and change `BASE` in `src/omr/reader.ts`.

## Decisions and why
- The hero is found, not hard-coded: rule 0 (never hard-code the reference tune's ids in the app); the unit test pins it to @10.1.
- The hero's own view flips don't count as "heard" (item 2's trigger skips them); it marks heard when the A/B finishes.
- A shared link (play, move, picks, keep, key, other tune) skips the hero; the app's own `?tune=&level=` address bar doesn't, so a reload still offers it.

## Gotchas
- Just after a start, Tone's transport can read "stopped" (start scheduled a hair ahead), so `playback.toggle()` can restart instead of stopping. Use `player.stop()` for programmatic stops.
- `playback.position` is React state: several Draw beats in one frame render once. Anything that must see every beat subscribes to `player.onPosition`.
- `storageKeys.test.ts` scans source for a quote or backtick followed by `reharm.`/`reharm:`, comments included.
- First-run hints are capped at 22 words (`chipText.test.ts`); hint copy changes also mean updating `e2e/learn.spec.ts`.
- Heavy property tests and the Coach phone e2e can time out under a full run on this PC; each passes alone.
- The e2e fixture seeds a key, so most specs are a returning browser; `moves.spec.ts` (`allMoves: false`) is a true first visit.
- A new export only its own file uses fails CI (knip). e2e runs against `dist-demo`: `npm run build:demo` first.
- Still open with Itai: the ⚙ counters.
