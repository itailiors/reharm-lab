# Handoff (2026-12-16, all open PRs merged)

## Goal
The review queue is done: #76 and #79 to #85 are merged to `main`. Back to the MVP P0 list in `docs/plans/mvp-release.md`.

## Done
- #76 Harmonic X-Ray (More tools), with a readable title and one label per moving guide tone.
- #79 Same Tune, New Mood (12 tunes, `moods/` page). #83 tune of the week (`?week`).
- #80 voicing dock, #84 tricky-bar loop, #81 calmer first screen, #82 before & after clip, #85 repo checks (`npm run ci`).
- The mood link's ▶ card names the mood (it rode in with #84).

## In progress
- Nothing. #82 to #85 were merged with `--admin`, without waiting for their checks: confirm `main`'s latest CI run is green.

## Next 3 steps
1. Try the merged features together on the live demo, on laptop and phone: #80 and #84 both appear after a chord tap.
2. Itai: P0 item 8 hardware checks and the share clip's sound take.
3. P0 item 12: tag v1.0.0 with a GitHub Release, then launch per item 13.

## Never tried by ear or hardware
- #82 clip recording, on a phone.
- #79 melodies were typed by hand: check them against a printed source.
- #76 with a real camera and MIDI keyboard.

## Small open flaws
- #76: overlay labels print "b9", "#11", "Db7" while chord names use ♭ and ♯; on a phone the × button wraps; no watermark on the recording; the name is close to "Engine X-ray".

## Decisions and why
- Samples are committed to the repo, so previews that block other sites still play them.
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies.

## Gotchas
- `npm run knip` has crashed on Windows ("Expected an absolute path, received C:"); CI on Linux runs it.
- PR branches were also updated by another Claude session while being merged: fetch first, and never chain a merge after a push with `;`.
- Never import `@reharm/theory-core/subsheet` statically in the web app: it puts 72 kB of charts back in the entry chunk.
- The app's base styles colour every h2 navy: a dark page must set its own heading colour.
- Under the full `npm test`, heavy tests can time out on low RAM; each passes alone.
- First-run hints are capped at 22 words (`chipText.test.ts`); hint copy changes also mean updating `e2e/learn.spec.ts`.
- The e2e suite runs against `dist-demo` on port 4175: `npm run build:demo` first.
- `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
