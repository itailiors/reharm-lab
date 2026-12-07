---
paths:
  - "packages/theory-core/**"
---

# theory-core rules (do not break these)

- **Bundled tunes and rights.** `BUNDLED_TUNES` is the demo library and what a fresh database is seeded with, and the API's `getTune` falls back to it. `Tune.rights` records who owns a tune: `original` shows the stamp; `public-domain` means **chord changes only**, never a melody unless it's verified against the original sheet music AND free under life + 70. Move ids are positional, so anything keyed by move id (the demo Deep Dive file) must also check the tune id.
- **The reference tune is `referenceTune` (Co-op Blues), exported by theory-core.** The app, the API seed, the demo explanations and the demo history all derive from it; never hard-code a tune id. Changing the tune means: golden test, `demo:generate -- --template`, and the history generator.
- **Spelling matters.** Notes are letter + accidental; `transpose()` keeps letter steps and semitones.
- **Rules are interval-relative** to their local target. That's why move ids (`ruleId@bar.beat`) survive transposition. New rules go through `ruleKit.ts`, register in `ruleset.ts`, must fill the replaced span exactly, and get a property test.
- **The melody filter is authoritative.** A move with an avoid note under the melody is rejected with a reason.
- **Pathway:**
  - Phrase windows with `DENSITY` caps (L1 1 per 8 bars, L2 1 per 4, L3 2 per 4, L4 uncapped).
  - Rank = `level×2 + score − 1.5×(earlier uses of the rule)`.
  - User picks are forced in.
- **Traces are the engine.** `generateMoves` and `buildPathway` wrap their `…Traced` versions; the `trace-honest` proof enforces it. Never fork the logic.
- **One definition of the claims.** `PROOFS` in `src/testing/proofs.ts` run in CI *and* in the browser Proof tab.
