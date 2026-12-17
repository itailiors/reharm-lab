---
updated: 2026-12-15
project: TheWoodshed
waiting_on_me:
  - Review the lead-sheet branch; try "Read the chords for me" on your own pages and a PDF
  - Pick a host for the chord reader and set a Console spending limit on its key's workspace
  - Record the share clip with sound (HEADED=1 + OBS) and post to r/jazzpiano and Shorts
  - Hardware checks (P0 8) - Catcher with a real keyboard, real iReal imports, Firefox fallback
  - Try melody import and "Read the notes" with a Real Book PDF and a photo on an iPad
  - Check the ⚙ counters and GoatCounter
  - Decide the Hidden Line's future
urgent: []
autonomous:
  - After a host is picked - deploy the reader and build the demo with VITE_READER_URL
  - Scheduled task reharm-public-domain-new-year runs on 2027-01-01 (lists newly public-domain tunes)
missing:
  - Lead-sheet grid is 4/4 only; D.S. and coda jumps are noted, not written out
  - iPad Safari check of the in-browser music reader (memory, speed, the 13 MB wasm)
  - Mirror the reader's model files (16 MB on Hugging Face) to a repo you control
  - Heavy property tests and e2e specs time out under the full suite when the PC is low on RAM
assets_pending: []
analytics: ""
next_optimize: ""
links:
  - https://itailiors.github.io/reharm-lab/
---
Chord reader built, limited and tested on 9 pages (d9c02d5); hosting next. See docs/HANDOFF.md.
