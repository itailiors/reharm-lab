# Reharm research backlog

Source: the 2026-12-02 research report, [reharm-report.md](reharm-report.md) (the per-player notes stay in `reharm-research.zip`, outside the repo; 24 techniques ranked by how often they are heard, qualitative). PR #37 built techniques 1–5 as `RESEARCH_RULES` (`packages/theory-core/src/rulesResearch.ts`). This file tracks the rest. "#" is the report's rank.

Evidence tags: **V** full text read, **S** snippet only, **U** unverified. Spans and melody breakers in the report are the researchers' derivations, not quotes. The report's technique sections have the beat splits and breakers; reopen them before building.

## Built (PR #37)

| # | Rule id | Level |
|---|---|---|
| 1 | `gospel.susDominant` (V7 → V9sus4) | L1 |
| 2 | `modal.susTwoFive` (ii7 V7 → iim7/V) | L2 |
| 3 | `gospel.firstInversionTonic` (I → I/3 beside IV) | L1 |
| 4 | `gospel.walkUp` (I – ii7 – I9/3 → IV) | L1 |
| 5 | `harris.sixDiminished` (6–dim alternation) | L2 |

Not built from these: the susb9 variant of #1 (L3) and the non-resolving sus forms of #2 (T → I7sus4, L3).

## Already covered by an existing rule (check before building)

| # | Technique | Existing rule | Gap, if any |
|---|---|---|---|
| 21 | III7 for V7 | `dominant.mediantDominant` (V7 → III7(♭9) → I) | Only the `V7(♭9)/3` bass swap and the 2+2 split are new |
| 15 | Constant-structure chain | `chromatic.constantStructure` (chromatic approach) | The maj7 chain template (Imaj7 – ♭IIImaj7 – ♭VImaj7 – ♭IImaj7 – V13sus4) is new; melody-driven version is L4 |
| 14 | 4-5-♭6-♭7-1 ending | `modal.flatSixFlatSeven` (♭VImaj7 → ♭VII6/9) | Report's version is a IV – V – ♭VI – ♭VII triad chain; chord qualities U |
| 24 | Held-melody generator | `melody.oneNoteOnTop` | Different generator (chord search under a held note, roots ≤ m3 apart) |
| 23 | Negative-harmony V7 → ivm6 | none | **Drop.** ivm6 = iiø7 pitches; minor plagal and backdoor family |

## Next batch (recommended order)

Verified evidence, and reuses what PR #37 already added (slash bass, in-place subdivision, melody gates).

| # | Technique | Level | Evidence | Why now |
|---|---|---|---|---|
| 7 | m7 → ♭III6 with dim, in place | L2 | V (Harris, via teaching sources) | Same engine path as #5. The Companion and PianoGroove name different dim chords; pick one form per melody |
| 9 | "Important minor": V7 → iim6 – dim | L2 | V (Harris) | Same path as #5. Dm6 over G7 is a rootless V9, so check overlap with the rootless voicing rule |
| 17 | Six on the fifth: I6 – V6/1 | L2 | V (Harris) | Borderline voicing, but the chord symbol changes |
| 8 | 7-3-6: iiø7 – V7(♭9) → vi in place of V | L2 | V (Martin) | Check overlap with `functional.secondaryTwoFive`. New part is the trigger (replaces the V before vi) |
| 13 | I ↔ V9sus4 vamp ("Peace Piece") | L2 | S (Evans) | Reuses the #1 sus chord; static-I trigger |
| 6 | Pedal under a turnaround (X → X/1 or X/5) | L2 | S (Hancock, Evans) | Slash bass exists now. L3 leadsheet template is a separate rule |
| 16 | Dominant-free: V7 → vm7(9) or ♭VIImaj7 | L2/L3 | S (Evans), V only for Glasper's style | Check ♭VIImaj7 against the backdoor |
| 18 | Deceptive swap: I → vim7 (A), I → IIImaj7 (B) | L2/L3 | S (Hancock) | A may already exist as a deceptive-cadence rule |

## Later (need full-text sources or a bigger engine change)

| # | Technique | Level | Blocker |
|---|---|---|---|
| 10 | 4-3-2-5-1 turnaround | L1 | Qualities U (Hear and Play, Cloudflare-blocked) |
| 11 | 3-4-♯4-5 turnaround | L2 | Quality of the ♯4 chord not stated; mostly the excluded passing diminished. Build as a preset |
| 12 | Added IV and walk-down on a final I | L1 | Walk-down chords are in an image. Only I – IV – I is specified |
| 19 | Shout changes (I – vim6 – IV – I) | L2 | PianoGroove blocked; varies by denomination |
| 20 | Lydian II/I for Imaj7 | L3 | No source shows it as a reharm of a standard |
| 22 | Glasper Slide family (I → ♯im7, im → I, I → ♭vim) | L3/L2/L4 | Compositional, not reharms; Slide keeps only melody 3 and 7. Baker 2019 unread |
| 15 | Melody-driven constant structure | L4 | Needs a melody-aware root search (shared with #24) |
| 24 | Held-melody generator | L4 | Same melody-aware search |

## Engine capability order

The report's conclusion: three capabilities unlock more than any single substitution.
1. Slash-bass field: **done** (#3, #4).
2. In-place subdivision with the replaced chord as target: **done** (#5). Unlocks 7, 9, 13, 17, 19, 20, 22.
3. Melody-aware root search: **not built.** Needed for #15 (full) and #24.

## Open evidence gaps

- **Evans and Hancock items are all snippet-level** (#2, 6, 13, 15, 16, 18, 20, 24). The Evans and Hancock verification pass never ran. Sources that would settle them: Reilly *The Harmony of Bill Evans*; Waters JMT 49/2 (2005) and *Postbop* ch. 3; Levine *The Jazz Piano Book* ch. 4; Schmeling, *Berklee Today* (Summer 2001).
- **Kenny Barron contributes no verifiable rule.** The full oral history never mentions reharmonization.
- **Shaun Martin is one recording** ("The Yellow Jacket", via PianoWithJonny). Open Studio's gospel course is Peter Martin.
- **Hear and Play and PianoGroove "Holy Shout" were blocked.** Reading them would settle #4's variants, #10, #11, #14 and #19.
- **Provenance rule:** unverified sources never propose below L3 (enforced by a test in `researchRules.test.ts`). Badge rules by attribution strength ("documented on recording X", "taught as tradition Y", "theory-derived"), never a bare "by Bill Evans".

## Unverified leads, not worth building yet

Glasper ii–IV–vi–I slides; whole-step maj7♯11 planing; im9–IV9 Dorian vamp; Barron's "Voyage" chromatic neighbour and minor-iv pentatonic; ♭m6 for G7alt (Harris); descending minor-third dominant chain; ♭III9♯5 ("My Foolish Heart" bridge); Hancock polychords and "butter notes"; Whitfield, Fred Hammond and "Holy chord" turnarounds; Evans iii–VI and V → ♭VI subs; Barron maj7♯5 and whole-tone dominants. Details are in the report's last table.
