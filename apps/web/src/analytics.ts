/**
 * Cookieless GoatCounter custom events (see credits.ts / visitCounter.ts). Proxy counts only: no
 * identifiers, no payload beyond the event's name. A no-op wherever the GoatCounter script isn't
 * loaded (dev, the API build, before the script has settled, or when it is blocked).
 */
type EventName = "Today's reharm" | "Reharm Daily link" | "Drill it in 12 keys" | "Listen-link open" | "Before/After";

interface GoatCounter {
  count?: (vars: { path: string; title?: string; event?: boolean }) => void;
}

const RETRY_MS = [2500, 6000];

export function trackEvent(name: EventName, attempt = 0): void {
  try {
    const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
    if (gc?.count) gc.count({ path: name, title: name, event: true });
    // the script loads once the page has settled: an event from the first moments waits for it
    else if (import.meta.env.PROD && attempt < RETRY_MS.length) setTimeout(() => trackEvent(name, attempt + 1), RETRY_MS[attempt]);
  } catch {
    // analytics must never break the app
  }
}
