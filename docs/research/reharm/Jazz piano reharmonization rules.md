# Twenty-four reharm moves standard rule sets miss

A typical substitution rule set misses three kinds of move. The first is the **suspended dominant**: V7 → V9sus4 (IV/V), and the whole ii–V folded into one sus chord. Gospel pianists, Herbie Hancock and Bill Evans all use it, and it is the move heard most often. The second is **slash-bass and pedal rules**: I/3 next to IV, the gospel 1–4 walk-up, pedal-point turnarounds and "six on the fifth". The third is **in-place "movement" rules** that subdivide one chord without changing its function, such as Barry Harris's 6–diminished alternation and m7 → 6-chord a minor third up. After those come gospel diatonic chains (7-3-6 in place of V, 4-3-2-5-1, 3-4-#4-5, the 4-5-b6-b7-1 ending), the modal and post-bop moves (Peace Piece vamp, constant structure, dominant-free chains, Glasper's Slide) and one L4 generator built on a held melody note. This report ranks **24 techniques**, and the ranking is **qualitative**: no corpus counts exist, so it rests on how sources describe each device ("staple", "classic", "favor", "signature") and on how many of the named player groups use it. The evidence is uneven. **11 of the 24 rest on pages read in full**, mostly teaching pages: the Barry Harris Companion, PianoGroove's Harris seminar, PianoWithJonny's Shaun Martin and gospel lessons, and Pellegrin's peer-reviewed Glasper analysis. Every Evans and Hancock item rests on **search-result snippets that were never re-verified**, and **Kenny Barron contributes no verifiable reharmonization rule at all**. The design consequence is that the engine needs slash-bass support, "target = the chord itself" in-place rules and a melody-aware generator. A larger table of chord-for-chord substitutions will not cover these techniques.

## Spellings are target-relative, and most evidence is second-hand

**Spelling convention.** Every replacement is written in Roman numerals relative to the target chord T, with T = I. For *approach* techniques, T is the chord the replaced span resolves into. For *in-place* techniques (recolouring or subdividing a chord), T is the chord being replaced. Melody "breakers" are scale degrees relative to T's root (major-scale degrees 1–7 with b/#; for a minor T such as vi, still relative to its root). Beat counts assume 4/4 unless stated.

**Derivation warning.** All interval spellings, beat spans and melody constraints are **the researchers' derivations, not quotations**, unless a chord string is marked *(source chords)*. No source gave beat-level placements: PianoWithJonny's and Hear and Play's notation sits in images. Where this report's own re-check of a derived melody filter disagreed with the research notes, the entry is marked **[writer-corrected]**.

**Evidence tags.** The tags are **Verified (full text read)**, **Snippet-sourced (needs full-text check)** and **Unverified**. Attribution is tagged separately:
- *Attributed* means a source ties the device to the named player.
- *General gospel/neo-soul practice* means the source describes the tradition, not the player.
- *General theory* means the device is not player-specific.

"Verified" means the researchers read the page that makes the claim. It does not mean they heard the recording. The Harris material comes from a student primer and a third-party seminar, not from Harris himself.

**Why so much is snippet-level.** Research network access was severely limited. In the first pass, WebFetch failed with DNS errors for nearly every host (berklee.edu, wikipedia.org, pianogroove.com, hearandplay.com, music.arts.uci.edu, masterclass.com and others), so first-pass citations come from search-engine summaries. A later curl-based verification pass read barrycompanion.com, two PianoGroove pages, three PianoWithJonny lessons, Pellegrin's ZGMTH article, the current Wikipedia "Negative harmony" article and the full 76-page Smithsonian Kenny Barron oral history. Several hosts still blocked that pass:
- **Hear and Play** and PianoGroove's shout lesson returned Cloudflare/WP Engine "you have been blocked" pages.
- **jazzguitar.be** and **thejazzpianosite.com** returned Cloudflare challenges.
- The Galliano Harris notes on irfu.cea.fr now return **HTTP 404**.
- **mtosmt.org** returned HTTP 429.

**The Evans and Hancock verification pass never ran.** Those first-pass citations rest only on snippets, and every Evans and Hancock entry below is labelled accordingly.

## Twenty-four techniques, ranked by how often they are heard

Rank reflects how often the device is heard across the six player groups, judged qualitatively. Evidence codes are as follows:
- **V** = Verified (full text read)
- **S** = Snippet-sourced
- **U** = Unverified
- **·P** = attributed to the named player
- **·G** = general gospel/neo-soul practice
- **·T** = general theory

Spans and breakers are derived (see conventions).

| # | Technique | Trigger | Replacement (rel. T) | Span / beats | Melody breakers (rel. T) | Level | Evidence |
|---|---|---|---|---|---|---|---|
| 1 | Sus dominant (V9sus4 = IV/V); susb9 variant | V7 → I, ≥2 beats | V7 → V9sus4 (≡ IV/5); L3: V7sus4(b9) | whole V7 span; opt. 2+2 split with V7 | 7, b6, b3, #1 (susb9: also 6, 3) | L1 (susb9 L3) | V·G (gospel), V·P (Martin), S·P (Hancock) |
| 2 | ii–V collapsed into one sus chord; non-resolving sus | ii7 V7 → I | ii7 V7 → iim7/5 (= V9sus4); L3 also T → I7sus4 | whole ii–V span (4 beats or 2 bars) | 7, b6, b3, #4; non-resolving: 3, 7 on T | L2 (L3) | S·P (Hancock, not re-verified) |
| 3 | First-inversion tonic beside IV | I adjacent to IV | I → I/3 | the I span next to IV | none hard; soft: melody 3 doubles bass | L1 | V·P (Martin) |
| 4 | Gospel 1–4 walk-up | I (≥1 bar) → IV; T = IV | V – vim7 – V9/7 → I | last bar before T: 2+1+1 | 1 and #4 on the V9/7 beat | L1 | V·G (Proulx arr.); S·G (Hear and Play) |
| 5 | 6–diminished alternation on one chord | static Imaj7/I6 or im6/im7, ≥2 beats | I6 – vii°7 – I6 – vii°7 (minor: im6 – vii°7) | in place; 1 beat each | off-scale b2, b3, #4, b7 (minor: b7); slot rule | L2 | V·P (Harris, via secondary teaching) |
| 6 | Tonic/dominant pedal under turnaround | last 2–4 bars into I; ballad section | X → X/1 or X/5; L3: bVIImaj7/1 – V7(b9)/1 – VI7(#9)/1 – III7(#5#9) | 2–4 bars; template 4 × 1 bar | per upper chord (see detail); flag b2 vs tonic pedal | L2 (template L3) | S·P (Hancock, Evans); S·P (Barron, chords unread) |
| 7 | m7 → 6-chord on its b3 plus dim | any m7 (esp. ii7), ≥2 beats | m7 → bIII6 – II°7 (alternating) | in place; 1 beat each | 6, b2, b5 (Companion form) | L2 | V·P (Harris, via secondary teaching) |
| 8 | 7-3-6 in place of V before vi | V of key → vi; T = vi (minor) | V span → iiø7 – V7(b9/alt) → im7 | V's span split evenly | b3 on iiø7 half; 1 on V7 half | L2 | V·P (Martin) |
| 9 | "Important minor": V7 → m6 on its fifth | V7 → I, ≥2 beats | V7 → iim6 – dim (dim a half step below ii) | V span: 1+1 (repeat for 4) | 1, b3, b6, #4 | L2 | V·P (Harris, via secondary teaching) |
| 10 | 4-3-2-5-1 turnaround | 2-bar I–vi–ii–V → I | IV – iii7 – ii7 – V7 → I | 2 bars, 2 beats each | 1 and 4 on iii7 | L1 | S·G (Hear and Play, qualities unverified) |
| 11 | 3-4-#4-5-5 turnaround | 2-bar lead-in I → V; T = V | IV/6 – bVII – vii°7 – IV/1 → I (key: I/3 – IV – #iv°7 – I/5 → V) | 2 bars, 2 beats each | b7 (key 4) on vii°7 and IV/1 | L2 | S·G (Hear and Play) |
| 12 | Added IV plus walk-down on final I | final I ≥2 bars | I → IV → [walk-down] → I | final I span | few; 7 on plain IV = #11 (soft) | L1 | V·G (prose); walk-down chords U |
| 13 | Tonic ↔ V9sus4 vamp ("Peace Piece") | static I ≥2 bars, intro, tag, ending | Imaj7 – V9sus4, repeated | 1 bar + 1 bar | on sus bars: 7 held, #4, b3, b6 | L2 | S·P (Evans, not re-verified) |
| 14 | 4-5-b6-b7-1 "fancy ending" | final I of a song | IV – V – bVI – bVII → I | 2 bars, 2 beats each | 3, 6, 7 on bVI/bVII | L2 | S·G (Hear and Play, qualities U) |
| 15 | Constant-structure chain | ≥4 bars into I; static chord ≥8 beats | Imaj7 – bIIImaj7 – bVImaj7 – bIImaj7 – V13sus4 → I; I7sus4 – bIII7sus4 | 1 chord per bar; sus pair n/2 + n/2 | template safe only on 1, 5 (4); 2, 3, 6, 7 break | L3 (melody-driven L4) | S·P (Evans, Hancock, not re-verified) |
| 16 | Dominant-free substitution | V7 → I, ≥2 beats | V7 → vm7(9) or bVIImaj7; iiø7 → iim7 | same span | 7, b6, b3 | L2 (vm9) / L3 | S·P (Evans); V·P Glasper style only; neo-soul U |
| 17 | "Six on the fifth" | I6/Imaj7 ≥2 beats | I6 – V6/1 | in place, 2+2 | 4 on V6 slot | L2 | V·P (Harris, via secondary teaching) |
| 18 | Deceptive or third-related target swap | ii–V–I, I ≥1 bar, not final | A: I → vim7; B: I → IIImaj7 | the I span | A: 4; B: only 3, 7 safe | L2 / L3 | S·P (Hancock, forum/course docs) |
| 19 | Shout changes | static I ≥4 bars, fast | I – vim6 – IV – I | 1 bar each | 4, 5 on vim6 | L2 | S·G (PianoGroove, blocked) |
| 20 | Lydian slash II/I | Imaj7 ≥2 beats | Imaj7 → II/1 | in place, whole span | 4 | L3 | S·P (Hancock, forum) |
| 21 | Family-of-four dominant: III7 | V7 → I | V7 → III7(b9), or V7(b9)/3 bass swap | same span; opt. III7 2 + V7 2 | 6, b3 | L3 | V·P (mechanism); rule derived |
| 22 | Glasper Slide family | major chord ≥2 beats, modal context | I → #im7 (Slide); im → I (P); I → bvim (H) | in place, halves | Slide: only 3, 7 safe | L3 (P L2, H L4) | V·P (Glasper, Pellegrin) |
| 23 | Negative-harmony dominant | V7 → I, ≥2 beats | V7 → ivm6; L4: ii7 V7 → vm7 ivm6 | same span | 6, 3; 7 risky | L3 / L4 | U as practice; theory V·T |
| 24 | Held-melody-note generator | melody holds one pitch ≥2 chords | chain of maj7/m7 chords containing the note, consecutive roots ≤ m3 apart | melody-defined | definitional | L4 | S·P (Evans); V·G (neo-soul) |

The ranking puts the sus dominant first. The two verified gospel lessons and the snippet-level Hancock and Levine sources all treat it as default vocabulary, and it is the only device that shows up across gospel, Hancock and Evans at once. Harris's in-place movement rules (5, 7, 9, 17) rank high for frequency inside the bebop/Harris school, but their sound is narrower than the gospel bass-line devices. The modal and post-bop entries (13, 15, 20, 22) are signature sounds, documented mainly in the players' own compositions rather than as reharmonizations of standards, so they sit lower.

## Technique details: triggers, spans and melody breakers

### 1. Suspended dominant for V7 (V9sus4, IV/V), with a Phrygian susb9 variant

**Evidence: Verified (full text read) for gospel; snippet-sourced for Hancock and Levine.** PianoWithJonny's gospel reharmonization of "Amazing Grace" (John Proulx's arrangement, so general gospel practice) states that **"Gospel pianists favor the V9sus4 sound as in measure 25 (C9sus4)"** ([PianoWithJonny, Amazing Grace](https://pianowithjonny.com/piano-lessons/amazing-grace-gospel-style/)). The Shaun Martin lesson on "The Yellow Jacket" (*7Summers*, 2015) adds that "it is also common to use a Dominant 7sus4 voicing on the 5 chord (A ⇒ A7sus4)" ([PianoWithJonny, Shaun Martin](https://pianowithjonny.com/piano-lessons/how-to-play-piano-like-shaun-martin-snarky-puppy/)). The "IV over 5" slash spelling comes only from a Pianote snippet ([Pianote](https://www.pianote.com/blog/?p=5483)). The Hancock side comes from snippets of the "Maiden Voyage" literature ([Wikipedia](https://en.wikipedia.org/wiki/Maiden_Voyage_(composition))) and from Mark Levine's *Jazz Piano Book* chapter 4, "Sus and Phrygian Chords" (p. 23 in the table-of-contents sample). Per the snippet, Levine calls "the 4th replaces the 3rd" a myth ([Levine sample](https://www.jazzbooks.com/mm5/samples/D-JP.pdf)).

The susb9 variant is **general theory** (Levine via a forum quote; [JazzAdvice](https://www.jazzadvice.com/lessons/phrygian-and-susb9-chords-demystified-premium/)). No search found an Evans or Hancock reharm of a standard that uses it.

**Trigger:** V7 resolving to T, at least 2 beats, especially at a phrase end.

**Replacement:** `V7 → V9sus4 (≡ IV/5 or IVmaj7/5) → I` over the whole span, optionally `V9sus4 (2) – V7 (2)`. The L3 variant is `V7 → V7sus4(b9)`.

**Melody breakers:**
- **7** (the leading tone against the sus 4) breaks the rule, unless the engine allows Levine's "3rd above the 4th" voicing.
- **b6 and b3** (b9/#9 of V) break plain sus; route b6 to the susb9 variant.
- **#1** (#11 of V) breaks.
- For susb9, **6** (natural 9) and **3** (natural 13 against the Phrygian b13) also break.

**Level:** L1; susb9 L3.

### 2. ii–V collapsed into one sus chord, and the non-resolving sus

**Evidence: Snippet-sourced (Hancock; not re-verified).** Hancock described the "Maiden Voyage" chord as "a 7th chord with the 11th on the bottom—a 7th chord with a suspended 4th". The Real Book spells it as a m7 over a bass a fifth below, e.g. Am7/D ([Wikipedia](https://en.wikipedia.org/wiki/Maiden_Voyage_(composition))). JazzAdvice calls the tune "probably the most recognizable sus-chord example" ([JazzAdvice](https://www.jazzadvice.com/mastering-sus-chords-adding-options-to-your-arsenal/)). This is **attributed to Hancock as a compositional fingerprint**. No source seen shows him collapsing a ii–V this way *in a standard*; Waters's JMT article probably does, but it was unreadable.

**Trigger:** `ii7 (2) V7 (2) → I` or `ii7 (4) V7 (4) → I`.

**Replacement:** `ii7 V7 → iim7/5 (= V9sus4)` for the full span. In the L3 non-resolving form, T also becomes `I7sus4`.

**Melody breakers:** 7, b6, b3, #4 anywhere in the merged span. In the non-resolving form, 3 and 7 over T also break.

**Level:** L2; non-resolving L3.

### 3. First-inversion tonic beside IV (I → I/3)

**Evidence: Verified (full text read); attributed to Shaun Martin's recording and described as general contemporary gospel.** On "The Yellow Jacket", "the 1 chord often appears in first inversion (D/F♯)… in measures 1, 3, 5 and 7… most often serves to approach or depart from the 4 chord (G)", and the inversion "creates a lot of parallel 10ths between the bass line and melody" ([PianoWithJonny, Shaun Martin](https://pianowithjonny.com/piano-lessons/how-to-play-piano-like-shaun-martin-snarky-puppy/)).

**Trigger:** I immediately before or after IV.

**Replacement:** in place, `I → I/3` for the I span next to IV. As an approach with T = IV, this is `V/7 → I`.

**Melody breakers:** the pitch content does not change, so there are no hard breakers. A melody on 3 doubles the bass and loses the parallel 10ths, which makes it a soft flag.

**Level:** L1. **Engine requirement:** slash-chord bass.

### 4. Gospel 1–4 walk-up (I → ii7 → I9/3 → IV)

**Evidence: Verified (full text read) for the chords; general gospel practice.** PianoWithJonny: "we can harmonize the 2nd scale tone (G) in the bass line with the 2-chord (Gm7)… uses an F9/A to harmonize the 3rd scale tone in the bass line with a dominant sound creating additional momentum toward the 4-chord". This applies "anytime a chord progression has root movement that moves up by a perfect 4th" ([PianoWithJonny, Amazing Grace](https://pianowithjonny.com/piano-lessons/amazing-grace-gospel-style/)). Hear and Play calls this "the classic 1-4 walk-up" and lists 1-b7-4 and 1-2-4 variants, but only at snippet level because Cloudflare blocked the site ([Hear and Play, walk-up](https://hearandplay.com/main/classic-1-4-walk-up-chord-progression/)). **The verification pass corrected the first pass:** the passing chord on scale degree 3 is I9/3, not iii7.

**Trigger:** I (at least 1 bar) → IV.

**Replacement, with T = IV:** `V (2) – vim7 (1) – V9/7 (1) → I`. In key terms this is I – ii7 – I9/3 – IV *(source chords: F → Gm7 → F9/A → B♭)*. The 2+1+1 beat split is derived.

**Melody breakers:** T's 1 (the natural 11 of the dominant) and T's #4 (against its b7) break on the V9/7 beat.

**Level:** L1.

**Overlap:** I9/3 is V7/IV, a secondary dominant. What a secondary-dominant rule would not produce is the stepwise bass (5–6–7–1 of T) and the ii7 on beat 3.

### 5. 6–diminished alternation on one chord (major and minor)

**Evidence: Verified (full text read); attributed to Barry Harris via secondary teaching sources.**
- The Companion: "A scale-of-chords is a pairing of a six-chord and a diminished chord that begins a half step below it. The two blend into an 8-note scale". It "can decorate chords, provide connective tissue, and brief tensions and resolutions", and major 7ths are "typically" turned into 6th chords ([Companion, Scales of Chords](https://barrycompanion.com/scales-of-chords/); [Companion, Six-Chords](https://barrycompanion.com/six-chords/)).
- PianoGroove: "C6 (C-E-G-A) / Diminished (D-F-Ab-B)", with the voicings alternating "to create a smooth, flowing harmonic structure". It also gives the minor pairing "C-6 (C-Eb-G-A) / Diminished (D-F-Ab-B)" ([PianoGroove, Harris seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)).
- Wikipedia confirms the partition: **1 3 5 6** on the 6-chord and **2 4 b6 7** on the diminished ([Wikipedia, Bebop scale](https://en.wikipedia.org/wiki/Bebop_scale)).
- For minor ii–Vs, the Companion confirms that "Dm7♭5 = Fm6".

No primary Harris source was read, and the beat pattern is derived.

**Trigger:** static Imaj7/I6, or a tonic im7/im6, lasting at least 2 beats.

**Replacement (in place):** `I6 (1) – vii°7 (1) – I6 (1) – vii°7 (1)`. The minor form is `im6 – vii°7`. For a minor iiø7: `ivm6 – (dim a half step below iv)`.

**Melody rule:** melody notes in {1,3,5,6} ({1,b3,5,6} in minor) fall on 6-chord beats, and notes in {2,4,b6,7} fall on dim beats. b2, #4 and b7 break the rule, and so does b3 in major.

**Level:** L2.

**Overlap:** the excluded "diminished passing chord" joins *two different* chords. Here the dim sits between two statements of the *same* chord, so the engine needs an in-place subdivision rule. PianoGroove notes that the idea "is not unique to Barry Harris".

### 6. Tonic or dominant pedal under a turnaround

**Evidence: Snippet-sourced. Hancock and Evans were not re-verified; Barron's recording is confirmed but its chords were not read.**
- *Hancock:* Waters's *Postbop* chapter discusses "harmonies that move chords above stable bass pitches" in "Dolphin Dance" and "Little One" ([Waters, Postbop ch. 3](https://music.arts.uci.edu/abauer/4.3/readings/Herbie_Hancock-chapter-3)). Stover's MTO review shows "Dolphin Dance" mm. 17–20 as "a typical kind of pedal point—shifting triadic harmonies over a steady bass" ([Stover, MTO 18.1](https://mtosmt.org/issues/mto.12.18.1/mto.12.18.1.stover.html)). A TalkBass forum leadsheet gives the last bars as *(source chords)* `DbMaj7/Eb – Bb13(b9)/Eb – C7(#9)/Eb – G7(#5#9)` ([TalkBass](https://www.talkbass.com/threads/harmonic-analysis-of-dolphin-dance.1567682/page-2)). Per snippet, the recording has Eb13sus – Bb13b9 – Eb13b9 – G13b9 over Ron Carter's Eb pedal ([Tom Lippincott](https://tomlippincott.com/dolphin-dance)).
- *Evans:* PianoGroove ties pedal points to "Turn Out the Stars" (snippet; [PianoGroove](https://www.pianogroove.com/?p=31201)).
- *Barron:* "Spring Is Here" on *Live at Maybeck Recital Hall, Volume Ten* (recorded December 3, 1990, 10:48) is confirmed ([Wikipedia](https://en.wikipedia.org/wiki/Live_at_Maybeck_Recital_Hall,_Volume_Ten)). The claim that it is played "entirely over a G pedal" rests on a user-uploaded Scribd textbook that was not read ([Scribd](https://www.scribd.com/document/452185002/Spring-is-Here-Kenny-Barron-version-pdf)).

**Trigger:** the last 2–4 bars of a section resolving to I (I–vi–ii–V or iii–VI–ii–V), or a whole ballad section (Barron).

**Replacement:**
- L2: every chord X in the span becomes `X/1` (tonic pedal) or `X/5` (dominant pedal).
- L3 leadsheet template, one bar each: `bVIImaj7/1 – V7(b9)/1 – VI7(#9)/1 – III7(#5#9)`, with the bass released on the last bar into the top of the form.

**Melody breakers (derived, per upper chord, since the bass does not excuse a clash):**
- bar 1: 7 (b9 of bVII) and b3 (natural 4 of bVII);
- bar 2: 6 (natural 9 against b9);
- bar 3: 2 (natural 11) and 7 (natural 9 against #9).

**[writer-corrected]** The first pass blocked T's 3 over bVIImaj7. It is actually the #11 and safe.

For the simple version, keep the original chords' breakers and flag b2 against a tonic pedal.

**Level:** L2 simple; L3 template or dominant pedal.

### 7. m7 → 6-chord on its b3, with diminished movement

**Evidence: Verified (full text read); attributed to Harris via secondary teaching sources.** The Companion: "Minor 7th (m7) chords are already inversions of M6 chords (e.g: Dm7 = F6)", and "Play either D or F in the bass" ([Companion, Six-Chords](https://barrycompanion.com/six-chords/)). PianoGroove: "D-7 as an F6 chord (F-A-C-D) / The related diminished chord (G# diminished: G#-B-D-F)" ([PianoGroove, Harris seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)).

**The two sources pick different diminished chords.** This report finds that the verification note equated them in error:
- The Companion's general rule (dim a half step below the 6-chord) gives E°7 (E G B♭ D♭) for F6.
- PianoGroove's G#°7 has the same pitches as B°7, the tonic C6's partner, which is a rootless G7b9.

**Trigger:** any m7 (especially ii7) lasting at least 2 beats.

**Replacement (in place, T = the m7):**
- Companion form: `m7 → bIII6 (1) – II°7 (1) – bIII6 (1) – II°7 (1)`. In a ii–V in key terms: `IV6 – iii°7 – V7`.
- PianoGroove form: `IV6 – vii°7` in key terms. The dim previews V.

**Melody breakers (Companion form, relative to the m7 root):** 6 (the Dorian 13, which is degree 7 of the key in a ii), b2 and b5. The PianoGroove form keeps the natural 6 as a dim tone, so the engine can choose the form by melody.

**Level:** L2.

### 8. 7-3-6: minor ii–V into vi in place of V

**Evidence: Verified (full text read); attributed to Shaun Martin.** "Notice that the A major chord has been replaced with the passing chords C♯m7(♭5) and F♯7… these chords form a minor ii∅7–V7–i7 progression in B minor (C♯∅7–F♯7–Bm7). This harmonic vocabulary is a staple chord progression of contemporary gospel music" ([PianoWithJonny, Shaun Martin](https://pianowithjonny.com/piano-lessons/how-to-play-piano-like-shaun-martin-snarky-puppy/)). The verification pass **corrected the placement**: the chords replace the V chord, not a I bar. Hear and Play's snippet gives the middle chord as "E7(b9)" or "E altered" ([Hear and Play, 7-3-6 vs minor 2-5-1](https://www.hearandplay.com/main/7-3-6-chord-progression-vs-minor-2-5-1-chord-progression)).

**Trigger:** V (triad or V7) of the key followed by vi, with T = vi.

**Replacement:** the V span becomes `iiø7 – V7(b9/alt) → im7` *(source chords: A → C♯m7(♭5) F♯7 → Bm7, D major, 3/4)*. The beat split sits in an image, so the derived rule splits the span evenly.

**Melody breakers:** T's b3 over the iiø7 half (its b9), and T's 1 over the V7 half (natural 11).

**Level:** L2; the extended 7-3-6-2-5-1 chain is L3.

**Overlap:** an existing "secondary minor ii–V into a diatonic target" rule may already produce this output. The new parts are the trigger (it replaces the V that precedes vi instead of inserting chords) and the requirement that III7 carry b9 or altered tensions.

### 9. "The important minor": V7 → m6 on the dominant's fifth

**Evidence: Verified (full text read); attributed to Harris via the Companion.** "Dominant (Dom / V) chords can be substituted by the minor 6 (m6) chord on their 5th scale degree (not always, it is a matter of style). Barry Harris calls this m6 chord the important minor" ([Companion, Six-Chords](https://barrycompanion.com/six-chords/)).

Two caveats apply. PianoGroove instead voices G7 as G6/dim ([PianoGroove](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)). The altered form (A♭m6 for G7alt) is **Unverified**, because it appears only on Cloudflare-blocked jazzguitar.be threads.

**Trigger:** V7 → I, V at least 2 beats.

**Replacement:** `V7 → iim6 (1) – dim a half step below ii (1)`, repeated for 4 beats. In C this is Dm6 – C♯°7; the dim contains V's root.

**Melody breakers:** 1 (sus 4 of V), b3 (b13), b6 (b9) and #4 (major 7 of V).

**Level:** L2. Some engines will treat iim6 as a rootless V9 voicing. It is in scope only because the chord symbol changes.

### 10. 4-3-2-5-1 turnaround

**Evidence: Snippet-sourced; general gospel practice; chord qualities unverified.** Hear and Play describes a turnaround that starts on the 4-chord and passes through "the 3-chord, the 2-chord, and the 5-chord". It compares the move to the Amen cadence and uses "As The Deer" as the example ([Hear and Play, turnarounds](https://www.hearandplay.com/main/who-else-wants-to-stop-playing-regular-turnaround-progressions)).

**Trigger:** a 2-bar I–vi–ii–V turnaround into T.

**Replacement:** `IV (2) – iii7 (2) – ii7 (2) – V7 (2) → I`.

**Melody breakers:** 1 and 4 over iii7 (its b13 and b9). A 7 over IV is a tolerable #11.

**Level:** L1.

### 11. 3-4-#4-5-5 turnaround

**Evidence: Snippet-sourced; general gospel practice.** Hear and Play: the progression "moves from chord 1, played over the 3 in the bass, to chord 4, then to chord #4, then chord 1 over the 5, before ending on chord 5", and is "one of the signature progressions in gospel and jazz music" ([Hear and Play, top 4 gospel progressions](https://hearandplay.com/main/top-4-gospel-progressions/)). The quality of the #4 chord is not stated; a diminished 7th is implied only by a separate article title ([Hear and Play, #4 diminished](https://www.hearandplay.com/main/the-extended-resolution-of-the-4-diminished-seventh-chord)).

**Trigger:** a 2-bar lead-in from I to V, with T = V.

**Replacement:** `IV/6 – bVII – vii°7 – IV/1 → I` relative to T. In key terms this is `I/3 – IV – #iv°7 – I/5 → V`, 2 beats each.

**Melody breakers:** T's b7 (the key's 4) over vii°7 (its b9) and over IV/1 (its natural 11).

**Level:** L2.

**Overlap:** IV – #iv°7 – I/5 *is* the excluded diminished passing chord. The technique survives only as a bass-line template (3–4–#4–5–5) that adds I/3 (technique 3) and the cadential I/5 → V. If the engine already emits IV – #iv°7 – I/5, implement this as a composite preset, not a new rule.

### 12. Added IV and walk-down on a prolonged final I

**Evidence: Verified (full text read) for the prose; the walk-down chords are Unverified; general gospel practice.** PianoWithJonny on the final phrase of "Amazing Grace": "it takes a prolonged 1-chord and adds a 4-chord! Then, the walk-down can be easily applied". The same page lists "IV can be added to delay resolution to I (mm 33)" ([PianoWithJonny, Amazing Grace](https://pianowithjonny.com/piano-lessons/amazing-grace-gospel-style/)). The walk-down chords are in an unreadable image.

**Trigger:** a final I held for at least 2 bars.

**Replacement:** `I (1 bar) → IV (≥2 beats) → [walk-down, unverified] → I`. Only `I – IV – I` is fully specified.

**Melody breakers:** few. A 7 over a plain IV triad is a #11 (soft); use IVmaj7 under a melody 3. The filter stays incomplete until the walk-down is known.

**Level:** L1. If the engine already inserts a plagal IV, the new part is the walk-down.

### 13. Tonic ↔ V9sus4 vamp ("Peace Piece")

**Evidence: Snippet-sourced (Evans; not re-verified).** Alan Kurtz describes "Peace Piece" as "a hauntingly slow vamp that alternates between C-Major 7th and G-9 suspended chords". He says Evans used a similar structure in "Flamenco Sketches" and in his "Some Other Time" arrangement ([Peace Piece essay](https://jazz-site.pages.dev/music/bill-evans-peace-piece); [The Listener's Club](https://thelistenersclub.com/2016/05/13/bill-evans-some-other-time/)). The Hooktheory transcription was not opened.

**Trigger:** a static I of at least 2 bars, or an intro, tag or ending on the final I.

**Replacement:** `Imaj7 (1 bar) – V9sus4 (1 bar)`, repeated to fill the span. An optional variant keeps the tonic pedal under the sus chord (`V9sus4/1`).

**Melody breakers:** on the sus bars, a held 7, #4, b3 or b6.

**Level:** L2.

### 14. 4-5-b6-b7-1 "fancy ending"

**Evidence: Snippet-sourced; chord qualities Unverified; general gospel practice.** Hear and Play: the progression "can be used to give a song a fancy ending" and is "used to substitute chord 1 at the end of a song" ([Hear and Play, common progressions](https://www.hearandplay.com/main/the-application-of-common-chord-progressions-in-gospel-music)). No readable source showed the chord qualities.

**Trigger:** the final I of a song.

**Replacement:** `IV (2) – V (2) – bVI (2) – bVII (2) → I` across the two bars that would have held I. Triads are assumed.

**Melody breakers:** 3, 6 and 7 over bVI and bVII.

**Level:** L2.

**Overlap:** only the last link touches the excluded backdoor. The backdoor is iv7–bVII7 (dominant), while this is a major-triad chain.

### 15. Constant-structure chain

**Evidence: Snippet-sourced (Evans and Hancock; not re-verified).** Paul Schmeling's *Berklee Today* article (Summer 2001) credits the technique to Hancock and Evans in the 1960s. It cites Evans's "Night and Day", with **a run of maj7 chords in the first seven bars and m7 chords in the next six**, voiced as Lydian slash chords like D♭maj7/G♭ ([Berklee Today](https://www.berklee.edu/berklee-today/summer-2001/Reharmonization)). Wikipedia, citing that article, gives *(source chords)* `Fmaj7–Abmaj7–Dbmaj7–Gbmaj7–C13sus4` ([Wikipedia, Constant structure](https://en.wikipedia.org/wiki/Constant_structure)). The "Maiden Voyage" A section moves D7sus → F7sus ([JazzAdvice](https://www.jazzadvice.com/mastering-sus-chords-adding-options-to-your-arsenal/)), and Wikipedia notes Hancock's "dissonant chromatic planing" ([Wikipedia, Herbie Hancock](https://en.wikipedia.org/wiki/Herbie_Hancock)). The bar-by-bar Evans chords were never seen.

**Trigger:** at least 4 bars of functional changes into I, or a static chord of at least 8 beats.

**Replacement:**
- Template: `Imaj7 – bIIImaj7 – bVImaj7 – bIImaj7 – V13sus4 → I`, one chord per bar.
- Sus pair: `I7sus4 (n/2) – bIII7sus4 (n/2)`.
- Same-quality chromatic approach: `bIImaj7 (2) → Imaj7`.

**Melody breakers (derived by this report's check of each chord):** the fixed template is safe only on 1 and 5, and on 4 except over the opening Imaj7. Melody 2, 3, 6 and 7 each form a b9 or minor-against-major clash with at least one chord. A useful rule therefore needs the melody-driven version, which chooses each root so the melody is a chord tone.

**Level:** L3 template; L4 melody-driven.

**Overlap:** the chromatic same-quality approach contains no ii–V, so it is distinct from the excluded chromatic ii–V approach.

### 16. Dominant-free substitution (V7 → vm7 or bVIImaj7)

**Evidence: mixed.**
- *Evans, snippet-sourced:* PianoGroove says "Time Remembered" contains no dominant 7th, half-diminished or diminished chords ([PianoGroove](https://www.pianogroove.com/jazz-piano-lessons/time-remembered-tutorial/)). That is a composition, so the rule is an extrapolation.
- *Glasper, verified:* Pellegrin documents Glasper's "avoidance of dominant harmonies… Major and minor harmonies are used exclusively" ([Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)), but names no specific V substitute.
- *Neo-soul "minor v", Unverified:* only a snippet about "Mercy" supports it ([Tony Conniff](https://tonyconniff.com/?p=2996)).

**Trigger:** V–I or ii–V–I, with V at least 2 beats.

**Replacement:** `V7 → vm7(9)` or `V7 → bVIImaj7`, with `iiø7 → iim7`. Span lengths are kept.

**Melody breakers:** 7, b6, b3 and any other dominant alteration.

**Level:** L2 (vm9); L3 (bVIImaj7, or a fully de-dominantized span).

**Overlap:** bVIImaj7 → I shares its root with the excluded backdoor bVII7. It differs in quality (major 7th, no b6 of T).

### 17. "Six on the fifth" (I6 → V6 over the tonic bass)

**Evidence: Verified (full text read); attributed to Harris via secondary teaching sources.** The Companion: "The M6 chords on the I and the V are interchangeable (e.g: C6 and G6). It sounds better to keep the original root in the bass if choosing the major on the 5th" ([Companion, Six-Chords](https://barrycompanion.com/six-chords/)). PianoGroove: "Switch to G6 / Related Diminished for variety and different color" ([PianoGroove](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)).

**Trigger:** I6/Imaj7 lasting at least 2 beats.

**Replacement (in place):** `I6 (2) – V6/1 (2)`, optionally with each chord's dim partner.

**Melody breakers:** 4 on the V6 beats. Melody 1 and 6 are tolerable; 2, 3, 5 and 7 are safest.

**Level:** L2. This is borderline voicing: the chord symbol changes only as an upper-structure slash chord.

### 18. Deceptive or third-related target swap

**Evidence: Snippet-sourced (Hancock; forum and course documents; not re-verified).** A course analysis of "Dolphin Dance" notes that "a number of II-V progressions do not immediately resolve to the expected tonic sonority", including V–vi in E♭ ([Docsity](https://www.docsity.com/en/docs/analysis-hancock-dolphin-dance-theory-of-twentieth-century-music-musc-216/6850506/)). A forum reads Gmaj → D- as standing in for E♭maj → B♭- ([jazzguitar.be](https://www.jazzguitar.be/forum/jazzguitar-lessons/16356-august-2011-dolphin-dance.html)). Waters says "Dolphin Dance" follows the major-third model "more covertly" ([Waters, Integral 24](https://theory.esm.rochester.edu/integral/wp-content/uploads/2019/06/INTEGRAL_24_waters.pdf)). All of these are compositional, not reharms of standards.

**Trigger:** ii–V–I where the I lasts at least 1 bar and is not the final chord.

**Replacement:** A is `I → vim7` over the same span. B is `I → IIImaj7`, optionally followed by its own vm7.

**Melody breakers:** for A, 4 (b6 of vi). For B, only 3 and 7 are safe.

**Level:** A L2; B L3.

**Overlap:** A may already exist as a deceptive-cadence rule. B's major-third relation resembles Coltrane changes, but it uses a single swap with no cycle and no inserted dominants.

### 19. Shout changes

**Evidence: Snippet-sourced; general gospel practice (PianoGroove was blocked).** PianoGroove's "War Cry" variation moves to the minor VI chord ("G-6 in the key of B♭"), then to IV, then back to I. The changes vary by denomination ([PianoGroove, Holy Shout](https://www.pianogroove.com/blues-piano-lessons/holy-shout-music-tutorial/)).

**Trigger:** a static I of at least 4 bars at shout tempo.

**Replacement:** `I (1 bar) – vim6 (1) – IV (1) – I (1)`.

**Melody breakers:** 4 and 5 over vim6 (semitone clashes with its 6th). A 7 over IV is a tolerable #11. **[writer-corrected]** The first pass said 7 breaks vi6; it is vi's 9.

**Level:** L2.

### 20. Lydian slash II/I for Imaj7

**Evidence: Snippet-sourced (Hancock; forum; partial).** A guitar-forum analysis reads the A/G in "Dolphin Dance" as Lydian or Lydian dominant ([jazzguitar.be](https://www.jazzguitar.be/forum/jazzguitar-lessons/16356-august-2011-dolphin-dance.html)). Waters names a "slash-chord vocabulary" in the tune (snippet). No source shows Hancock substituting II/I for a written maj7 in a standard.

**Trigger:** Imaj7 lasting at least 2 beats.

**Replacement (in place):** `Imaj7 → II/1`.

**Melody breakers:** 4.

**Level:** L3.

### 21. Family-of-four dominant: III7 for V7

**Evidence: Verified (full text read) for the mechanism; the chord-symbol rule is derived.** The Companion: "There are 4 dominant chords that come from each of the 3 diminished chords… The 4 dominant chords of the family and especially their roots, are interchangeable… you can play a root of another dominant from the same family of 4 dominants in the bass" ([Companion, Family](https://barrycompanion.com/family/)). PianoGroove says a G7b9 voicing "can also function as… E7 (Secondary dominant)" ([PianoGroove](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)). **Label correction:** in the Companion, Harris's "brothers and sisters" means the four notes of a diminished chord, not the four dominants ([Companion, Harmony](https://barrycompanion.com/harmony/)).

**Trigger:** V7 → I.

**Replacement:** one of three forms:
- `V7 → III7(b9)` for the same span;
- the bass swap `V7(b9)/3`;
- `III7 (2) – V7 (2)`.

**Melody breakers:** 6 (the natural 11 of III7) and b3.

**Level:** L3.

**Overlap:** the bII7 and bVII7 members of the family are the excluded tritone sub and backdoor. III7 is also V7/vi, which an engine may already emit. The new part is III7 resolving directly to I.

### 22. Glasper Slide family (Slide, parallel toggle, hexatonic pole)

**Evidence: Verified (full text read); attributed to Robert Glasper.** Pellegrin analyzes "North Portland" (*Canvas*, Blue Note, 2005). He finds its A section "typical for Glasper in its lack of a clear tonal center, its avoidance of dominant harmonies, its tertian melodic structures, and its emphasis on S and LP/PL transformations". He defines Slide as holding the third of a major triad while root and fifth move by half step to form a minor triad. He cites three moves:
- E major → F minor (mm. 1–2);
- C minor → C major (mm. 3–4);
- E major → C minor, a hexatonic pole (mm. 91–93).

([Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)). Baker's 2019 *Theory and Practice* article analyzes the same head with ic3/4 "cyclic slides", but it was not read. These are compositional moves, not reharms of standards.

**Trigger:** a major or maj7 chord lasting at least 2 beats in a modal or ballad context.

**Replacement:** split the span in half.
- Slide: `I → #im7`.
- P toggle: `im → I`.
- H (L4): `I → bvim`.

**Melody breakers:**
- Slide: only 3 and 7 survive.
- P toggle: b3 breaks the major half and 3 breaks the minor half.
- H: there are no common tones, so the melody must move.

**Level:** Slide L3; P L2; H L4.

### 23. Negative-harmony dominant (V7 → ivm6)

**Evidence: Unverified as a player practice; the theory is verified.** The current Wikipedia article (read in full) puts the axis at "the midpoint between the root and the fifth (i.e. between E♭ and E in the key of C)". It credits Steve Coleman with the term and says Collier "has not explicitly applied the exact methods of negative harmony in his music" ([Wikipedia, Negative harmony](https://en.wikipedia.org/wiki/Negative_harmony)). **It contains no G7 → Fm6 example**, which corrects the first pass. That mapping is computed (n → 7−n mod 12).

**Trigger:** V7 → I, at least 2 beats.

**Replacement:** `V7 → ivm6` over the same span. The L4 form is `ii7 V7 → vm7 ivm6 → I`.

**Melody breakers:** 6 and 3; 7 is risky.

**Level:** L3/L4.

**Overlap, recommend dropping:** ivm6 has the same pitches as iiø7, ivm6 → I is the minor plagal cadence, and in Harris's terms ivm6 is the "important minor" of bVII7, which places it inside the excluded backdoor family ([Companion, Chord Context](https://barrycompanion.com/chord-context/)). The only new element is the trigger, since it replaces a V. Keep it only if the engine has no minor-plagal rule.

### 24. Held-melody-note (melodic pedal) generator

**Evidence: snippet-sourced for Evans (not re-verified); verified for the neo-soul half.** A paper on Evans's "Goodbye" names **melodic pedals** as one of two key techniques, the other being tritone subs at cadences ([Academia.edu](https://www.academia.edu/6947502/Bill_Evans_and_the_Limits_of_Schenkerian_Analysis)); its author and year were not seen. PianoWithJonny's neo-soul lesson (read in full) says songwriters "use borrowed chords containing at least one common tone within the primary key. Then, they voice the chords with the common tone on top", and "the majority of the chords… are no more than a minor 3rd apart" ([PianoWithJonny, neo soul](https://pianowithjonny.com/piano-lessons/4-steps-to-play-neo-soul-chords-on-piano/)).

**Trigger:** the melody holds or repeats one pitch across at least 2 chords or 1 bar.

**Replacement:** a search over maj7/m7 chords (with 9, 11 or 13) that contain the held note as a non-avoid tone, with consecutive roots at most a minor third apart. Example templates: melody 1 over a 2-bar ii–V becomes `bVImaj7 – ivm7 → I`; melody 5 gives `Imaj7 – bIIImaj7 – IVmaj7`.

**Melody constraint:** definitional; the held note must be a non-avoid tone of every chord.

**Level:** L4 generator, not a fixed rule.

## A dozen candidates collide with excluded or existing rules

Several candidates are the excluded rules under another name. They split into those dropped outright and those kept with a stated difference.

**Dropped:**
- The **augmented-sixth bVI7 → V** listed among Evans's devices ([Academia.edu, Bill Evans papers](https://www.academia.edu/Documents/in/Bill_Evans)) is the tritone sub of V/V.
- The **A♭7 → A♭9(♯11) passing chord** in "The Yellow Jacket" is bVI7 in D with no stated target, so it falls under the tritone or chromatic-approach rules.
- The **negative dominant** (23) sits in the minor-plagal and backdoor family.
- **II → II7 before V** from the Yellow Jacket lesson is an ordinary secondary dominant.
- **Minor plagal IV → iv → I** (Hear and Play snippet) and its neo-soul colouring **IVmaj9 → ivm9** (blog snippets) are standard modal interchange and probably already exist.

**Kept with a stated difference:**
- **6–dim alternation** (5): the dim sits inside one chord's span.
- **3-4-#4-5** (11): kept as a bass-line preset.
- **7-3-6** (8): the trigger replaces V.
- **Family III7** (21): resolves directly to I.
- **bVIImaj7** (16): major-7th quality, not dominant.
- **IIImaj7 target swap** (18): no cycle.
- **4-5-b6-b7-1** (14): a triad chain, not iv7–bVII7.

Under strict "chords only" accounting, **I/3** (3), **six on the fifth** (17) and **iim6 for V7** (9) could all be called voicings. They stay on the list because each changes the chord symbol or the bass note, which this engine can express.

## Fifteen leads stay unverified or out of scope

| Candidate | Player / tradition | Status | Why excluded |
|---|---|---|---|
| ii–IV–vi–I third-chain "slides" (major); bII–iv–VI–i (minor) | Glasper | Unverified | Only a Scribd outline of unknown provenance ([Scribd](https://www.scribd.com/document/540632532/GlasperHarmony)); Pellegrin documents half-step Slides and major-third relations instead |
| Whole-step maj7#11 / m9 planing | Neo-soul | Unverified | Blog snippets only ([Motifkit](https://motifkit.com/neo-soul-chord-progressions/)) |
| im9–IV9 Dorian vamp | Neo-soul | Unverified | Snippet says "IVmaj9", which is not diatonic to Dorian; no readable source |
| "Voyage" chromatic minor neighbour (im7 → #im7 → I7alt → iv) | Barron | Unverified | Recording confirmed; chord order only in an unread Utah PDF ([Utah](https://music.utah.edu/documents/ensemble-audition-excerpts/jazz/2021/voyage-ls.pdf)); a composition, not a reharm |
| Harmonic anticipation | Barron; Glasper | Barron unverified; Glasper verified as a melodic trait | Rhythmic span-shift, not a chord change; Pellegrin says Glasper "frequently anticipates the harmony of the following measure by a value of one to four eighth-notes" in improvised lines ([Pellegrin](https://www.gmth.de/zeitschrift/artikel/1162.aspx)) |
| Minor-iv pentatonic over I | Barron ("Anthropology") | Unverified | Melodic, not a comping rule |
| A♭m6 for G7alt | Harris | Unverified | jazzguitar.be threads behind Cloudflare |
| Descending minor-third dominant chain | Harris | Unverified | Only the family-substitution mechanism is sourced |
| bIII9#5 → T ("My Foolish Heart" bridge) | Evans? | Unverified attribution | JazzStandards.com gives the alternative without crediting Evans ([JazzStandards](https://www.jazzstandards.com/compositions-1/myfoolishheart.htm)) |
| "Speak Like a Child" polychords | Hancock | Not rule-izable | Hancock says no single label "would really include everything involved"; an L4 display feature at most |
| "Butter notes" | Hancock | Voicing anecdote | Wording disputed ("butter" vs "bottom"); concerns omitted chord tones, not substitution |
| Kenny Barron voicing (m11 / maj7#11) | Barron | Verified | Voicing only ([PianoGroove](https://www.pianogroove.com/jazz-piano-lessons/kenny-barron-voicing/)) |
| Thomas Whitfield chord, "Holy chord", Fred Hammond turnaround, back-cycling | Gospel | Unverified | No chord definitions found |
| iii–VI subs, V → bVI deceptive, iv / bVIImaj7 interchange | Evans | Unverified | No Evans-specific source |
| maj7#5 for I, whole-tone dominants, m7 a half step up for V7 | Barron | Unverified | No source found |

**The Kenny Barron result is the starkest.** The full Smithsonian oral history (76 pp., read end to end) never mentions reharmonization, substitution, tritone, pedal points, "Spring Is Here" or "Voyage". His only harmonic statement is pedagogical: "I would give students the possibilities. These are the things that can happen on a dominant-seventh chord" (p. 22) ([Smithsonian transcript](https://amhistory.si.edu/jazz/Barron-Kenny/Barron_Kenny_Transcript.pdf)). Barron appears in the main list only through the snippet-level pedal claim in technique 6.

**Shaun Martin is covered only through one recording.** No Shaun Martin masterclass was found. Open Studio's "Elements of Gospel Piano" is taught by **Peter Martin**, not Shaun ([Open Studio](https://www.openstudiojazz.com/courses/elements-of-gospel-piano/)), so every Martin-attributed item rests on PianoWithJonny's single "Yellow Jacket" lesson.

## Specific unread sources would settle most open questions

Three bodies of text would upgrade the snippet-level Evans and Hancock items, which are the weakest part of the list:
- **Jack Reilly, *The Harmony of Bill Evans*** (Hal Leonard), cited by Wikipedia for "Time Remembered" ([Wikipedia](https://en.wikipedia.org/wiki/Time_Remembered)). It would settle techniques 13, 15, 16 and 24, along with the Hal Leonard *Bill Evans Plays* transcriptions and the "Some Other Time" / "Peace Piece" Hooktheory page ([Hooktheory](https://www.hooktheory.com/theorytab/view/bill-evans/peace-piece)).
- **Keith Waters, JMT 49/2 (2005), pp. 333–57** ([Carleton bibliography](https://jazztheory.ssac.carleton.ca/view.php?id=641)) and his *Postbop* Hancock chapter. They would give bar numbers for techniques 2, 6, 18 and 20. Reading them requires allowing music.arts.uci.edu.
- **Mark Levine, *The Jazz Piano Book*, chapter 4 (from p. 23)**, which would confirm the sus and susb9 claims in technique 1.

Several Hancock and Evans primary sources are also within reach. The MasterClass chapters "Case Study: Reharmonizing 'Round Midnight'" (11:26) and the "Dolphin Dance" case study are the most direct statements of Hancock's own method ([MasterClass](https://www.masterclass.com/classes/herbie-hancock-teaches-jazz/chapters/case-study-reharmonizing-round-midnight)). The full Schmeling *Berklee Today* article would give the exact "Night and Day" chords. The "Goodbye" Schenkerian paper would supply bar locations for the melodic pedals.

For the gospel and neo-soul items, the biggest single unlock is the **Hear and Play pages blocked by Cloudflare**. Reading them would confirm the chord qualities and beat placements for techniques 4, 10, 11 and 14, and for the minor plagal. After that come:
- the **PianoGroove "Holy Shout" and "Gospel Passing Chords & Substitutions"** lessons;
- the **PianoWithJonny notation images**, which are member PDFs, for the "Yellow Jacket" beat splits and the "Amazing Grace" walk-down;
- **Ben Baker, "A Cyclic Approach to Harmony in Robert Glasper's Music," *Theory and Practice* 44 (2019): 39–82** ([Academia.edu listing](https://www.academia.edu/95628265/A_Cyclic_Approach_to_Harmony_in_Robert_Glaspers_Music_Theory_and_Practice_44_2019_)), plus his MTO 26.3 article ([MTO](https://mtosmt.org/issues/mto.20.26.3/mto.20.26.3.baker.html)), which would decide whether the ii–IV–vi–I "slides" belong in the main list.

For Harris, the Keyboard Magazine October 1998 "Evolutionary Voicings" text (jazzworkshops.com redirects off the allowlist) and any primary Harris workshop video would replace the student-primer evidence. For Barron, Reynaud and Brun's *Kenny Barron: The Book* ([Henry Lemoine](https://www.henry-lemoine.com/en/catalogue/fiche/28817)) and the Scribd "Spring Is Here" transcription are the only leads to a chord-level source.

## Conclusion

The gap between a typical rule set and what these players do is mostly structural, not lexical. Adding more chord-for-chord swaps would capture little of it. Roughly half the list needs one of three engine capabilities: a **slash-bass field** (3, 4, 6, 11, 17, 20, 21), **in-place subdivision where the target is the replaced chord itself** (5, 7, 9, 13, 17, 19, 20, 22), and a **melody-aware root search** (15 at full strength, 24). Building those three features first would unlock more of the missing sound than any single new substitution. The melody filters also show that the "advanced" rules are the most melody-constrained. The constant-structure template survives only melody 1, 4 and 5, and the Glasper Slide only 3 and 7, so L3/L4 rules should fire only after a melody check, never as blind span swaps.

The evidence picture changes how the trainer should present its sources. The best-documented material is gospel (via PianoWithJonny) and Harris (via the Companion). Both are pedagogical descriptions of a tradition, not transcriptions of specific solos. The famous Evans and Hancock devices remain snippet-level until Reilly, Waters and Levine are read. The trainer should label rules by attribution strength: "documented on recording X", "taught as tradition Y" or "theory-derived". A single "by Bill Evans" badge would overstate what is actually known.
