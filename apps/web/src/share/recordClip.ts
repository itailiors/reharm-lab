import { player } from "../audio/player";
import type { ClipScore } from "./clipScore";

/** A recorded clip, ready to play back, download or hand to the phone's share sheet. */
export interface RecordedClip {
  blob: Blob;
  url: string;
  /** File extension that matches the recorder's format ("webm", "m4a", "ogg"). */
  ext: string;
}

/** The first audio format this browser can record (Safari: mp4; Chrome and Firefox: webm or ogg). */
function pickFormat(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === "undefined") return null;
  for (const [mime, ext] of [
    ["audio/webm;codecs=opus", "webm"],
    ["audio/mp4", "m4a"],
    ["audio/ogg;codecs=opus", "ogg"],
    ["audio/webm", "webm"],
  ] as const)
    if (MediaRecorder.isTypeSupported(mime)) return { mime, ext };
  return null;
}

export const canRecordClip = () => pickFormat() !== null;

/**
 * Play the clip through the app's own piano and record what comes out of the speakers' feed (the
 * mix the player hears, not the microphone). `onStep(0)` fires as "Before" starts, `onStep(1)` as
 * "After" starts. Resolves with the recording, or null if the browser can't record or it was cut off.
 */
export async function recordClip(score: ClipScore, onStep: (i: 0 | 1 | null) => void): Promise<RecordedClip | null> {
  const format = pickFormat();
  if (!format) return null;
  const tap = await player.tapOutput();
  if (!tap) return null;
  const rec = new MediaRecorder(tap.stream, { mimeType: format.mime });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size > 0 && parts.push(e.data);
  const stopped = new Promise<void>((resolve) => (rec.onstop = () => resolve()));
  rec.start();
  try {
    const token = await player.playScore(score.events, score.steps, (i) => onStep(i === null ? null : (i as 0 | 1)));
    if (token === null) return null;
    await new Promise((r) => setTimeout(r, (score.seconds + 0.3) * 1000));
    if (player.currentAudition() !== token) return null; // another sound took over: the clip is cut
  } finally {
    if (rec.state !== "inactive") rec.stop();
    await stopped;
    tap.stop();
  }
  const blob = new Blob(parts, { type: format.mime.split(";")[0] });
  return { blob, url: URL.createObjectURL(blob), ext: format.ext };
}
