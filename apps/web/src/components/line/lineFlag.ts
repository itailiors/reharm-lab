/**
 * The Hidden Line's feature flag (docs/DESIGN.md §1): on only when the page was opened with
 * `?line=1`. Read once, when this module loads, because App rewrites `location.search` with
 * `writeDeepLink()` a moment later and drops parameters it doesn't know. Latched, the feature stays
 * on for the visit; without the flag nothing of it mounts.
 */
export function lineFlagOn(search: string | null | undefined): boolean {
  if (!search) return false;
  return new URLSearchParams(search).get("line") === "1";
}

export const LINE_ON = lineFlagOn(typeof window === "undefined" ? null : window.location.search);
