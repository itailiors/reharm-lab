/**
 * The Hidden Line's feature flag (docs/DESIGN.md §1): on only when the page was opened with
 * `?line=1`. Read once, when this module loads, because App rewrites `location.search` with
 * `writeDeepLink()` a moment later. Latched, the feature stays on for the visit; without the flag
 * nothing of it mounts. App passes that rewrite through `withLineFlag()` (one of its 3 marked
 * `[hidden-line]` lines), so the address keeps `line=1` and a reload keeps the feature on.
 */
export function lineFlagOn(search: string | null | undefined): boolean {
  if (!search) return false;
  return new URLSearchParams(search).get("line") === "1";
}

export const LINE_ON = lineFlagOn(typeof window === "undefined" ? null : window.location.search);

const IS_LINE = /^line(=|$)/;

/**
 * The address App is about to write, with the flag kept. Off: `search` unchanged, byte for byte.
 * On: exactly one `line=1` (the first `line` parameter becomes `line=1` in place, any further ones
 * are dropped; none, and it is appended), every other parameter kept as written, because
 * `writeDeepLink()` has its own encoding (`@ , :` stay literal) that URLSearchParams would undo.
 * `?line=0` with the flag on becomes `?line=1`: the flag is latched for the visit, so the address
 * says what the page does. Idempotent, so App's `next === search` check settles after one write.
 */
export function withLineFlag(search: string, on: boolean = LINE_ON): string {
  if (!on) return search;
  const parts = search.replace(/^\?/, "").split("&").filter((p) => p !== "");
  let seen = false;
  const out: string[] = [];
  for (const p of parts) {
    if (!IS_LINE.test(p)) out.push(p);
    else if (!seen) {
      seen = true;
      out.push("line=1");
    }
  }
  if (!seen) out.push("line=1");
  return `?${out.join("&")}`;
}
