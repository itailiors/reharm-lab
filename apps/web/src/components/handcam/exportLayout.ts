import { noteToPoint, type Calibration } from "./keyMap";
import type { FrameRect } from "./draw";

/** The phone frame: 1080×1920. */
export const EXPORT_W = 1080;
export const EXPORT_H = 1920;
/** The chord HUD band (13–28% of the height) and the camera band; the bottom 20% stays clear for platform UI. */
export const EXPORT_HUD: FrameRect = { x: 60, y: EXPORT_H * 0.13, w: EXPORT_W - 120, h: EXPORT_H * 0.15 };
export const EXPORT_CAMERA_BAND = { top: EXPORT_H * 0.28, bottom: EXPORT_H * 0.8 };

/** The keys the 9:16 clip zooms onto (MIDI, inclusive). */
export interface Focus {
  low: number;
  high: number;
}
/** The zoom never shows fewer keys than this (two octaves and a bit), so one chord isn't blown up to fill the frame. */
const MIN_FOCUS = 26;
/** Nor more than four octaves: past that, the keys get too small to read on a phone. */
const MAX_FOCUS = 48;

/**
 * Where the 9:16 clip looks: the keys being played. It moves only when a strike lands outside it
 * (motion only on musical events), widening to take the strike in, or jumping to it when that would
 * pass four octaves.
 */
export function nextFocus(focus: Focus | null, notes: readonly number[], cal: Calibration): Focus {
  const lo = Math.min(...notes);
  const hi = Math.max(...notes);
  if (focus && lo >= focus.low && hi <= focus.high) return focus;
  let low = focus ? Math.min(focus.low, lo) : lo;
  let high = focus ? Math.max(focus.high, hi) : hi;
  if (high - low > MAX_FOCUS) (low = lo), (high = hi);
  const pad = Math.max(2, Math.ceil((MIN_FOCUS - (high - low)) / 2));
  low = Math.max(cal.lowNote, low - pad);
  high = Math.min(cal.highNote, high + pad);
  return { low, high };
}

/**
 * Where the camera frame goes in the 9:16 export: zoomed so the focus keys (else every calibrated
 * key) span the width, never narrower than the phone, centred on them and slid so no empty side
 * shows; the keyboard line sits two thirds down the camera band. The band clips it.
 */
export function exportFrame(cal: Calibration, srcW: number, srcH: number, focus: Focus | null = null): FrameRect {
  const a = (focus && noteToPoint(cal, focus.low)) || cal.low;
  const b = (focus && noteToPoint(cal, focus.high)) || cal.high;
  const keysW = Math.abs(b.x - a.x) * srcW;
  // 1.15: half a key of margin each side plus room for the labels at the ends
  const scale = Math.max(EXPORT_W / (keysW * 1.15 || srcW), EXPORT_W / srcW);
  const w = srcW * scale;
  const h = srcH * scale;
  const midX = ((a.x + b.x) / 2) * w;
  const x = Math.min(0, Math.max(EXPORT_W - w, EXPORT_W / 2 - midX));
  const { top, bottom } = EXPORT_CAMERA_BAND;
  const lineY = ((cal.low.y + cal.high.y) / 2) * h;
  const y = h <= bottom - top ? top + (bottom - top - h) / 2 : Math.min(top, Math.max(bottom - h, top + (bottom - top) * (2 / 3) - lineY));
  return { x, y, w, h };
}

/** The best format this browser records: MP4 where it can (Safari, recent Chrome), else WebM. */
export function pickMime(isSupported: (t: string) => boolean): { mime: string; ext: "mp4" | "webm" } | null {
  for (const mime of ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]) {
    if (isSupported(mime)) return { mime, ext: mime.startsWith("video/mp4") ? "mp4" : "webm" };
  }
  return null;
}
