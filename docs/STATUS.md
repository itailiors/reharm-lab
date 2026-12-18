---
updated: 2026-12-18
project: TheWoodshed
waiting_on_me:
  - Pick a host for the chord reader and set a Console spending limit on its key's workspace
  - Try "Chords from a photo or PDF" (start card / Setlist) on your pages, phone and PC (npm run dev)
  - Print a reharm (More tools > Print or save as PDF) on your printer, iPad Safari and Letter paper
  - Try the new More tools drawer on your phone; rename the X-ray pair and Today's reharm vs Daily?
  - Try the phone pass on the live demo: scrolling keys, folded sheet following Play, chord taps in moves
  - Check the 12 mood-tune melodies against a printed source
  - Try Harmonic X-Ray with a real camera and MIDI keyboard
  - Record the share clip with sound (HEADED=1 + OBS) and post to r/jazzpiano and Shorts
  - Hardware checks (P0 8) - Catcher with a real keyboard, real iReal imports, Firefox fallback
  - Try melody import and "Read the notes" with a Real Book PDF and a photo on an iPad
  - Check the ⚙ counters and GoatCounter
  - Decide the Hidden Line's future
urgent: []
autonomous:
  - Scheduled task reharm-public-domain-new-year runs on 2027-01-01 (lists newly public-domain tunes)
missing:
  - iPad Safari check of the in-browser music reader (memory, speed, the 13 MB wasm)
  - Mirror the reader's model files (16 MB on Hugging Face) to a repo you control
  - Heavy property tests and e2e specs time out under the full suite when the PC is low on RAM
  - Duet backlog open: Ask line, path ribbon, sound pass; MusicXML/MIDI export
  - Demo Progress page that loaded forever: not yet reproduced
assets_pending: []
analytics: ""
next_optimize: ""
links:
  - https://itailiors.github.io/reharm-lab/
---
v1 plan items 1-9 done. MVP P0 items 1-7 done. Duet backlog items 1-6, 8, 9, 11 and 13 done, plus imports in one place (Bring a tune), Print/PDF export and the More tools drawer; next: reader hosting, demo Progress page.
PDF/photo crop and in-browser OMR (copista-2m) shipped in #60; status-app task a71a8d917700 stays open until the iPad test. See docs/HANDOFF.md.
