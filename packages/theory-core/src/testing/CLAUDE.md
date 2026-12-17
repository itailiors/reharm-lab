# packages/theory-core/src/testing: the proofs

What this is: `PROOFS` (`proofs.ts`) and the fast-check generators (`arbitraries.ts`). The same proofs run in CI and in the browser's Proof tab, so they are the app's public claims.

- Never weaken, skip or narrow a proof to get green. If a proof fails, the engine is wrong until shown otherwise; if you think the proof itself is wrong, ask Itai before changing it.
- A new rule or engine path gets a proof here, not only a unit test.
- Checks: `npm test -w @reharm/theory-core`, then `npm run ci` from the repo root before done.

Engine rules: `.claude/rules/theory-core.md`. Repo rules and definition of done: root `CLAUDE.md`.
