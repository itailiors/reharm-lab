# Upload-first plan (proposal, 2026-12-14, not yet approved)

Goal: the headline is "bring your lead sheet, get it reharmonized, learn the moves". Right now: users and feedback, not revenue.

## Where we are
- Reharm runs in the browser on any loaded chart, demo included, with non-LLM explanations per move.
- Charts get in only by pasting an iReal link. MusicXML import ignores chord symbols.
- "Read the notes" reads melody only. Nothing reads chord symbols off a page. That is the gap.
- Music Block Studio already advertises photo/PDF reharm (printed scores). No tool found that writes explained moves onto your own page.

## Build order
1. Spike: 5 real lead sheets (digital PDF, scan, phone photo) through pdf.js text and Tesseract. Measure chords read correctly.
2. Upload a page, show it beside a bar grid you type or correct, then reharm (about 300 lines, no OCR).
3. Pre-fill the grid from the spike's winner (about 600 to 750 lines including step 2). The correction step stays.
4. Teacher's pencil on your own page, as a toggle beside the clean chart (about 400 to 550 lines more). Risk: a missed barline shifts every note after it.

## Chord-reading test (2026-12-14)
Exact chords read, reading order. Answer key transcribed by Claude, not yet spot-checked by Itai.

| Reader | 5 small web images (325 to 469 px wide) | 4 phone photos (2 printed charts, with and without flash) |
|---|---|---|
| Tesseract, whole page | 5 / 153 | 29 / 88 |
| Tesseract, cropped above each staff | 7 / 153 | 45 / 88 |
| Claude Haiku 5.5, blind | 67 / 153 | 88 / 88 |
| Claude Sonnet 5.5, blind | 152 / 153 | 88 / 88 |

- On-device OCR is not enough, even with clean-up and hand-cropping to the paper.
- A vision model is. At list price a page on Haiku is well under a tenth of a cent (estimate: a few thousand input tokens at $0.10/MTok, a few hundred output at $0.50/MTok).
- Small sample of well-known tunes. Titles were cropped off, but a model may still recognise a progression. Not tested: messy handwriting at high resolution, curved book pages, digital PDFs.
- **Decided by Itai (2026-12-14): use the vision model.** This replaces build steps 1 and 3 (no Tesseract). It needs a small hosted server with a spending cap, sends the page off the device, and is the one exception to "demo spends nothing". The user still checks the chords before reharm.
- Proposed, not yet approved: free at launch with a per-visitor daily limit and a hard monthly cap, no paid tier until people ask for more. The site must say the photo is sent to an AI service.

Mockup of the two looks: `upload-first-mockup.html`.

Built (not yet merged), 2026-12-17: steps 2 and 3, folded into Type the changes (#88) on the start card. "📷 Read them off a photo or PDF" opens the page beside the box, `POST /api/read-chart` fills it (four bars a line), and the bars the reader wasn't sure of are named by line. Without a reader (static demo) the button only opens the page to copy from. Scores on the 9 test pages: phone photos 88/88 chords and 150 to 153 of 158 bars in place. Next: hosting and the API key (Itai sets those up), then step 4.

## Launch and feedback
- Don't wait for upload: invite 5 to 10 pianists now with "paste your iReal chart".
- Then iReal Pro forums, r/JazzPiano (modmail first, rules unverified), Show HN, Shorts/Reels/TikTok.
- Video: before/after or "A or B?" on Co-op Blues or a public-domain tune. Never show an unbuilt feature as working.
- Say "Bill Evans-style moves", not "sound like Bill Evans" in headlines or ads.
- Add: import-failed and play events, `?ref=` per channel, a "this move sounds wrong" link per card.

## Domain
- Don't move the app. A move loses users' saved data and breaks the Daily pill.
- Optional: reharmlab.com (about $11/yr) forwarding to the github.io URL. No registration found on 2026-12-14; trademark not checked.
- Nearby names: reharm.com (jazz/gospel lessons), reharmonize.app (jazz practice site).
