# Bill Evans reharmonization techniques (for a transposing, span-replacement rule engine)

> **Method caveat (read first):** WebFetch failed for every host I tried (berklee.edu, en.wikipedia.org, ruor.uottawa.ca, newyorkjazzworkshop.com all fail with ENOTFOUND, so they are outside this session's allowed network). Every citation below therefore comes from **search-engine result summaries and snippets** of the linked pages, not from my own reading of the full pages. I saw **no page numbers or timestamps** in any book or video, so none are given. The one exception is a "~20 minute mark" for "Star Eyes" in *The Universal Mind of Bill Evans*, which a fan blog states. Chord spellings marked **[inference]** are my own interval-relative encodings and are not quoted from a source. Excluded per brief: tritone sub, backdoor ii–V, chromatic ii–V approach, diminished passing chords, Coltrane changes, pure voicings.
>
> To verify fully, these hosts must be allowed in the session's network settings: www.berklee.edu, en.wikipedia.org, ruor.uottawa.ca, newyorkjazzworkshop.com (and likely pianogroove.com, hooktheory.com, academia.edu, scholar.colorado.edu).

---

## Technique 1: Tonic ↔ sus-dominant two-chord vamp ("Peace Piece" / "Some Other Time" vamp)

### Takeaway
This is the best-documented Evans device that a typical rule set lacks. A static or closing I chord is turned into an alternating **Imaj7 ↔ V9sus4** vamp, with no V7 and no ii. Several sources tie it to "Peace Piece" (Everybody Digs Bill Evans, 1958), to his "Some Other Time" arrangement, and to "Flamenco Sketches".

### Cited Findings
- "Peace Piece" is described as "a hauntingly slow vamp that alternates between C-Major 7th and G-9 suspended chords" (Alan Kurtz essay) — [Bill Evans: Peace Piece](https://jazz-site.pages.dev/music/bill-evans-peace-piece)
- When Evans recorded "Some Other Time" in 1958 he also recorded his own variation titled "Peace Piece", and the variation was the version issued on the original LP — [Bill Evans: Some Other Time (The Listener's Club)](https://thelistenersclub.com/2016/05/13/bill-evans-some-other-time/); [Peace Piece essay](https://jazz-site.pages.dev/music/bill-evans-peace-piece)
- Kurtz says Evans used "a similar harmonic structure in other settings", namely "Flamenco Sketches" (Kind of Blue) and his interpretation of Bernstein's "Some Other Time" — [Peace Piece essay](https://jazz-site.pages.dev/music/bill-evans-peace-piece)
- A review states that "Flamenco Sketches" was partly based on Evans's "Some Other Time" arrangement, and that Evans had earlier used the slow opening vamp as a building block in solo piano work — (search snippet; the source was among [thelistenersclub](https://thelistenersclub.com/2016/05/13/bill-evans-some-other-time/) / [NY Sun "Making Evans Proud"](https://www.nysun.com/article/arts-making-evans-proud); I could not confirm which page said it)
- Hooktheory has a chord transcription of "Peace Piece" — [Hooktheory: Peace Piece](https://www.hooktheory.com/theorytab/view/bill-evans/peace-piece) (I could not open it to check the chords)

### Inferences
- **Rule encoding [inference]:**
  - *Trigger:* (a) a static Imaj7/I6 lasting ≥2 bars, or (b) the final I of a tune or section used as an intro, tag or ending vamp.
  - *Replacement:* `Imaj7 (1 bar) | V9sus4 (1 bar)`, repeated to fill the span. Optional variant: keep a I pedal in the bass under the V9sus4 (`V9sus4/1`). This matches the commonly cited left-hand ostinato, but I did not verify it.
  - *Span:* the whole static-I span. The replacement leaves the length unchanged; it subdivides into 1+1 bar pairs (or 2+2 in slow tempos).
- *Melody constraints [inference]:* V9sus4 = 5–1–2–4–6 relative to I. A melody on **3 of I (major 3rd)** sounding against V9sus4 clashes with the sus 4 of V (which is the tonic). In practice that 3 then reads as a 13 of V, so it is tolerable. The clash that matters is melody on **#4/#11 of I** with V9sus4, or a sustained **7 of I (leading tone)**, because it sounds against the sus "4" (the tonic) a semitone away. Block it when the melody holds 7 of I for the whole V9sus4 bar.
- *Level:* **L2** (common, easy to hear, two chords).
- *Frequency:* Heard on "Peace Piece", the "Some Other Time" intro/vamp and "Flamenco Sketches". It is a signature device of the 1958–59 period. I have no quantitative data.

### Gaps
- I did not see the exact bar or timestamp where the vamp starts or stops in "Some Other Time". The voicings and the bass note under the sus chord were not confirmed (the Hooktheory page could not be fetched).

---

## Technique 2: Sus / Phrygian dominant in place of V7 (V7 → V7sus4 or V7sus4(b9) → I)

### Takeaway
This is plausible and widely taught, but it is **only partly verified as an Evans-specific reharm**. Evans's sus usage in "Peace Piece" is sourced (Technique 1). The **susb9/Phrygian** variant is sourced only to Mark Levine's general theory and to the Phrygian section of "Flamenco Sketches" (from my knowledge, not verified this session), not to a documented Evans reharm of a standard.

### Cited Findings
- Susb9 chords are also called sus7b9, dominant 7 sus4 b9, Phrygian dominant, or "Phrygian" chords — [JazzAdvice: Phrygian & Sus Flat 9 Chords](https://www.jazzadvice.com/lessons/phrygian-and-susb9-chords-demystified-premium/)
- Mark Levine (*The Jazz Theory Book*), as quoted on a forum: "The Phrygian mode is usually played, not over minor 7th chords, but over susb9 chords". This is Levine, not Evans — [jazzguitar.be forum thread on Levine](https://www.jazzguitar.be/forum/theory/14578-mark-levine-phrygian-mode-susb9-chord.html)
- My searches turned up **no** source documenting a specific Evans susb9 reharm of a V7 in a standard — [search results summary; JazzAdvice / jazzguitar.be pages above]

### Inferences
- **Rule encoding [inference]:**
  - *Trigger:* V7 resolving down a 5th to I (or i), lasting ≥2 beats, usually as the V of a ii–V–I.
  - *Replacement A (L2):* `V7 → V9sus4` (or `V7sus4 → V7` split 2+2 beats).
  - *Replacement B (L3):* `ii7 | V7 → V7sus4(b9)` over the whole ii–V span. The voicing is the equivalent of `bVIImaj7/5` or `iv m7/5` relative to I, i.e. Phrygian on 5.
- *Melody constraints:* Melody on the **3 of V (leading tone, 7 of I)** breaks both versions, because the sus 4 sits a semitone above it. For the b9 version, melody on the **natural 9 of V (2 of I)** clashes with the b9 (b6 of I). Melody on the **13 of V (3 of I)** is fine for plain sus but is a major 7th above the b9 in the susb9 voicing. It is usable but harsh.
- *Level:* plain sus = **L2**; susb9/Phrygian = **L3**.
- *Frequency:* Plain sus dominants are frequent in Evans. I cannot quantify susb9; I believe it is more characteristic of post-1960s players (Hancock, Tyner) than of Evans. That belief is unverified.

### Gaps
- No transcription with a bar number showing Evans replacing a written V7 with V7susb9 was found. The "Flamenco Sketches" Phrygian section (D Phrygian/Spanish in Davis's scale-sketch scheme) is from my background knowledge and was not verified here.

---

## Technique 3: Constant-structure reharmonization (parallel maj7 chain, then m7 chain)

### Takeaway
This is **well documented**. Paul Schmeling's Berklee Today article (Summer 2001), "Reharmonization with Constant Structure Chords", credits the technique to Evans and Hancock in the 1960s. It cites Evans's **"Night and Day"**: the first 7 bars are reharmonized as a run of **maj7** chords and the next 6 bars as a run of **m7** chords. A deterministic rule set built on functional substitutions would miss it entirely.

### Cited Findings
- Article: Paul Schmeling, "Reharmonization with Constant Structure Chords", *Berklee Today*, Summer 2001. It describes the technique as explored by Herbie Hancock and Bill Evans in the 1960s, built on a series of chords of the same quality and mixing functional and non-functional sounds — [Berklee Today](https://www.berklee.edu/berklee-today/summer-2001/Reharmonization); alt copy [college.berklee.edu](https://college.berklee.edu/bt/131/reharmonizing.html); [Scribd copy](https://www.scribd.com/doc/297624338/Reharmonization-With-Constant-Structure-Chords)
- Evans's "Night and Day" reharm: a series of **major 7th chords in the first seven bars, then minor 7th chords in the next six**. The Lydian chords are voiced in hybrid form, e.g. **Dbmaj7/Gb** and **Bmaj7/E** — [Berklee Today (via search summary)](https://www.berklee.edu/berklee-today/summer-2001/Reharmonization)
- The article's "You're My Everything" example is a minor-7th series in which the author removed the B7 and A7 to keep pure m7s. It uses **Emaj7 and Gmaj7 as chromatic-approach chords** and **Bbm7 as an approach into the minor series**. This example is the article author's, not necessarily Evans's — [Berklee Today](https://www.berklee.edu/berklee-today/summer-2001/Reharmonization)
- Example constant-structure progression (Wikipedia, citing the Berklee article): **Fmaj7–Abmaj7–Dbmaj7–Gbmaj7–C13sus4** — [Wikipedia: Constant structure](https://en.wikipedia.org/wiki/Constant_structure)

### Inferences
- **Rule encoding [inference]:**
  - *Trigger:* a span of ≥4 bars of functional changes (e.g. I–vi–ii–V or a long ii–V chain). The melody must be known.
  - *Replacement:* every chord in the span becomes the **same quality** (maj7, or m7). Each root is chosen so the current melody note is 1/3/5/7/9/#11 (maj7#11) or 1/b3/5/b7/9/11 (m7). A melody-independent template taken from the Wikipedia/Berklee example, relative to a target I: `Imaj7 | bIIImaj7 | bVImaj7 | bIImaj7 | V13sus4 → I` (one chord per bar, replacing a 4–5-bar span ending in V→I).
  - A pure interval-relative rule cannot capture the melody-driven root choice. The engine would need either the fixed template above or a melody-aware root picker. **Recommend L4** for the melody-aware form and **L3** for the fixed template.
- *Melody constraints:* For maj7 chains, a melody note a **b9 above the root, or a natural 4/11**, is forbidden on that chord. Worked example with the fixed template: melody on **3 of I** (A in F) over **bIIImaj7** (Abmaj7) is a b9 above the root, so it clashes. Melody on **1 of I** over **bIImaj7** is the major 7th, which is fine. Simplest engine check: reject the template if any melody note in a bar sits a semitone above the root, 3rd, 5th or 7th of that bar's chord.
- *Level:* **L3 (template) / L4 (melody-driven)**.
- *Frequency:* "Night and Day" (likely the *Everybody Digs Bill Evans* 1958 version, which contains that tune; the article's exact recording was not seen) is the documented case. Constant structure is a frequent texture in Evans's 1960s–70s ballads and intros, but this is not quantified.

### Gaps
- Exact bar-by-bar chords of the Evans "Night and Day" reharm were not visible. Which recording the article transcribes (1958 *Everybody Digs* vs. a later live version) was not confirmed.

---

## Technique 4: Dominant-free ("non-functional") maj7/m7 chains — the "Time Remembered" principle

### Takeaway
"Time Remembered" (Evans original, first recorded 1962, first released 1966) reportedly contains **no dominant 7th, half-diminished or diminished chords**. For a rule engine this suggests a "de-dominantize" rule: replace every V7 / iiø7 / dim7 in a span with a m7 or maj7 chord that keeps the melody, giving a chain of non-functional maj7/m7 chords. This is a sibling of Technique 3, but it keeps roots near the original instead of forcing one quality.

### Cited Findings
- Piano Groove tutorial: "Time Remembered" doesn't contain any dominant 7th, half-diminished or diminished chords, making it "a modal composition with interesting chord changes" — [Piano Groove: Time Remembered Tutorial](https://www.pianogroove.com/jazz-piano-lessons/time-remembered-tutorial/)
- Jack Reilly, *The Harmony of Bill Evans* (Hal Leonard, 1992), is cited by Wikipedia as saying the piece is influenced by 16th-century modal polyphonists (Palestrina, Byrd, Frescobaldi) and the Impressionists (Debussy, Ravel) — [Wikipedia: Time Remembered](https://en.wikipedia.org/wiki/Time_Remembered) (no page number seen)
- Recording history conflict: first recorded 1962 with a quintet (released only in 1982 on *Loose Blues*), first released 1966 — [Wikipedia: Time Remembered](https://en.wikipedia.org/wiki/Time_Remembered); [Wikiwand mirror](https://wikiwand.com/en/Time_Remembered)

### Inferences
- **Rule encoding [inference]:**
  - *Trigger:* any ii–V–I or V–I span of ≥2 bars.
  - *Replacement:* `iim7 | V7 | Imaj7 →` `iim9 | bVIImaj7 (or V m7) | Imaj7`. That is, V7 becomes **v m7 (modal/Mixolydian-minor)** or **bVIImaj7** (keeps 2, 4 and 6 of the key, drops the leading tone). iiø7 becomes iim7 or bIIImaj7. Span = original ii–V; the length is kept.
  - Both substitutes come from modal interchange, but the motivation here is "no tritone / no leading tone", which is a distinct rule.
- *Melody constraints:* Melody on **3 of V (leading tone)** breaks it, because the substitute removes that pitch. Melody on **b9/#9/b13 of V** breaks it too.
- *Level:* **L3**.
- *Frequency:* Characteristic of Evans compositions ("Time Remembered", modal sections). How often he applied it to *standards* is not documented in what I found.

### Gaps
- I did not see Reilly's chord analysis of "Time Remembered" or the actual chord list. The rule is an extrapolation from a composition, not a documented reharm of a standard.

---

## Technique 5: Melodic-pedal reharmonization (held melody note, moving harmony underneath)

### Takeaway
A Schenkerian study of Evans's arrangement of "Goodbye" names **melodic pedals** as one of two key techniques; the other is tritone substitution at nearly every cadential dominant, which is excluded. For the engine this means: when the melody holds or repeats one pitch, choose a chain of chords that each contain that pitch with a different function.

### Cited Findings
- "Bill Evans and the Limits of Schenkerian Analysis" (paper on academia.edu / ResearchGate) finds Evans uses tritone substitution at every cadential dominant except the final one in "Goodbye", while the original uses it only in the final cadence. It identifies **melodic pedals** as the other key technique — [ResearchGate](https://www.researchgate.net/publication/305001119_Bill_Evans_and_the_Limits_of_Schenkerian_Analysis); [Academia.edu](https://www.academia.edu/6947502/Bill_Evans_and_the_Limits_of_Schenkerian_Analysis)
- The same paper (per search summary) also discusses Evans's "My Foolish Heart" arrangement (1966), including a tritone sub in the first phrase — [Academia.edu](https://www.academia.edu/6947502/Bill_Evans_and_the_Limits_of_Schenkerian_Analysis)
- A summary of Evans research on Academia.edu lists four reharm devices: tritone substitution, backdoor ii–V, ii–V from secondary keys, and **augmented-sixth-like sonorities** — [Academia.edu: Bill Evans research papers](https://www.academia.edu/Documents/in/Bill_Evans) (I could not tell which paper the list came from)

### Inferences
- **Rule encoding [inference]:**
  - *Trigger:* the melody holds the same pitch for ≥2 consecutive chords (or ≥1 bar), commonly 1, 5 or 3 of the target.
  - *Replacement:* fixed templates, e.g. melody on 1 of I over a 2-bar `ii–V→I` span: `bVImaj7 (melody = 3) | IVm7 (melody = 5) | ... → Imaj7`; melody on 5 of I: `Imaj7 | bIIImaj7 (melody = 3) | IVmaj7 (melody = 9)`. A truly general version needs a melody-aware search, so treat it as an **L4** generator, not a fixed rule.
- *Melody constraints:* this technique is defined by the melody; the held note must be a non-avoid tone of every substitute chord.
- **Augmented-sixth sonority [inference]:** `bVI7 → V` (or `bVI7 → I6/4`). In interval terms this equals the tritone sub of V/V, so the existing tritone rule probably already covers it. Flag it as a likely duplicate.
- *Level:* **L4** (melody-driven).
- *Frequency:* No quantitative data. The paper treats it as central to "Goodbye".

### Gaps
- I did not see the paper's author or year, or which bars of "Goodbye" carry the melodic pedals. The sources are uploads to academia.edu/ResearchGate, so peer-review status is unknown.

---

## Technique 6: Bass pedal under a moving progression (intros / "Very Early", "Re: Person I Knew", "Turn Out the Stars")

### Takeaway
**Only partly verified.** Piano Groove describes Evans using pedal points and shifting tonal centres, and ties this to "Turn Out the Stars". I could not source the specific pedal claims for "Very Early" or "Re: Person I Knew".

### Cited Findings
- Piano Groove (Tuomo Uusitalo article): Evans uses pedal points and shifting tonal centres to create motion, illustrated with "Turn Out the Stars". In "Very Early" he modulates between three keys within the first few bars, using dominants — [Piano Groove (Uusitalo)](https://www.pianogroove.com/?p=31201)
- *Moon Beams* (1962) introduced "Re: Person I Knew" and "Very Early"; Evans wrote "Very Early" as an undergraduate — [Wikipedia: Moon Beams](https://en.wikipedia.org/wiki/Moon_Beams)

### Inferences
- **Rule encoding [inference]:**
  - *Trigger:* `ii7 | V7 | I` (or a I–vi–ii–V turnaround) at the start or end of a section, ≥2 bars.
  - *Replacement:* keep the chord symbols but put the bass of the target on all of them: `ii7/1 | V7sus4/1 | Imaj7` (tonic pedal). A dominant-pedal variant uses the dominant's root (5) as the bass under the span before I: `IVmaj7/5 | bVIImaj7/5 | V7sus4 → I`.
  - This changes the chord symbol (slash bass), so it is in scope.
- *Melody constraints:* Melody on **b2/b9 of the pedal note**, or the **major 7 above the pedal held against a ii chord**, is harsh. Pedal under V7 with melody on 3 of V (leading tone) gives a major-7th clash against the I pedal, which is idiomatic. Flag it rather than block it.
- *Level:* **L2** for the tonic pedal, **L3** for the dominant pedal with slash chords.
- *Frequency:* Commonly heard in Evans's intros and codas (and in the C-pedal feel of "Peace Piece"). This is not quantified, and the claim for "Re: Person I Knew" is **unverified**.

### Gaps
- No source seen for the "Re: Person I Knew" pedal (widely believed to sit over a C pedal; unverified). I found no bar-level transcription of the "Very Early" intro.

---

## Technique 7 (candidate): Altered V7 over a bVI bass, in place of I7(#5) → IV — "My Foolish Heart" bridge alternative

### Takeaway
**Unverified as Evans.** jazzstandards.com gives an alternative to the original changes in "My Foolish Heart": `Cmaj7 – Ab9#5 – F6/9` instead of `Cmaj7 – C7#5 – F6`. The snippet I saw does **not** attribute it to Evans. Include it only if it can be checked against the Waltz for Debby (1961) or 1966 recordings.

### Cited Findings
- "C maj7 – Ab9#5 – F maj(6-9) during the first two measures of 'B' as opposed to the original C maj7 – C7#5 – F6" — [JazzStandards.com: My Foolish Heart](https://www.jazzstandards.com/compositions-1/myfoolishheart.htm)
- Evans's 1961 Village Vanguard "My Foolish Heart" appears on *Waltz for Debby* (4:56) and on *The Complete Village Vanguard Recordings, 1961* — [Wikipedia: Waltz for Debby](https://en.wikipedia.org/wiki/Waltz_for_Debby_(1962_album)); [Wikipedia: Complete Village Vanguard Recordings](https://en.wikipedia.org/wiki/The_Complete_Village_Vanguard_Recordings,_1961)
- Sources disagree on Evans's key for the tune: Piano Groove says Evans played it in A major, while it is often taught in Bb; another analysis gives the original key as C — [Piano Groove workshop](https://www.pianogroove.com/live-seminars/my-foolish-heart-zoom-workshop/); [JazzStandards.com](https://www.jazzstandards.com/compositions-1/myfoolishheart.htm)

### Inferences
- **Rule encoding [inference], relative to the target T (= F, the IV of the key):** `V7(#5)/T → bIII9(#5)/T → T`. In other words, replace `V7` with **`bIII9#5`** of the target. Ab9#5 (Ab C E Gb Bb) is a subset of C7alt, so it amounts to the "altered dominant with the b13 in the bass". Span = the one V7 chord (usually 1 bar). It is distinct from the tritone sub (which would be Gb7).
- *Melody constraints (relative to T; Ab9#5 = Ab C E Gb Bb when T = F):* the following are safe: **5 of T** (C = 3rd of Ab), **7 of T** (E = #5), **4 of T** (Bb = 9th) and **b2/b9 of T** (Gb = b7). The following clash: **1 of T** (F, a semitone above the #5 E/Fb) and **2 of T** (G, a semitone below the root Ab). Block the rule when the melody sits on 1 or 2 of the target during the substituted chord.
- *Level:* **L3**.
- *Frequency:* unknown.

### Gaps
- Attribution to Evans is not established. I did not see a transcription of Evans's B section.

---

## Not adopted / weak leads (for the report writer)

### Takeaway
Several candidates from the brief could not be sourced to Evans in this session and should be marked **unverified** or dropped.

### Cited Findings
- "Blue in Green": scholarly roundtable treats it as a **circular form** with intermingled D minor and A minor centres; an E7→Am move mid-form reads as a weak path toward D minor — [Journal of Jazz Studies roundtable (Colorado)](https://scholar.colorado.edu/downloads/4j03d015b); [UCI copy](https://music.arts.uci.edu/abauer/3.1/notes/circularThinkingARoundtableOnBlueInGreenAndNefertiti.pdf). Its chromatic `ii–V` steps (e.g. Dm – Db7 – Cm7 – F7, from my own knowledge, unverified) overlap the excluded chromatic ii–V rule.
- "Star Eyes" in *The Universal Mind of Bill Evans* (1966): a fan transcription says Evans keeps melody and bass but voices the first chord with Gb and Db, i.e. as an altered dominant resolving to Bb. The demo is "around the 20-minute mark" (the blog's claim) — [Nangoku Piano](https://www.nangokupiano.com/sheetmusic/en/bill-evans-reharmonization-of-people-star-eyes/); [IMDb film entry](https://www.imdb.com/title/tt0190110/). This is a voicing/alteration, likely out of scope.
- "Autumn Leaves": one analysis says Evans uses A Dorian throughout a four-bar progression and sustains a clashing non-chord tone. This is a line/scale choice, not a chord-symbol change — (search summary of Academia.edu Evans research; exact page unclear) [Academia.edu](https://www.academia.edu/Documents/in/Bill_Evans)
- Secondary-dominant chain "Bb7 A7 Dm" and a minor-plagal, backdoor-like substitution in "How About You" were attributed to an Evans analysis blog in one search summary, but a targeted search could not find the source — [jaelliott24 reharmonisation category](https://jaelliott24.wordpress.com/category/reharmonisation/) (unverified). The Bb7 is in any case a tritone sub of E7, which is excluded.
- Academic sources available but not readable here: Richard T. McGill, PhD dissertation, York University (2020), *Original Compositions Inspired by the Genius of Bill Evans' Compositions* (Schenkerian + chord/scale data analysis of Evans originals) — [YorkSpace](https://yorkspace.library.yorku.ca/items/936f66cb-95c8-4a24-82ed-6c6f3f299910); University of Ottawa thesis comparing Evans and Hancock on "Dolphin Dance" (voice leading) — [uO Research](https://ruor.uottawa.ca/bitstreams/9c34c590-ecb9-4642-9fb7-eb95164346dc/download); GVSU honors project (2018) with three Evans transcriptions — [GVSU](https://scholarworks.gvsu.edu/honorsprojects/706); "Bill Evans, 'Oleo': One Pianist's Approach to Rhythm Changes" — [Academia.edu](https://www.academia.edu/43585849/Bill_Evans_Oleo_One_Pianists_Approach_to_Rhythm_Changes)

### Inferences
- iii–VI substitutions, deceptive V→bVI / V→iii resolutions, and iv-minor / bVIImaj7 modal interchange are all plausible in Evans. I found **no checkable Evans-specific source** for any of them, so mark them **unverified**.
- Priority order for the engine, by sourcing strength × novelty: (1) I↔V9sus4 vamp, (2) constant-structure chains, (3) dominant-free maj7/m7 chain, (4) V→V7sus(b9), (5) pedal-bass slash chords, (6) melodic-pedal reharm (L4 generator), (7) bIII9#5→I (unverified attribution).

### Gaps
- Jack Reilly's *The Harmony of Bill Evans*, Pettinger's *How My Heart Sings*, Levine's *The Jazz Piano Book* and the Hal Leonard "Bill Evans Plays" transcriptions could not be accessed, so I have **no page or chapter numbers**.
- *The Universal Mind of Bill Evans*: the only timestamp seen is the fan blog's "~20 min" for "Star Eyes".
- Network restrictions blocked full-page reads of all primary pages. Every finding should be re-verified against the full text before it is shipped as a "sourced" rule.
