import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROMPT_VERSION } from "../prompt";
import type { buildFacts } from "../explain";
import { MODEL, type Explanation } from "./client";

// ── cache: memory + a JSON file, keyed by prompt version + model + facts ──
const CACHE_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".cache", "explanations.json");
type CacheEntry = Explanation & { model: string; createdAt: string };

/** Where good answers are kept. The default is memory backed by `apps/api/.cache/explanations.json`; tests pass a map. */
export interface ExplainCache {
  get(key: string): Promise<CacheEntry | undefined>;
  set(key: string, entry: CacheEntry): Promise<void>;
}

let fileStore: Record<string, CacheEntry> | null = null;
export const fileCache: ExplainCache = {
  async get(key) {
    if (!fileStore) {
      try {
        fileStore = JSON.parse(await readFile(CACHE_FILE, "utf8"));
      } catch {
        fileStore = {};
      }
    }
    return fileStore![key];
  },
  async set(key, entry) {
    await this.get(key); // loads the file first, so a write never drops entries
    fileStore![key] = entry;
    await mkdir(path.dirname(CACHE_FILE), { recursive: true });
    await writeFile(CACHE_FILE, JSON.stringify(fileStore, null, 2));
  },
};

/**
 * What a cached answer depends on: the facts minus their reference material (the glossary's
 * glosses, the rule's pedagogy, the prerequisites' names). Rewording a gloss or a cue doesn't
 * make a cached Deep Dive wrong, so it doesn't buy a new call. The move's own words (the draft and
 * the lesson's steps) stay in: the answer must not repeat steps the player now reads differently.
 */
function cacheFacts(facts: ReturnType<typeof buildFacts>) {
  const { glossary: _glossary, pedagogy: _pedagogy, prereqs: _prereqs, ...rest } = facts;
  return rest;
}

export const keyOf = (facts: ReturnType<typeof buildFacts>) =>
  createHash("sha256").update(`${PROMPT_VERSION}|${MODEL}|${JSON.stringify(cacheFacts(facts))}`).digest("hex");
