# apps/web/src/daily: today's reharm

What this is: the "one move a day" pick and its link and status pill. The pick only chooses which of the engine's accepted moves to show; every note still comes from theory-core.

- Keep the pick the same for everyone on the same local date. Changing the epoch or the candidate list changes past and future puzzle numbers, so ask Itai first.
- A melody shown with a daily tune follows the tune's `rights` (`public-domain` means chord changes only). Don't add one without checking that rule in `.claude/rules/theory-core.md`.
- Checks: `npm test -w @reharm/web` (`todaysReharm.test.ts`, `dailyStatus.test.ts`) and a look at the pill in the demo build at 390 px.

Repo rules and definition of done: root `CLAUDE.md`.
