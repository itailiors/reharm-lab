# Verification pass: Barry Harris and Kenny Barron reharmonization techniques

> Method note (read first). This pass downloaded full pages with curl through the session proxy and read their text.
> **Read in full:** barrycompanion.com (Harmony, Family, Six-Chords, Scales of Chords, Diatonic Chords, Chord Context,
> Shell Voicings, Extra Notes, Glossary); pianogroove.com (Barry Harris Voicings seminar page; Kenny Barron Voicing
> tutorial); amhistory.si.edu Kenny Barron transcript PDF (all 76 pages, converted to text; page numbers below come from the
> PDF's printed "Page | N" footers, which match the PDF page index); en.wikipedia.org (Live at Maybeck Recital Hall Vol. 10,
> What If? (Kenny Barron album), Kenny Barron, Barry Harris, Bebop scale).
> **Could NOT be read:**
> - irfu.cea.fr: both the Galliano `barry_harris.html` and `barry_harris.pdf` URLs (and `/Zique/index.html`) now return
>   the IRFU site's own **HTTP 404 "Page non trouvée"**. The host is reachable, but the files are gone or moved.
> - www.jazzworkshops.com: it redirects to the bare `jazzworkshops.com`, which is not on the allowlist, so the connection
>   failed. The Keyboard 1998 "Evolutionary Voicings" text is therefore still unread.
> - www.jazzguitar.be and www.thejazzpianosite.com: both return a Cloudflare 403 "Just a moment..." challenge.
> - core.ac.uk: HTTP 403.
> - jazzadvice.com: reachable, but its search showed no Barry Harris or Kenny Barron reharm article.
>
> Verdict key: **CONFIRMED** = the read source states it (quoted). **CORRECTED** = the source says something different.
> **STILL UNVERIFIED** = no readable source. Timing and melody filters in the earlier notes remain "Derived" (my own
> derivation) and are not re-verified here. Exclusions per brief: tritone sub, backdoor ii–V, chromatic ii–V approach, dim
> passing chords between two distinct chords, Coltrane changes.

## Barry Harris: verification of BH-1..BH-5 (+1 new)

### Takeaway
The Barry Harris Companion (a student-written online primer, so still secondary) and the Pianogroove seminar page confirm
the core of BH-1, BH-2 (m7b5 = m6), BH-3 and BH-4 (unaltered form), with exact chord examples. Two corrections:
(1) In the Companion, the 6th chord's diminished partner is "a half step below" it. That is the same pitch set as the
"whole step above" in the earlier notes, so this changes only the naming.
(2) In the Companion, Harris's label **"brothers and sisters"** means the **four notes of a diminished chord**, not the four
dominants. The dominants are the "family of 4 dominants". The Abm6-for-G7 altered option, "borrowing from the neighbors",
and all Galliano and Keyboard-1998 wording remain unverified because those pages could not be opened.

### Cited Findings
**BH-1. Static-chord 6/dim alternation: CONFIRMED (concept and chord pair); beat pattern still Derived**
- "A scale-of-chords is a pairing of a six-chord and a diminished chord that begins a half step below it. The two blend into an 8-note scale — a distinct feature of the Barry Harris method." — [Barry Harris Companion, "4. Scales of Chords"](https://barrycompanion.com/scales-of-chords/)
- Same page: "The scale-of-chords provides a wealth of improvisation and movement possibilities. It can decorate chords, provide connective tissue, and brief tensions and resolutions." — [Companion, Scales of Chords](https://barrycompanion.com/scales-of-chords/)
- Maj7 → 6: "Major 7th chords we will typically turn into major 6th (M6) chords (or we treat the 7th as a borrowed diminished note from its scale of chords …)" — [Companion, "3. Six-Chords"](https://barrycompanion.com/six-chords/)
- Chord symbols: "Example in C Major: C6 (C-E-G-A) / Diminished (D-F-Ab-B) … Together, these two chords allow smooth harmonization of the C major scale." The page also says "Barry Harris voicings are based on sixth chords and diminished chords, which alternate to create a smooth, flowing harmonic structure", and adds that "This concept is not unique to Barry Harris—similar ideas appear in classical music and bebop piano styles" — [Pianogroove, "Barry Harris Chord Voicings Workshop" (Tuomo Uusitalo)](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)
- Pianogroove's melody-harmonization recipe: "Identify the underlying chord (major or minor 6th) / Alternate with the related diminished chord / Double the melody in the left hand for a 'block chord' effect / Modify notes where necessary". For melodies that don't fit, it says "Replace the highest note with the melody note", "Add notes", "Skip certain notes" — [Pianogroove seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)
- Wikipedia: "Barry Harris called this scale the major sixth diminished scale and said that it is derived from a major sixth chord (1 3 5 6 of the scale), and a fully diminished chord from the second degree (2 4 b6 7 of the scale)." This confirms the melody partition {1,3,5,6} vs {2,4,b6,7} used in BH-1's Derived filter. Wikipedia's own citation for the sentence was not checked — [Wikipedia, "Bebop scale"](https://en.wikipedia.org/wiki/Bebop_scale)
- Still unverified: the Keyboard Magazine 1998 / jazzworkshops wording ("creat[ing] tension and resolution"), since jazzworkshops redirected off the allowlist. No source read gives a beat-by-beat alternation pattern.

**BH-2. Minor-6th/dim for iiø7 and minor tonic: PARTLY CONFIRMED**
- CONFIRMED (iiø7 = ivm6): "A m7♭5 chord is already an inversion of a m6 chord 3 half steps above it (e.g: Dm7♭5 = Fm6)." — [Companion, Six-Chords](https://barrycompanion.com/six-chords/)
- CONFIRMED (minor 6-dim pairing): "Example in C Minor: C-6 (C-Eb-G-A) / Diminished (D-F-Ab-B)" — [Pianogroove seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/). Also: "Barry Harris called this the minor sixth diminished scale … derived from a minor sixth chord (1 b3 5 6 of the scale), and a fully diminished chord from the second degree (2 4 b6 7 of the scale)." — [Wikipedia, Bebop scale](https://en.wikipedia.org/wiki/Bebop_scale). The pitch set has natural 6 and natural 7, so it supports the Derived "block on melody b7" filter.
- Companion: "The Barry Harris 8 note minor scale is like the Barry Harris major scale, but we flatten the 3rd." — [Companion, Scales of Chords](https://barrycompanion.com/scales-of-chords/)
- Nuance: "The minor 6 chord should be seen in the context of the dominant it substitutes (… E.g: the context of a Cm6 chord is on the 5th scale degree of an F dominant scale)." In Harris's framing, then, a m6 is primarily a dominant substitute. The ivm6 used for iiø7 (Fm6 in C minor) is the "important minor" of bVII7 (Bb7) — [Companion, "6. Chord Context"](https://barrycompanion.com/chord-context/)
- Companion diatonic row: "… M6 m6/7 m7 M6 V m7 ♭5 …", glossed as "m 6/7 (m6 or m7, both are diatonic)" and "♭5 (m7♭5 = an inversion of a m6)" — [Companion, "5. Diatonic Chords"](https://barrycompanion.com/diatonic-chords/)
- STILL UNVERIFIED: Galliano's "minor sixth diminished scale to the sixth" for tonic minor (page now 404) and the UVM/Monk attribution (host not in allowlist).

**BH-3. m7 → major 6th a minor third up with its dim partner: CONFIRMED with exact chord symbols**
- "Minor 7th (m7) chords are already inversions of M6 chords (e.g: Dm7 = F6)." — [Companion, Six-Chords](https://barrycompanion.com/six-chords/)
- "When playing a 6th chord, you can use the root of the original chord or the new root (e.g: Dm7 = F6. Play either D or F in the bass)." — [Companion, Six-Chords](https://barrycompanion.com/six-chords/)
- "D-7 as an F6 chord (F-A-C-D) / The related diminished chord (G# diminished: G#-B-D-F)". The summary line reads "D-7 → F6 / Related Diminished". G#° (G#-B-D-F) has the same notes as E°7 = iii°7 in C, which exactly matches the earlier `IV6 – iii°7` spelling — [Pianogroove seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)
- Companion: "Minor 7th chords are on 3 scales: a major scale a whole step below, a major scale 2 whole steps below, and a major scale 3 half steps above. To know which … identify the tonal center" — [Companion, Chord Context](https://barrycompanion.com/chord-context/)

**BH-4. V7 → (5)m6 ("the important minor"): CONFIRMED for the unaltered form; altered (b2)m6 STILL UNVERIFIED**
- "Dominant (Dom / V) chords can be substituted by the minor 6 (m6) chord on their 5th scale degree (not always, it is a matter of style). Barry Harris calls this m6 chord the important minor." — [Companion, Six-Chords](https://barrycompanion.com/six-chords/)
- "The notes of a minor 6 chord are technically on a major scale, but we refrain from relating to this major scale as its context. The minor 6 chord should be seen in the context of the dominant it substitutes" — [Companion, Chord Context](https://barrycompanion.com/chord-context/)
- Dim slot over the V root: "Dominant ♭9 chords should be viewed as an elegant voicing of a dominant chord. Use the root of the dominant chord in the LH and place its origin diminished chord (a half step above it), on top of it (e.g: LH C, RH D♭°)." — [Companion, Six-Chords](https://barrycompanion.com/six-chords/). The family page adds: "The roots of dominant chords can also be played with their diminished chord of origin" — [Companion, "2. Family"](https://barrycompanion.com/family/)
- **Conflict:** Pianogroove's ii–V–I instead gives "For G7, we can use: G6 (G-B-D-E) / The related diminished chord (A# diminished: A#-C#-E-G)", i.e. G7 → G6/dim, not Dm6 — [Pianogroove seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/). Treat (5)m6 as the Harris-labelled option, and the Pianogroove G6 as a voicing variant.
- "Borrowing" CONFIRMED only as a note-level device: Glossary: "Borrowed: notes from a diminished chord to its 6 chord & vice versa (in a scale of chords)." Scales of Chords: "we can borrow notes from the 6-chord to the diminished or from the diminished to the 6-chord, and resolve (… the borrowed notes 'say': move me, resolve the tension)." — [Companion, Glossary](https://barrycompanion.com/glossary/); [Companion, Scales of Chords](https://barrycompanion.com/scales-of-chords/). The phrase "borrowing from the neighbors" and "V7 → vm6 via borrowing" were not found in anything read.
- STILL UNVERIFIED: Abm6 for G7alt (only on jazzguitar.be threads, which are Cloudflare-blocked).

**BH-5. One diminished → four dominants: mechanism CONFIRMED; "brothers and sisters" label CORRECTED**
- CORRECTED label: "Each of the diminished chords has 2 notes from mother, and two from father. Barry Harris calls these 4 notes of a diminished chord brothers and sisters (they are closely related as we will later see)." — [Companion, "1. Harmony"](https://barrycompanion.com/harmony/). So "brothers and sisters" names the four dim-chord tones, not the four dominants. The Keyboard-1998 "Your brothers and sisters" quote cited earlier is still unread.
- CONFIRMED mechanism and name: "The family of 4 dominants: There are 4 dominant chords that come from each of the 3 diminished chords. To find them, move each finger a half-step down from the diminished chord. These 4 chords and their roots are family members (and together, they form another diminished chord)." — [Companion, Family](https://barrycompanion.com/family/). This also undercuts the earlier forum claim that "family of four" is only Sheryl Bailey's term. The Companion is itself a student primer, though, and does not attribute the exact phrase to Harris.
- CONFIRMED substitutability, in the form of a **bass substitution**: "The 4 dominant chords of the family and especially their roots, are interchangeable in various situations. For example, when playing a dominant chord in the RH, you can play a root of another dominant from the same family of 4 dominants in the bass." — [Companion, Family](https://barrycompanion.com/family/). Shell Voicings has the same point: "dominant shell voicing in the bass (root + flat 7th) works with the other 3 dominants of the same family in the RH." — [Companion, Shell Voicings](https://barrycompanion.com/shell-voicings/)
- III7 for V7 explicitly listed: "The G7b9 chord (G-B-D-F-Ab) can also function as: Db7 (Tritone substitution for G7) / E7 (Secondary dominant) / Bb7 (Common substitution in bebop)" and "you can use one voicing across multiple dominant chords" — [Pianogroove seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)
- The Companion also counts 4 m6 chords and 8 M6 chords as generated from each dim by moving one or two fingers ("the extended family") — [Companion, Family](https://barrycompanion.com/family/)
- STILL UNVERIFIED: a descending minor-third chain of dominants as an explicit Harris comping rule.

**NEW BH-6. "Six on the fifth": I6 ↔ V6 over the I bass (2 sources read)**
- "The M6 chords on the I and the V are interchangeable (e.g: C6 and G6). It sounds better to keep the original root in the bass if choosing the major on the 5th." — [Companion, Six-Chords](https://barrycompanion.com/six-chords/)
- "Use C6 / Related Diminished for C major parts of the melody. Switch to G6 / Related Diminished for variety and different color." — [Pianogroove seminar](https://www.pianogroove.com/live-seminars/barry-harris-voicings/)
- Family-page tip on movement "around" the diminished: "For example: from the major VI chord on the 5th to the major VI chord on the I." — [Companion, Family](https://barrycompanion.com/family/)

### Inferences
- BH-1 and BH-3 can be upgraded from "secondary forum/snippet" to "confirmed in two independently readable teaching sources" (Companion and Pianogroove), with matching pitch sets: C6 + B°7 (D-F-Ab-B) and F6 + E°7 (G#-B-D-F).
- Engine naming for the dim partner: use "dim a half step below the 6th-chord root" (vii°7 of the 6th chord). It has the same pitches as ii°7, so earlier spellings still hold.
- BH-5 should be re-labelled "family of 4 dominants". The Companion's most concrete version is a **bass swap**: keep the V7 (or V7b9) upper structure and put another family root (III, bII, bVII) in the bass. With the bII and bVII roots excluded per the brief, the usable output is `V7 → V7/III-root` (G7 over E, which sounds as E7b9) or a plain `V7 → III7`. Derived.
- BH-6 (Derived rule): trigger I6 or Imaj7 for ≥ 2 beats → `I6 (2) – V6/1 (2)` (C6 – G6/C), optionally with each 6th chord's dim partner. Melody filter (Derived): G6 = G B D E, i.e. key degrees 5, 7, 2, 3. A melody 1 or 6 held over G6/C conflicts with B and E only mildly, but melody 4 is fine only on G6's dim partner (F#°7 = F# A C Eb), which itself adds #4, 6 and b3. Fire only when the melody on the G6 slot is in {2, 3, 5, 7}. This is a voicing-level device: it arguably changes the chord symbol only as an upper-structure slash chord.
- A m6 is treated in Harris's teaching as a dominant substitute, not a tonic-minor colour. A rule engine could therefore map every ivm6 / (5)m6 occurrence back to its implied dominant for compatibility checks.

### Gaps
- Galliano notes: the URLs return a real 404 from irfu.cea.fr now. No current location was found, and no Galliano wording could be confirmed or quoted.
- Keyboard Magazine Oct 1998 / "Evolutionary Voicings" text: www.jazzworkshops.com redirects to `jazzworkshops.com` (not allowlisted). The "brothers and sisters" quote in its dominant-substitution sense and the "tension and resolution" quote are unread.
- jazzguitar.be (Abm6 for G7, Kingstone references, "borrowing from the neighbors") and thejazzpianosite.com are both behind Cloudflare challenges and were unreadable.
- No primary Harris source (his own book, video or dated workshop) was read. The Companion is a student primer and Pianogroove a third-party seminar summary.

## Kenny Barron: verification of KB-1..KB-5

### Takeaway
The Smithsonian/NEA oral-history transcript (read in full, 76 pp.) contains **no** discussion of reharmonization,
substitutions, pedal points or specific harmonic devices. Barron's relevant statements are about pedagogy ("the
possibilities" on a dominant seventh), rootless voicings, influences (Flanagan, Hank Jones, Monk) and the unrehearsed
*People Time* sessions. Of KB-1..KB-5, only KB-5 (the "Kenny Barron voicing") is confirmed from a readable source. Wikipedia
confirms the recordings that KB-1 and KB-3 depend on, but not their chord content.

### Cited Findings
**Smithsonian Jazz Oral History, Kenny Barron (interviewer Anthony Brown, engineer Ken Kimery, "January 15-16, 2011", "Transcript, 76 pp.")** — [Barron_Kenny_Transcript.pdf](https://amhistory.si.edu/jazz/Barron-Kenny/Barron_Kenny_Transcript.pdf). The dates and page count come from the cover; the earlier notes gave only Jan 15. Harmony-relevant passages:
- p. 22: "I've never thought that giving a student 100 voicings for C7 really does anything. So I would encourage – I would give students the possibilities. These are the things that can happen on a dominant-seventh chord. You go figure it out. … These are the possibilities, and then, this is how you can move from one chord to the next chord."
- p. 22: "Then another thing we may do is look at the styles of various pianists, like Monk. What made his playing so unique? Or what about Tommy? … I'm not a believer in transcribing, but I do believe in learning solos."
- p. 21: on teaching at Rutgers/Livingston: "Basically then I was just teaching harmony … Also, it was more European harmony. I was teaching figured bass and things like that."
- p. 10: "At that time, I think I would have to say Tommy Flanagan. Tommy Flanagan and Hank Jones." He praises Flanagan's "touch … and the ideas" on "In Your Own Sweet Way".
- p. 13: on Dizzy Gillespie: "If he had a particular voicing in mind, he could go to the piano and show me."
- p. 64: on bassists: "if you're in the upper register too much … it makes what I'm doing, especially if I'm using rootless voicings, it makes it sound very thin."
- p. 44: on *People Time*: "We didn't rehearse with this. … We didn't really rehearse. We just played. You know this song? You know that one? That was it."
- p. 45: on Getz: "he was such a beautiful, lyrical player. … He could really play ballads well."
- p. 32: Sphere "decided since we got two people in the band who had played with Monk, let's do an album of Monk compositions." Monk's death was heard on the radio the day of recording.
- p. 43: Maybeck is discussed only as a venue ("That was a hell of a performance space").
- p. 70: on horn players' piano: "Eddie Harris, those 4ths and things."
- Searched and **absent** from the transcript text: reharm/reharmonization, substitution, tritone, pedal (the only hit is a sustain-pedal anecdote, p. 17), "Spring Is Here", "Voyage", whole-tone.

**KB-1. Pedal-point reharm ("Spring Is Here"): recording CONFIRMED; pedal content STILL UNVERIFIED**
- Wikipedia lists "Spring Is Here" (Rodgers, Hart), 10:48, on *Live at Maybeck Recital Hall, Volume Ten*: "Recorded December 3, 1990", "Released 1991", Concord CCD-4466, solo piano — [Wikipedia](https://en.wikipedia.org/wiki/Live_at_Maybeck_Recital_Hall,_Volume_Ten). The same page lists "Sunshower" (10:04), "Well, You Needn't" and "Bud-Like".
- The G-pedal claim rests only on the Scribd textbook (not allowlisted, unread).

**KB-2. Harmonic anticipation: STILL UNVERIFIED** (bijantaghavi.com not allowlisted; nothing in the transcript).

**KB-3. "Voyage" chromatic minor neighbour: recording CONFIRMED; chords STILL UNVERIFIED**
- "Voyage" – 5:03 on *What If?*, "Recorded February 17, 1986", Van Gelder Studio, Enja; "All compositions by Kenny Barron except where noted" — [Wikipedia, What If? (Kenny Barron album)](https://en.wikipedia.org/wiki/What_If%3F_(Kenny_Barron_album)). Barron also recorded *Voyage* (1986) with Stan Getz — [Wikipedia, Kenny Barron](https://en.wikipedia.org/wiki/Kenny_Barron)
- The Fm7 → F#m7 → F7alt chord order rests on the Utah audition PDF (music.utah.edu, not allowlisted, unread).

**KB-4. Minor-iv pentatonic over I: STILL UNVERIFIED** (academia.edu not allowlisted).

**KB-5. Kenny Barron voicing (m11 / maj7#11): CONFIRMED**
- "The Kenny Barron Voicing is an open-sounding minor 11th voicing." "From bottom to top … Left Hand: Root (1) — 5 — 9 / Right Hand: b3 — b7 — 11". "The voicing is made up of two perfect 5th intervals in each hand, separated by a minor 2nd interval in between." "look out for minor chords with the 11th in the melody." — [Pianogroove, "Kenny Barron Voicing Tutorial"](https://www.pianogroove.com/jazz-piano-lessons/kenny-barron-voicing/)
- Major variant: "making the minor 2nd interval that separates the two hands into a major 2nd interval … playing the major 3rd, major 7th and sharp 11th … Look out for major chords with the sharp 11th in the melody" — same page. The earlier melody filter (block maj7#11 on melody natural 4) agrees with its note that "the natural 11th is an 'avoid note'".

**Context (Wikipedia):** Barron "cites Hank Jones and Tommy Flanagan as his principal influences … 'It was like a rubber band, their phrasing'". He co-led Sphere, "dedicated to performing the music of Thelonious Monk", 1977–1988. He taught "piano and keyboard harmony at Rutgers" for 25+ years. *People Time: The Complete Recordings* (1991) is "a 7-CD set" — [Wikipedia, Kenny Barron](https://en.wikipedia.org/wiki/Kenny_Barron)

### Inferences
- The oral history gives no support for any specific reharm rule. Its only harmonic content is the "possibilities on a dominant seventh / how you move from one chord to the next" teaching philosophy and his use of rootless voicings. It should not be cited as evidence for KB-1..KB-4.
- KB-5 remains the only Barron item with a readable, specific, chord-level source. It is a voicing rule (m7 → m11, maj7 → maj7#11 when the melody is 11 or #11) rather than a reharm.
- KB-1 and KB-3 should stay "candidate, secondary-sourced": the recordings exist as described, but the chord-level claims were not seen.

### Gaps
- No readable Barron analysis giving chord-level reharm evidence was found on any allowlisted host. Scribd, bijantaghavi.com, music.utah.edu, academia.edu and blog.uvm.edu are not on the allowlist. core.ac.uk returned 403.
- The Reynaud & Brun *Kenny Barron: The Book* was not accessible.
- No new well-sourced Barron technique could be added.
