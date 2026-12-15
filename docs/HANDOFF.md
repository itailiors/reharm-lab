# Handoff (2026-12-16, reviewing the open PRs one at a time)

## Goal
Itai approves the open PRs one by one, trying each in the preview first. Each approved PR is merged to `main`. Then back to the MVP P0 list in `docs/plans/mvp-release.md`.

## Done
- PR #78 (start card, My version, comping, self-hosted sounds) is merged: see git log.
- PR #76 (Harmonic X-Ray, More tools → 🎥) approved 2026-12-16, with two fixes: readable title, moving guide tone named only by its arc.

- PR #79 (Same Tune, New Mood: 12 tunes, `moods/` page) approved 2026-12-16. Its hand-typed melodies are still unchecked against a printed source.

## In progress
- Review queue, in Itai's order: #83 (tune of the week), #80, #84, #82, #81, #85.

## Next 3 steps
1. Show #83 in the preview with `main` merged in (its base moves to `main` once #79's branch is deleted); merge on Itai's word.
2. #80 (re-run its cancelled CI check) and #84 put controls in the same spot after a chord tap: check them together.
3. Itai: P0 item 8 hardware checks and the share clip's sound take, then item 12 (tag v1.0.0).

## Decisions and why
- Samples are committed to the repo, so previews that block other sites still play them.
- No melodies for copyrighted tunes are hosted or bundled; they come from files the user supplies.

## Open questions on #76
- Overlay labels print "b9", "#11", "Db7" while the big chord names use ♭ and ♯.
- On a phone the × close button wraps onto its own line.
- The recording has no Reharm Lab watermark; the name is close to "Engine X-ray".
- Never tried with a real camera or keyboard.

## Gotchas
- Preview PRs with the static demo build (`npm run build:demo`, `web-demo-build`): it never writes. Restart the preview server after a rebuild.
- Never import `@reharm/theory-core/subsheet` statically in the web app: it puts 72 kB of charts back in the entry chunk.
- The app's base styles colour every h2 navy: a dark page must set its own heading colour.
- Under the full `npm test`, heavy tests can time out on low RAM; each passes alone.
- First-run hints are capped at 22 words (`chipText.test.ts`); hint copy changes also mean updating `e2e/learn.spec.ts`.
- A new export used only in its own file fails CI (knip). The e2e suite runs against `dist-demo`.
- `PLAN.md` and `docs/STATE_OF_THE_UNION.md` are reference; the plans are `docs/plans/mvp-release.md` and `docs/plans/v1-focus.md`.
