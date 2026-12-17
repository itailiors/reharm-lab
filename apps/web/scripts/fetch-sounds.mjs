// Downloads the app's instrument samples into public/audio/, so the app plays them from its own
// site and they load wherever the page does (a page that blocks other sites, like a private
// preview, otherwise falls back to the synth piano and the synth drum kit).
//   - Salamander Grand Piano (CC-BY 3.0, Alexander Holm, via the Tone.js project) → audio/salamander/
//   - Fluid R3 GM upright bass (Frank Wen; MP3 render by gleitz/midi-js-soundfonts) → audio/band/bass/
//   - Fluid R3 GM drum kit (Frank Wen, MIT; WebAudioFont files by Sergey Surikov) → audio/band/drums/
// Run from the repo root: npm run fetch:sounds -w @reharm/web, then commit the files.
// Files already there are skipped, so it is safe to run again. Licences: docs/licences.md.
import { mkdir, writeFile, stat } from "node:fs/promises";

const sets = [
  {
    name: "Salamander piano",
    dir: "salamander/",
    source: "https://tonejs.github.io/audio/salamander/",
    // A0 to C8, one sample every minor third (SALAMANDER_FULL in src/audio/engine.ts)
    files: ["A0", "C1", "D#1", "F#1", "A1", "C2", "D#2", "F#2", "A2", "C3", "D#3", "F#3", "A3", "C4", "D#4", "F#4", "A4", "C5", "D#5", "F#5", "A5", "C6", "D#6", "F#6", "A6", "C7", "D#7", "F#7", "A7", "C8"].map((n) => `${n.replace("#", "s")}.mp3`),
    licence: "Salamander Grand Piano V3 by Alexander Holm, licensed CC-BY 3.0 (https://creativecommons.org/licenses/by/3.0/).\nMP3 conversion from the Tone.js project (https://github.com/Tonejs/audio).\n",
  },
  {
    name: "Upright bass",
    dir: "band/bass/",
    source: "https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/acoustic_bass-mp3/",
    // BASS_NOTES in src/audio/band.ts
    files: ["E1", "G1", "Bb1", "Db2", "E2", "G2", "Bb2", "Db3", "E3", "G3"].map((n) => `${n}.mp3`),
    licence: "Acoustic bass from the Fluid R3 GM soundfont by Frank Wen (MIT; labelled CC BY 3.0 by the renderer).\nMP3 render by Benjamin Gleitzman's midi-js-soundfonts (https://github.com/gleitz/midi-js-soundfonts, MIT).\nSee docs/licences.md.\n",
  },
  {
    name: "Drum kit",
    dir: "band/drums/",
    source: "https://surikov.github.io/webaudiofontdata/sound/",
    // GM and GM_CUE notes in src/audio/band.ts: kick, side stick, snare, closed hat, pedal hat, ride, woodblocks
    files: [36, 37, 38, 42, 44, 51, 76, 77].map((n) => `128${n}_0_FluidR3_GM_sf2_file.js`),
    licence: "Drum kit from the Fluid R3 GM soundfont by Frank Wen (MIT).\nWebAudioFont conversion by Sergey Surikov (https://github.com/surikov/webaudiofontdata, MIT).\nSee docs/licences.md.\n",
  },
];

for (const set of sets) {
  const dir = new URL(`../public/audio/${set.dir}`, import.meta.url);
  await mkdir(dir, { recursive: true });
  let fetched = 0;
  for (const f of set.files) {
    const to = new URL(f, dir);
    if (await stat(to).then((s) => s.size > 0, () => false)) continue;
    const res = await fetch(set.source + f);
    if (!res.ok) throw new Error(`${set.name}, ${f}: HTTP ${res.status}`);
    await writeFile(to, Buffer.from(await res.arrayBuffer()));
    fetched++;
  }
  await writeFile(new URL("LICENSE.txt", dir), set.licence);
  console.log(`${set.name}: ${set.files.length} files in public/audio/${set.dir} (${fetched} downloaded).`);
}
