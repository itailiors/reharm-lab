// Downloads the Salamander Grand Piano samples (CC-BY 3.0, Alexander Holm, via the Tone.js
// project) into public/audio/salamander/, so the app plays a real piano from its own site.
// Run once from the repo root: npm run fetch:piano -w @reharm/web, then commit the files.
import { mkdir, writeFile, stat } from "node:fs/promises";

const SOURCE = "https://tonejs.github.io/audio/salamander/";
// A0 to C8, one sample every minor third (the same list as SALAMANDER_FULL in src/audio/engine.ts)
const NOTES = ["A0", "C1", "D#1", "F#1", "A1", "C2", "D#2", "F#2", "A2", "C3", "D#3", "F#3", "A3", "C4", "D#4", "F#4", "A4", "C5", "D#5", "F#5", "A5", "C6", "D#6", "F#6", "A6", "C7", "D#7", "F#7", "A7", "C8"];
const files = NOTES.map((n) => `${n.replace("#", "s")}.mp3`);

const dir = new URL("../public/audio/salamander/", import.meta.url);
await mkdir(dir, { recursive: true });
let fetched = 0;
for (const f of files) {
  const to = new URL(f, dir);
  if (await stat(to).then((s) => s.size > 0, () => false)) continue;
  const res = await fetch(SOURCE + f);
  if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
  await writeFile(to, Buffer.from(await res.arrayBuffer()));
  fetched++;
}
await writeFile(
  new URL("LICENSE.txt", dir),
  "Salamander Grand Piano V3 by Alexander Holm, licensed CC-BY 3.0 (https://creativecommons.org/licenses/by/3.0/).\nMP3 conversion from the Tone.js project (https://github.com/Tonejs/audio).\n",
);
console.log(`Salamander piano: ${files.length} samples in public/audio/salamander (${fetched} downloaded).`);
