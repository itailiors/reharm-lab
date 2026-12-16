# Handoff (2026-12-16, Duet backlog)

## Goal
Work through the open items of the Duet backlog: the ranked list of 14 in the Claude Doc "What Reharm Lab should be" and the six pieces in "Reharm Lab as one calm path". The repo's `docs/plans/` lag behind those two docs, so read them first (Claude Docs MCP, ids NNQ6hL5n7h2aK5VQHaJV3Q and UQxwagmnzCokZWNUAHnJ5e).

## Done
- #76 and #78 to #87 are on `main`: Harmonic X-Ray, start card and My version, Same Tune New Mood, voicing dock, calm first screen, before & after clip, tune of the week, tricky-bar loop, session gates, folder notes, Today's reharm with full melodies only (item 13).
- This PR: Duet item 9, type the changes on the start card. Parser `packages/theory-core/src/import/typed.ts` (| bars, / holds, % repeats, `| |` rings on, N.C., leading 3/4, key from the last home chord), `POST /api/import/chart`, demo keeps it in IndexedDB, form `components/learn/TypeChanges.tsx`, e2e `e2e/typeChanges.spec.ts`.

## In progress
- Nothing.

## Next 3 steps
1. Duet item 8: a tune shelf on the start card, easy to advanced.
2. Pre-existing bug found in review, not fixed yet: in the demo, an iReal import drops entered melodies (`demoImports.ts` importLocally saves without `...store`). One line; ask Itai.
3. Then item 11 (phone pass: two-octave scrolling keyboard, overlap, touch targets of at least 44 px), then 10 (Ask line, answered by the engine first), then 12 (path ribbon).

## Also open
- Duet item 7, sound pass. Samples are already self-hosted. Still to do: piano loudness layers, a convolution room reverb, a limiter, the band balanced under your piano, bass and brushes. Itai's ears decide.
- Duet item 14: 12 mood tunes against a target of 20 to 30 (public domain only).
- MVP P0 item 8 hardware checks (Itai), then tag v1.0.0 (P0 item 12) and launch (13).
- "Possible duplicate tritone sub in the Coach list" (`docs/plans/mvp-release.md`): never checked. Check it before the tag.
- #76 small flaws: overlay labels print b9/#11/Db7 instead of ♭/♯; the × wraps on a phone.

## Never tried by ear or hardware
- #82 clip recording on a phone; #79 melodies against a printed source; #76 with a real camera and MIDI keyboard.

## Decisions and why
- Samples are committed to the repo, so previews that block other sites still play them.
- No melodies of copyrighted tunes are hosted or bundled; they come from files the user supplies.

## Gotchas
- `npm run knip` crashes on Windows ("Expected an absolute path, received C:"); CI on Linux runs it.
- Local e2e on this PC needs a Playwright browser, which isn't installed (chromium_headless_shell-1255 missing). CI runs e2e.
- Never import `@reharm/theory-core/subsheet` statically in the web app: it puts 72 kB of charts back in the entry chunk.
- The app's base styles colour every h2 navy: a dark page must set its own heading colour.
- Under the full `npm test`, heavy tests can time out on low RAM; each passes alone.
- First-run hints are capped at 22 words (`chipText.test.ts`); hint copy changes also mean updating `e2e/learn.spec.ts`.
- The e2e suite runs against `dist-demo` on port 4175: `npm run build:demo` first.
- Fetch before merging: other Claude sessions update PR branches too.
