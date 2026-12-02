/*
 * localStorage that never throws. Private mode, blocked site data or a full quota make the real
 * calls throw; here a read gives null and a write is dropped, so a setting is simply not
 * remembered. Each caller validates what it reads. The keys in use are pinned by storageKeys.test.ts.
 */

/** The stored string, or null when it's missing or storage is unavailable. */
export function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Remember a string; `null` forgets the key. A failure is ignored. */
export function writeItem(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* not remembered */
  }
}

/** The stored JSON, parsed: unknown, so the caller validates it. null when missing, unreadable or not JSON. */
export function readJson(key: string): unknown {
  const raw = readItem(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/** Remember a value as JSON. A failure is ignored. */
export function writeJson(key: string, value: unknown): void {
  writeItem(key, JSON.stringify(value));
}

/** `v` if it's one of `allowed`, else `fallback`: validating one stored field. */
export const oneOf = <T,>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);

/** A stored JSON object's fields (anything else reads as an empty object), for field-by-field validation. */
export function readObject(key: string): Record<string, unknown> {
  const v = readJson(key);
  return v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}
