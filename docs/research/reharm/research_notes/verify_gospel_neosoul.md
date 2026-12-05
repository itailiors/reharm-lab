# Verification pass: gospel (Shaun Martin / church tradition) and neo-soul (Glasper, Collier) reharmonization techniques

Method note (read first). Fetched with curl through the session proxy on 2026-12-01.

**Read in full (primary page text):**
- PianoWithJonny, "How to Play Piano Like Shaun Martin (Snarky Puppy)"
- PianoWithJonny, "Amazing Grace Gospel Style"
- PianoWithJonny, "4 Steps to Play Neo Soul Chords on Piano"
- Rich Pellegrin, ZGMTH 2022 (gmth.de, full HTML text)
- The current Wikipedia "Negative harmony" article (raw wikitext)

**Not readable this pass:**
- Hear and Play (www and bare host) and PianoGroove: curl got a Cloudflare/WP Engine "Sorry, you have been blocked" page.
- core.ac.uk (Clarkson thesis) and thejazzpianosite.com: curl got a Cloudflare "Just a moment… enable JavaScript" challenge.
- mtosmt.org: returned HTTP 429 Too Many Requests twice.
- The WebFetch tool got DNS ENOTFOUND for hearandplay.com, pianogroove.com and core.ac.uk.

One retry with browser-style request headers was refused by the session's permission system, so I did not try to get around these blocks. Everything from those hosts below is still **search-snippet level** and is labelled that way. No videos were watched and no timestamps are given. Chord examples whose notation sits in images (most PianoWithJonny figures) could not be read; only the prose chord symbols are quoted.

Status labels: **CONFIRMED** = exact wording read on the source page. **CORRECTED** = the source says something different from the earlier notes. **STILL UNVERIFIED** = source not readable, or it does not state the detail.

| # | Technique (earlier notes) | Status after this pass |
|---|---|---|
| G-T1 | 1-4 walk-up | CORRECTED via PianoWithJonny (passing chord on scale-degree 3 is I/3 as a dominant 9, F9/A, not iii7). Hear and Play chord qualities STILL UNVERIFIED |
| G-T2 | 4-5-b6-b7-1 ending | STILL UNVERIFIED (no chord qualities found anywhere) |
| G-T3 | IV/V, V9sus4 | CONFIRMED as "V9sus4" (C9sus4, C13sus4) and "Dominant 7sus4 on the 5 chord" (A7sus4). The "IV/V slash" spelling is only in a Pianote snippet |
| G-T4 | 7-3-6 (Shaun Martin) | CONFIRMED chords. CORRECTED placement: it replaces the **V chord (A)**, not a I bar |
| G-T5 | 4-3-2-5-1 | STILL UNVERIFIED for qualities. Snippet adds an "Amen cadence + turnaround" framing |
| G-T6 | Minor plagal / borrowed 4 | STILL UNVERIFIED (Hear and Play blocked; nothing new) |
| G-T7 | #4° → I/5; 3-4-#4-5 | Partially CORRECTED from a snippet: the progression is "3-4-#4-5-5" = I/3 → IV → #4 → I/5 → V |
| G-T8 | Shout changes | STILL UNVERIFIED (PianoGroove blocked) |
| G-new | Shaun Martin "Yellow Jacket" devices: I/3 around IV, II→II7 before V, slip-note add2/m11, Ab7 → Ab9(#11) passing | CONFIRMED (PianoWithJonny) |
| G-new | Add a IV to a prolonged I, then walk down IV→I | CONFIRMED in prose (PianoWithJonny); walk-down chords are in images, unread |
| N-1 | Negative harmony V7 → ivm6 | CORRECTED: the current Wikipedia text has **no G7→Fm6 example**. Axis wording and attribution quoted below. Wikipedia also says Collier does not apply the exact method |
| N-2 | Minor v for V7 | STILL UNVERIFIED |
| N-3 | IV/V in neo-soul | STILL UNVERIFIED for neo-soul; confirmed only for gospel (G-T3) |
| N-4 | Glasper cyclic slides | CONFIRMED and expanded from Pellegrin 2022 ("North Portland", *Canvas*, 2005: S and LP/PL transformations, avoidance of dominants). Baker 2019 still unread; "Rise and Shine" and the ii–IV–vi–I "slides" STILL UNVERIFIED |
| N-5 | Whole-step planing | STILL UNVERIFIED |
| N-6/7 | IVmaj9→ivm9; im9–IV9 vamp | Not re-checked (no allowed source covers them); STILL UNVERIFIED |
| N-new | Glasper Slide (S) transformation as a rule: major triad → minor triad a half step above, sharing the 3rd (E → Fm) | CONFIRMED (Pellegrin 2022) |

---

## Q1. Hear and Play articles (1-4 walk-up, 4-5-b6-b7-1, 7-3-6, 4-3-2-5-1, #4 diminished / 3-4-#4-5, minor plagal): exact chords and qualities

### Takeaway
None of the Hear and Play pages could be read: the site's firewall blocked every request, so no chord quality from Hear and Play is confirmed. New search snippets add some structure:
- The 3-4-#4-5 progression is really "3-4-#4-5-5": I/3 → IV → #4 → I/5 → V.
- The 7-3-6 qualities are given as half-diminished, then E7(b9) or "E altered", then minor 7.
- The 4-3-2-5-1 is framed as an "Amen cadence + turnaround" hybrid.

The walk-up's passing chords are CORRECTED by a PianoWithJonny source instead (see Q2).

### Cited Findings
- **Access result:** every Hear and Play URL returned a Cloudflare page reading "Sorry, you have been blocked / You are unable to access wpenginepowered.com". This covered the walk-up, all-keys walk-up, dozen 1-4, common progressions, essential progressions, turnaround, borrowed-chords, #4-diminished and wp-json post 14510 URLs. The page is site-side bot protection, not the session allowlist. — e.g. [Hear and Play, 1-4 walk-up](https://hearandplay.com/main/classic-1-4-walk-up-chord-progression/)
- **3-4-#4-5 (search snippet only, page not read):**
  - Hear and Play calls it "the 3-4-#4-5-5 chord progression … one of the signature progressions in gospel and jazz music".
  - It "moves from chord 1, played over the 3 in the bass, to chord 4, then to chord #4, then chord 1 over the 5, before ending on chord 5".
  - "seventh chords can also be used in place of the extended chords" in its examples.
  - A second Hear and Play article calls it "a fanciful turnaround progression especially in traditional gospel".
  - [Hear and Play, "Top 4 gospel progressions"](https://hearandplay.com/main/top-4-gospel-progressions/) (also [?p=17497](https://hearandplay.com/main/?p=17497)); [Hear and Play, "The Application Of Common Chord Progressions In Gospel Music"](https://www.hearandplay.com/main/the-application-of-common-chord-progressions-in-gospel-music)
  - CORRECTED versus the earlier T7: the chain ends on **V** (it is a turnaround into 5), and "3" and "5" are bass notes under chord 1. The quality of the #4 chord is not stated in the snippet. A diminished 7th is implied only by the separate article title "The extended resolution of the #4 diminished seventh chord".
- **7-3-6 (search snippet only):**
  - In C: B half-diminished seventh → E as an altered dominant → A minor seventh.
  - One article calls the middle chord "E dominant seventh (flat nine)" and another "E altered".
  - Hear and Play states "all 7-3-6 chord progressions, irrespective of the key they're played in, are minor 2-5-1 chord progressions" (not the reverse).
  - [Hear and Play, "The Minor 2-5-1 Chord Progression vs the 7-3-6 Chord Progression"](https://www.hearandplay.com/main/7-3-6-chord-progression-vs-minor-2-5-1-chord-progression); [Hear and Play, "Here are fanciful variations of the 7-3-6…"](https://hearandplay.com/main/here-are-fanciful-variations-of-the-7-3-6-chord-progression-for-intermediate-players/)
- **4-3-2-5-1 (search snippet only):**
  - Presented as a variant of the classic 6-2-5-1 turnaround that begins on the 4-chord, passing through "the 3-chord, the 2-chord, and the 5-chord" between 4 and 1.
  - Compared to the Amen (4→1) cadence, so it can be seen as a blend of that cadence and the turnaround.
  - Worked example: the gospel song "As The Deer". The snippet says the chord voicings are images.
  - [Hear and Play, "Who Else Wants To Stop Playing Regular Turnaround Progressions?"](https://www.hearandplay.com/main/who-else-wants-to-stop-playing-regular-turnaround-progressions)
- **1-4 walk-up (search snippet only):**
  - "1 – (2 – 3) – 4 … still a 1-4 progression with two passing chords sandwiched in-between".
  - The bass in C is C, D, E, F, arriving at F major. D minor is the 2-chord.
  - The snippet also mentions D major and first-inversion C and D triads, so the passing-chord qualities appear to vary between lessons.
  - A related lesson bridges C major → C7 → F major 7.
  - [Hear and Play, walk-up](https://www.hearandplay.com/main/classic-1-4-walk-up-chord-progression); [Hear and Play, 1-4 using dominant chords](https://www.hearandplay.com/main/how-to-play-the-1-4-chord-progression-using-dominant-chords)
- **4-5-b6-b7-1:** two further searches found no page text giving the chords or qualities. A related title exists: [Hear and Play, "5 Fanciful Chords That Can Replace Chord 1 At The End Of A Song"](https://www.hearandplay.com/main/5-fanciful-chords-that-can-replace-chord-1-at-the-end-of-a-song) (not read).
- **Minor plagal / borrowed 4:** no new text obtained. [Hear and Play, "Top 4 Chords Gospel Musicians Always Borrow From The Parallel Minor Key"](https://www.hearandplay.com/main/top-4-chords-gospel-musicians-always-borrow-from-the-parallel-minor-key) was blocked.

### Inferences
- T7 rule shape (from the snippet): target V, replacing a 2-bar I–(IV)–V lead-in, as `I/3 → IV → #iv°7 → I/5 → V`. The earlier note's "target/5 then 6-2-5-1" extension comes from the separate #4-diminished article and is a different continuation. Encode both as variants, flagged snippet-level.
- 7-3-6 with "E7(b9)/E altered" means the engine's III7 should allow b9 (and altered tensions). A melody on the key's 5 over III7 (the #5) is then idiomatic.
- These are all "gospel players generally" (Hear and Play pedagogy), not Shaun Martin.

### Gaps
- The exact chord qualities (triad vs maj7 vs 9) for 1-4 walk-up, 4-5-b6-b7-1, 4-3-2-5-1, the #4° resolution and the borrowed chords remain unverified. The Hear and Play firewall blocks this session, and the chord examples are images even on the live page, according to the search engine.
- No beat lengths are stated in any snippet.

---

## Q2. PianoWithJonny: "The Yellow Jacket" (Shaun Martin), other Shaun Martin devices, and "Amazing Grace gospel style"

### Takeaway
The PianoWithJonny Shaun Martin lesson was read in full. It confirms the 7-3-6 chords (C♯m7(♭5)–F♯7 → Bm7 in D) but CORRECTS where they go: they **replace the A (V) chord**. The page also documents five other devices on that tune: I/3 (D/F♯) around IV, A → A7sus4, E → E7 before V, add2/m11 slip notes, and an A♭7 passing chord recoloured as A♭9(♯11). The Amazing Grace page (arranger John Proulx, not Shaun Martin) CORRECTS the walk-up passing chords to `I → ii7 → I9/3 → IV` (F → Gm7 → F9/A → B♭). It also confirms "V9sus4", and adds a "prolonged I → add IV → walk-down" device.

### Cited Findings
**Shaun Martin, "The Yellow Jacket" ([PianoWithJonny, "How to Play Piano Like Shaun Martin (Snarky Puppy)"](https://pianowithjonny.com/piano-lessons/how-to-play-piano-like-shaun-martin-snarky-puppy/))**
- Context, CONFIRMED: the lesson examines "'The Yellow Jacket' from Shaun's 2015 solo album, 7Summers". "The song is in the key of D Major." It is "in 3/4 time". The melody "draws heavily from the D Major Pentatonic Scale".
- 7-3-6, CONFIRMED with placement CORRECTED:
  - "Notice that the A major chord has been replaced with the passing chords C♯m7(♭5) and F♯7. In fact, these passing chords are actually borrowed chords from the key of B minor. Moreover, these chords form a minor ii∅7–V7–i7 progression in B minor (C♯∅7–F♯7–Bm7). This harmonic vocabulary is a staple chord progression of contemporary gospel music."
  - This happens in "the second measure" of the example. Beat lengths are in the notation image, not the text.
- A♭7 passing chord, CONFIRMED:
  - "In the second full measure below, the A♭7 is an added passing chord."
  - Later: "the passing chord that was previously an A♭7 in step 2 is now an A♭9(♯11) … the 9th of the chord (B♭) is now added in an inner voice … [the ♯11] is actually the melody note D."
  - The text does not say which chord A♭7 connects to.
- Chord-quality upgrades, CONFIRMED: "it is common to add the 7th to minor triads (Bm ⇒ Bm7)… it is also common to use a Dominant 7sus4 voicing on the 5 chord (A ⇒ A7sus4)… you will commonly see a major 2 chord converted to a dominant 7th chord (E ⇒ E7) when used to approach the 5 chord as in measure 4."
- First-inversion tonic, CONFIRMED:
  - "in contemporary gospel piano music the 1 chord often appears in first inversion (D/F♯). This chord appears in measures 1, 3, 5 and 7… The 1 chord in first inversion most often serves to approach or depart from the 4 chord (G)…"
  - "this inversion creates a lot of parallel 10ths between the bass line and melody."
- Slip notes and extensions, CONFIRMED:
  - "converting a major chord to an 'add2' chord… D(add2)… G(add2)".
  - "You can convert a minor 7th chord to a minor 11th chord to add a slip note" (Bm11: the 11th, E, resolves up to the 5th, F♯).
- Attribution: the page presents all of these as "contemporary gospel piano techniques" that "Shaun Marin [sic] uses on this tune". They are Martin-specific as to this recording, and generic as to the tradition. Snarky Puppy membership and credits with Kirk Franklin, Yolanda Adams and Fred Hammond are stated on the same page.

**"Amazing Grace Gospel Style" (John Proulx's arrangement in F) ([PianoWithJonny](https://pianowithjonny.com/piano-lessons/amazing-grace-gospel-style/))**
- Walk-up, CORRECTED:
  - "This technique can be applied anytime a chord progression has root movement that moves up by a perfect 4th… from a 1-chord (F) to a 4-chord (B♭)."
  - "we can harmonize the 2nd scale tone (G) in the bass line with the 2-chord (Gm7). Similarly, we can harmonize the 3rd scale tone (A) in the bass with the 1-chord in first inversion (F/A). The example below specifically uses an F9/A to harmonize the 3rd scale tone in the bass line with a dominant sound creating additional momentum toward the 4-chord."
  - So the walk-up is `F → Gm7 → F9/A → B♭`, i.e. `I → ii7 → I9/3 (= V9/IV in first inversion) → IV`, **not** `I → ii7 → iii7 → IV` as the earlier notes inferred.
- Walk-down plus added IV, CONFIRMED as prose:
  - "Walk-downs create harmonic movement when a chord progression contains root movement that descends by a perfect 4th."
  - On the final phrase: "this example does not merely connect a 4-chord to a 1-chord with a walk-down. Rather, it takes a prolonged 1-chord and adds a 4-chord! Then, the walk-down can be easily applied."
  - The walk-down chords are in the notation image and were not readable.
- Substitution list, CONFIRMED: "vi often substitutes for I (mm 23) / iii often substitutes for I (mm 30) / IV can be added to delay resolution to I (mm 33) / ii can be added preceding V (mm 31)".
- Sus dominant, CONFIRMED: "We'll include 'sus chords' in this category (ie: C9sus4, C13sus4)… Gospel pianists favor the V9sus4 sound as in measure 25 (C9sus4)."
- Major 7ths, CONFIRMED: "The 1-chord and 4-chord also frequently contain the major 7th in contemporary gospel music… the major 7th sound works great on the 1-chord when the melody note contains the 5th of the chord (see F major 7 in mm 27)."
- Extensions, CONFIRMED: "Extensions beyond the 9th are not characteristic of the traditional gospel piano sound. However, you will find 9th, 11th and 13th extensions in contemporary gospel music."
- Secondary dominants, CONFIRMED: listed as "a major aspect of the gospel piano sound", e.g. "V7 of vi, V7 of ii".

**Pianote "4 over 5" (search snippet only)**
- "play the IV chord (our C chord) over the fifth note of the scale (D) … essentially a slash chord", used after a walk-up as the "4-Over-5 Ending". — [Pianote](https://www.pianote.com/blog/?p=5483) (not read)

### Inferences
- **Rule G-T4 revised (Shaun Martin, L2).**
  - Trigger: V (major triad or V7) in a major key resolving to vi7 (or a V bar in front of vi).
  - Replacement: `viiø7 → III7 → vi7` over the V's span. Relative to the target vi: `iiø7 → V7(b9/alt) → target`.
  - Source example: D major, A → C♯m7(♭5) F♯7 → Bm7, in 3/4.
  - The split of beats is not stated, so encode "split the V span evenly".
- **Rule G-T1 revised (gospel generally, L1).**
  - Trigger: I → IV (root up a 4th) with I sustained.
  - Replacement: `I → ii7 → I9/3 → IV`. Relative to target IV: `5 → 6m7 → 5(9)/7 → target`. Bass is stepwise: target-relative 5, 6, 7, 1.
  - Melody check for I9/3: the key's 4 (the target's 1) over I9 is the dominant's 11, so treat it as a clash unless sus.
- **New rule "I/3 around IV" (Shaun Martin, L1, voicing/bass rule).**
  - Trigger: I → IV or IV → I.
  - Replacement: I → I/3 (first inversion) adjacent to IV, for stepwise bass (3 → 4 or 4 → 3).
  - Needs slash-chord support.
- **New rule "II → II7 before V" (L1).** Trigger: ii → V. Replacement: II7 → V (secondary dominant V/V). This is very likely already in a jazz engine as a secondary dominant, so it is low novelty.
- **G-T3 confirmation (L1).** V → V9sus4 or V13sus4 (gospel generally). The Yellow Jacket also shows V → V7sus4 (Shaun Martin tune).
- **New rule "add IV to a prolonged I" (L1).**
  - Trigger: I sustained for 2 or more bars at a final cadence.
  - Replacement: I → IV → (walk-down) → I.
  - The walk-down chords are unverified.
- The A♭7 → A♭9(♯11) passing chord is bVI7 in D (a tritone-related dominant). Its target is not stated, and it probably falls under the excluded tritone-sub or chromatic-approach categories, so it is not proposed as a rule.

### Gaps
- Beat placements and chords for every measure of "The Yellow Jacket" and the Amazing Grace example are in notation images (behind a membership login for the PDF) and were not readable.
- The earlier notes cited a quick-tip duplicate URL ([pianowithjonny.com/?p=19193](https://pianowithjonny.com/?p=19193)). It was not separately fetched.
- I found no other Shaun Martin page on PianoWithJonny in search results.

---

## Q3. PianoGroove "Holy Shout" / shout changes and gospel reharm lessons

### Takeaway
STILL UNVERIFIED. PianoGroove returned a firewall block page, so nothing beyond the earlier snippet ("War Cry" → "G-6 in the key of Bb" → IV → I) could be confirmed.

### Cited Findings
- [PianoGroove, "Holy Shout Music Tutorial"](https://www.pianogroove.com/blues-piano-lessons/holy-shout-music-tutorial/) returned the Cloudflare page "Sorry, you have been blocked / You are unable to access wpewaf.com". A search also surfaced [PianoGroove, "Gospel Passing Chords & Substitutions"](https://www.pianogroove.com/?p=5339) (not read).

### Inferences
- Keep T8 (shout changes) at snippet level. Do not add bar lengths or chord qualities beyond "vi(6) → IV → I" until the page is read.

### Gaps
- Exact shout changes, bar counts, and the content of the "Gospel Passing Chords & Substitutions" lesson.

---

## Q4. Neo-soul academic sources: Pellegrin (ZGMTH 2022), Clarkson (Bates thesis), Baker (Theory and Practice 44, 2019)

### Takeaway
Pellegrin was read in full. It documents Robert Glasper's "North Portland" (*Canvas*, Blue Note, 2005, 5/4). Its A section is characterised by "lack of a clear tonal center, its avoidance of dominant harmonies, its tertian melodic structures, and its emphasis on S [Slide] and LP/PL transformations", with "Major and minor harmonies … used exclusively". Concrete chord moves named:
- E major → F minor (Slide)
- C minor → C major
- E major → C minor (Hexatonic pole, H)
- E major → G major

Baker 2019 and the Clarkson thesis remain unread.

### Cited Findings
- Citation and abstract, CONFIRMED: Pellegrin, "Harmony versus Voicing: Modeling Local-Level Salience and Stability in Jazz after 1960," *ZGMTH* 19/1 (2022), 67–102, doi 10.31751/1162. "Detailed analysis of an improvisation by jazz/R&B musician Robert Glasper demonstrates how my ideas about voicings are applicable to melodic i[mprovisation]…" — [gmth.de](https://www.gmth.de/zeitschrift/artikel/1162.aspx)
- Track and album, CONFIRMED (CORRECTS the earlier "Double-Booked?" guess for "North Portland"): "Robert Glasper's composition, 'North Portland,' and a passage from one of his improvisations on the piece, that appear on Canvas, his 2005 debut album for Blue Note Records". Audio excerpts cited at 0'00"–0'26" (head) and 1'42"–2'22" (solo), as stated in the article. — [Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)
- Harmonic profile, CONFIRMED: "The A section of 'North Portland' is typical for Glasper in its lack of a clear tonal center, its avoidance of dominant harmonies, its tertian melodic structures, and its emphasis on S and LP/PL transformations… Major and minor harmonies are used exclusively, as is often the case in Glasper's music." — [Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)
- Slide definition, CONFIRMED (fn. 61): "The Slide transformation (S), occurs when the third of a major triad is held constant while the root and fifth 'slide' against it by half step to create a minor triad, or vice versa from minor to major." — [Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)
- Concrete progressions, CONFIRMED:
  - "the third of EM and fm, G♯ [rendered 'G' in the HTML text], … the bass slide from E to F" (mm. 1–2: E major → F minor).
  - "the same harmonies and voicings – BM-GM over Cm-CM" (mm. 3–4: C minor → C major underneath, with B-major and G-major triads superimposed in the melody).
  - "an H relation in the stable layer (E major to C minor)" (mm. 91–93).
  - "the underlying harmonic motion from EM to GM(5)" (mm. 88–90). The extracted HTML text appears to drop accidentals in places, so the exact alteration on the 5th is not confirmed; fn. 66 says only that "the fifth of the chord GM(5) is unstable".
  - Descending-thirds harmonic motion "frequently coupled with the S transformation, creating interlocking 014 trichords and a hexatonic subset".
  - [Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)
- Glasper's improvised lines are "audibly structured around triads, mostly major ones", and he "frequently anticipates the harmony of the following measure by a value of one to four eighth-notes". This is a melodic and voicing observation, not a chord substitution. — [Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)
- Link to Baker, CONFIRMED (fn. 62): "Baker 2019 analyzes the head of 'North Portland' with ic3/4 cyclic slides that are essentially equivalent to Callender's (2007) Slide transformation. Baker considers all the chord tones in Glasper's major and minor harmonies as part of ic3/4 cycles." Bibliography: "Baker, Ben. 2019. 'A Cyclic Approach to Harmony in Robert Glasper's Music.' Theory and Practice 44: 39–82." — [Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx)
- Baker, search snippets only:
  - An earlier Baker paper says "In forthcoming work on harmony in the music of jazz pianist Robert Glasper, I advance such a framework using commutative, m3/M3 cycle-based CURSOR and SLIDE transformations". Source: [MTO 26.3, Baker](https://mtosmt.org/issues/mto.20.26.3/mto.20.26.3.baker.html), which returned HTTP 429, so it was not read.
  - Index keywords: Robert Glasper, harmony, form, tonality, post-bop. — [Carleton jazz theory bibliography](https://jazztheory.ssac.carleton.ca/view.php?id=4693)
  - A Scribd "GlasperHarmony" outline mentions "Cyclic SLIDEs (cSLIDEs)". Its provenance is unverified. — [Scribd](https://www.scribd.com/document/540632532/GlasperHarmony)
- Clarkson thesis: core.ac.uk returned a Cloudflare JavaScript challenge, so it was not read. — [core.ac.uk PDF](https://core.ac.uk/download/230694888.pdf)

### Inferences
- **New rule "Glasper Slide" (N-new, L3).**
  - Trigger: a major (maj7) chord sustained for 2 or more beats, or a major → minor move.
  - Replacement: X major (maj7) → minor (m7) a half step **above**, keeping X's 3rd as the common tone. In C: Cmaj7 → C♯m7 (E common). Pellegrin's example is E → Fm, where the Fm's root is a half step above E and G♯/A♭ is the common tone.
  - The inverse: minor → major a half step below (Fm → E).
  - Melody constraint: the shared 3rd is always safe. A melody on X's root or 5th breaks the minor chord (b9 or #11-type clash with the slid root and fifth).
- **Rule "P toggle" (L2).** Trigger: a minor chord held for 2 bars. Replacement: Cm → C (the minor → major on the same root heard under "BM-GM over Cm-CM"). Melody b3 breaks the major half.
- **Rule "hexatonic pole" (L4).** I → minor chord a major 3rd below (E → Cm). Documented once (m. 91–93, solo section changes). Rare.
- **Dominant avoidance as a global style flag.** For a "Glasper" style level, the engine could prefer major/minor-only replacements for V7. This is supported by Pellegrin's "avoidance of dominant harmonies".
- The earlier N-4 "ascending third-chain ii–IV–vi–I" is **not** what Pellegrin documents. Pellegrin's documented moves are half-step slides and ic4 (major-third) relations. Keep ii–IV–vi–I as unverified (Scribd only).

### Gaps
- The full chord chart of "North Portland" (Figure 14) is an image and was not readable. Only the chords quoted in prose are confirmed.
- Baker 2019 ("Rise and Shine" descending traversal, cSLIDE examples) and the Clarkson thesis remain unread because of site blocks or rate limits.

---

## Q5. Wikipedia "Negative harmony": exact mapping statement and attribution

### Takeaway
CORRECTED. The current Wikipedia article (raw wikitext, cited access dates November 2025, a "Clarify" tag dated March 2026):
- defines the axis as cutting "between the tonic and dominant pitches (i.e. C and G…)", and in the Levy section as "the midpoint… between E♭ and E in the key of C";
- does **not** contain the "G7 becomes Fm6" example the earlier notes attributed to it;
- says Steve Coleman coined the term;
- says Collier "has not explicitly applied the exact methods of negative harmony in his music".

### Cited Findings
- Lead: every interval/chord "has a corresponding 'negative' counterpart produced by reflecting the pitch across a harmonic axis between the tonic root and its dominant." — [Wikipedia, Negative harmony](https://en.wikipedia.org/wiki/Negative_harmony)
- Function: "each pitch can be mapped to its negative counterpart by flipping it across an axis that cuts down the circle of fifths between the tonic and dominant pitches (i.e. C and G, respectively, in the key of C)… major chords become minor chords and vice versa… The negative counterpart preserves the same functional pull toward the tonic as the original material" (the last claim is cited to a 2025 David Bennett video). — [Wikipedia](https://en.wikipedia.org/wiki/Negative_harmony)
- Levy: "rather than placing it at the root of the chord… he attributes it to the midpoint between the root and the fifth (i.e. between E♭ and E in the key of C)… The term 'negative harmony' does not appear in Levy's text." — [Wikipedia](https://en.wikipedia.org/wiki/Negative_harmony)
- Coleman: "In the late 1970s or early 1980s, Steve Coleman coined the term negative harmony… in the 1990s, he linked his idea with Levy's polarity theory. Coleman claims that he shared his concept of negative harmony to music educator Barak Schmool, who taught Jacob Collier." — [Wikipedia](https://en.wikipedia.org/wiki/Negative_harmony)
- Collier: he "helped popularize the concept… through interviews and masterclass videos" (cites June Lee, "Interview: Jacob Collier (Part 2)", 27 June 2017). He "has not explicitly applied the exact methods of negative harmony in his music; rather, he claims to be interested in… [achieving] the same feeling of harmonic resolution and gravity to the tonic through plagal cadences". — [Wikipedia](https://en.wikipedia.org/wiki/Negative_harmony)

### Inferences
- The mapping n → (7 − n) mod 12 (C = 0), which sends G7 (G B D F) to C A♭ F D (= Fm6 / Dø7), is consistent with Wikipedia's axis: the midpoint of C and G is the E♭/E line. It remains **computed, not quoted**.
- Given Wikipedia's statement about Collier, label Rule N-1 ("negative dominant") as **Coleman/Levy-derived, popularised by Collier**, not as a Collier recording practice.
- The plagal emphasis Wikipedia attributes to Collier links N-1 to the gospel minor-plagal (G-T6). Both resolve to I from the subdominant side.

### Gaps
- The June Lee video was not watched (no timestamps). The Electronic Musician (Clews 2021) and Bennett 2025 sources cited by Wikipedia were not read.

---

## Q6. Sources for whole-step planing, minor v (v9 for V7), and IV/V in neo-soul

### Takeaway
No allowed-host source was found for whole-step planing or minor v. IV/V and V9sus4 are confirmed only for **gospel** (PianoWithJonny), not for neo-soul specifically. PianoWithJonny's neo-soul lesson instead documents a different device: borrowed chords voiced with a **common top note**.

### Cited Findings
- PianoWithJonny's neo-soul lesson:
  - "In neo soul music, songwriters frequently draw on borrowed chords which come from 'outside' of the key center. However, songwriters specifically use borrowed chords containing at least one common tone within the primary key. Then, they voice the chords with the common tone on top".
  - "you'll notice that the majority of the chords in the following progression are no more than a minor 3rd apart" (all chords with F on top).
  - Its chord "thickeners" are maj7 + 9 and 13, and m7 + 9 and 11.
  - The actual progression is in an image and was not readable.
  - [PianoWithJonny, "4 Steps to Play Neo Soul Chords on Piano"](https://pianowithjonny.com/piano-lessons/4-steps-to-play-neo-soul-chords-on-piano/)
- Minor v (search snippet only): a blog on "Mercy" says "The simple idea of using a Dminor chord instead really makes the song stand out." — [tonyconniff.com](https://tonyconniff.com/?p=2996) (not an allowed host; not read)
- Gospel sus dominant (CONFIRMED, see Q2): "Gospel pianists favor the V9sus4 sound"; "Dominant 7sus4 voicing on the 5 chord (A ⇒ A7sus4)". — [PianoWithJonny, Amazing Grace](https://pianowithjonny.com/piano-lessons/amazing-grace-gospel-style/); [PianoWithJonny, Shaun Martin](https://pianowithjonny.com/piano-lessons/how-to-play-piano-like-shaun-martin-snarky-puppy/)
- Indirect support for dominant-avoidance in Glasper ("avoidance of dominant harmonies") — [Pellegrin 2022](https://www.gmth.de/zeitschrift/artikel/1162.aspx). This does not specify minor v.

### Inferences
- **Optional rule "common-top-note borrowed chord" (L3, neo-soul generally).**
  - Trigger: any chord whose melody note is held for 2 or more chords.
  - Replacement: substitute maj7 or m7 chords (with 9/13 or 9/11) whose roots are at most a minor 3rd from the original and which contain the held melody note.
  - This is an encoding of PianoWithJonny's prose. The exact progression is unread, so treat it as a generator constraint, not a fixed chain.
- Keep minor v (N-2) and whole-step planing (N-5) at "V-weak/unverified". The sus-dominant rule can be cited to gospel sources only.

### Gaps
- No allowed-host source states whole-step maj7(#11) or m9 planing, or vm9 for V7, in neo-soul.
- No PianoWithJonny or Jazzadvice page on these was located. Jazzadvice was not tried because no search result pointed to a relevant page.
- The IVmaj9 → ivm9 and im9–IV9 vamp items were not re-checked.
