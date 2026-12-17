import { isMoodId, type MoodId, type PathwayEditor } from "@reharm/theory-core";
import { readJson, writeJson } from "../storage";

/*
 * My version: the reharm you settled on for a tune, kept in this browser. It is the pathway
 * editor's state (the dial, your picks and the chords you kept as written), so the engine rebuilds
 * the same pathway from it: nothing here picks a note. Move ids are positional, so a version
 * carries across keys. One version per tune; keeping again replaces it.
 *
 * Local only (no server write), so it works the same in the demo build.
 */

export interface MyVersion {
  tuneId: string;
  /** The title when it was kept, to list it without loading the chart. */
  title: string;
  level: number;
  picks: string[];
  kept: string[];
  /** How many moves the pathway had when it was kept (shown in the list). */
  moves: number;
  /** ms since the epoch. */
  savedAt: number;
  /** The mood it was in, for a Same Tune, New Mood tune ("Make it mine" on a mood). */
  mood?: MoodId;
}

const KEY = "reharm.versions";
/** Enough for a working repertoire; the oldest go first. */
export const MAX_VERSIONS = 60;

const strings = (v: unknown): string[] | null => (Array.isArray(v) && v.every((s) => typeof s === "string") ? (v as string[]) : null);

function parse(v: unknown): MyVersion | null {
  if (v === null || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const picks = strings(o.picks);
  const kept = strings(o.kept);
  if (typeof o.tuneId !== "string" || !o.tuneId || typeof o.title !== "string") return null;
  if (typeof o.level !== "number" || !Number.isInteger(o.level) || o.level < 0 || o.level > 4) return null;
  if (!picks || !kept) return null;
  const moves = typeof o.moves === "number" && Number.isFinite(o.moves) ? o.moves : 0;
  const savedAt = typeof o.savedAt === "number" && Number.isFinite(o.savedAt) ? o.savedAt : 0;
  return { tuneId: o.tuneId, title: o.title, level: o.level, picks, kept, moves, savedAt, ...(isMoodId(o.mood as string) ? { mood: o.mood as MoodId } : {}) };
}

/** Every kept version, newest first. Anything unreadable is skipped. */
export function readVersions(): MyVersion[] {
  const raw = readJson(KEY);
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: MyVersion[] = [];
  for (const item of raw) {
    const v = parse(item);
    if (!v || seen.has(v.tuneId)) continue;
    seen.add(v.tuneId);
    out.push(v);
  }
  return out.sort((a, b) => b.savedAt - a.savedAt);
}

export const versionFor = (tuneId: string): MyVersion | null => readVersions().find((v) => v.tuneId === tuneId) ?? null;

/** Keep (or replace) this tune's version. Returns the list as saved. */
export function keepVersion(v: MyVersion): MyVersion[] {
  const next = [v, ...readVersions().filter((o) => o.tuneId !== v.tuneId)].slice(0, MAX_VERSIONS);
  writeJson(KEY, next);
  return next;
}

/** Forget a tune's version (you asked, or the tune was deleted). */
export function forgetVersion(tuneId: string): MyVersion[] {
  const next = readVersions().filter((o) => o.tuneId !== tuneId);
  writeJson(KEY, next);
  return next;
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Is the reharm on the stand the kept version? (Pick order only matters for collisions, which a kept version has already resolved.) */
export const matchesVersion = (v: MyVersion, s: Pick<PathwayEditor, "level" | "picks" | "kept"> & { mood?: MoodId | null }) =>
  v.level === s.level && sameSet(v.picks, s.picks) && sameSet(v.kept, s.kept) && (v.mood ?? null) === (s.mood ?? null);

/** The edit that puts a kept version back on the stand. */
export const versionEdit = (v: MyVersion) => ({ type: "link" as const, level: v.level, picks: v.picks, keep: v.kept });

const WEEK = 7 * 24 * 60 * 60 * 1000;
/** Week number in local time, weeks starting Monday (5 Jan 1970 was a Monday). */
function weekOf(t: number): number {
  const d = new Date(t);
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.floor((day - new Date(1970, 0, 5).getTime() + 12 * 60 * 60 * 1000) / WEEK);
}

/**
 * The quiet streak: weeks in a row in which you kept (or updated) a version. It counts back from
 * this week, or from last week while this one is still open, so a week in progress never reads as
 * broken. Only the latest keep per tune is stored, so this is a gentle count, never a score.
 */
export function weekStreak(versions: readonly MyVersion[], now: number): number {
  const weeks = new Set(versions.map((v) => weekOf(v.savedAt)));
  let w = weekOf(now);
  if (!weeks.has(w)) w -= 1;
  let n = 0;
  while (weeks.has(w)) {
    n++;
    w--;
  }
  return n;
}
