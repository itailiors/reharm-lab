# Handoff (2026-12-06, v1 item 2: progressive disclosure)

## Goal
Work through the v1 plan (`docs/plans/v1-focus.md`) in order: make the reharm dial the hook. Melody import on real hardware is still waiting on Itai.

## Done
- This branch (see git log): v1 item 2, progressive disclosure.
  - `ModeSwitch.tsx`: the tabs are Study | Coach, plus the page you're on if it came from More tools. "⋯ More tools" (`MoreMenu.tsx`, `MoreItem`) is on every page and absorbed the old "⋯ More": Practice, Voicings, Changes, then Study's X-ray & Proof, Solo heatmap, Share, shortcuts, pedal link.
  - `learn/moreTools.ts`: stage new → heard → seen in `reharm.moreTools`. App marks "heard" after one full pass of the band's loop with moves on the sheet, or a Before/After flip while playing. Heard brings Study's folded "Solo over it" back and puts a one-time dot on More tools. Browsers with any earlier `reharm.` key start at "seen".
  - The popover slides left to stay on screen on a phone and closes on a width change.
  - e2e: `openTool(page, name)` in `e2e/fixtures.ts` replaces tab clicks for Practice/Voicings/Changes; new first-visit test in `moves.spec.ts`.
  - The decisions (hero tune, affordance, trigger) are written into `v1-focus.md` "Open items".
- v1 item 1, "Drag the dial" (#59); PDF crop and in-browser OMR (#60); research notes (#61); docs reshuffle (#62).

## In progress
- Nothing on this branch. The queue's earlier attempt (`_queue-worktrees/TheWoodshed-8e4d09366a28`) is superseded; discard it. Status-app task a71a8d917700 stays open until the iPad test.

## Next 3 steps
1. v1 item 3, hero demo: first run plays Co-op Blues bars 9–11 in F, Gm7 | C7 | F6 then Gm7 | G♭7 | F6 (move `dominant.tritoneSub@10.1`, already in the L2 pathway), auto A/B. Existing rules only. Its finished A/B should count as "heard" for item 2.
2. v1 item 4, iReal import in the first 60 seconds (chords only, in the browser).
3. Try "Read the notes" on an iPad (Itai), then mirror the model files and change `BASE` in `src/omr/reader.ts`.

## Decisions and why
- Hero demo: Co-op Blues 9–11 in F (Itai, 2026-12-06): a whole bar per chord at 168 makes the G–G♭–F bass slide audible, the move passes the melody filter, and the tune is original.
- More tools always visible, not hidden until the first reharm: a returning player on a new device still finds Practice. The tab bar never grows back to five; the dot is the "appear" signal.
- Trigger is hearing a reharm, not moving the dial: the hook is the sound.

## Gotchas
- `storageKeys.test.ts` scans source for any quote or backtick followed by `reharm.`/`reharm:`, comments included. Use a regex literal for a prefix check.
- First-run hints are capped at 22 words (`chipText.test.ts`); changing hint copy also means updating `e2e/learn.spec.ts`.
- Heavy property tests time out under the full `npm test` on this PC (harmonyCatcher.catch, rules.property, voicingForms, api explain); each passes alone or with `--testTimeout 60000`.
- The e2e fixture seeds `reharm.reveal.study.allMoves`, so most specs run as a returning browser (stage "seen"); `moves.spec.ts` (`allMoves: false`) is the true first visit.
- A new export only its own file uses fails CI (knip). The e2e suite runs against `dist-demo`: `npm run build:demo` first.
- Local `main` can lag `origin/main`; diff against `origin/main`.
- Still open with Itai: the ⚙ counters.
