import { lazy, Suspense, useState } from "react";
import type { ChordEvent, ReharmMove, TimePos, Tune } from "@reharm/theory-core";
import { PanelBoundary } from "../PanelBoundary";
import { LINE_ON } from "./lineFlag";

export interface HiddenLineProps {
  tune: Tune;
  /** The tune's written changes (the L0 line is threaded over these). */
  original: ChordEvent[];
  /** The changes the lead sheet shows (the reharm at the dial's level, or the original). */
  chords: ChordEvent[];
  moves: ReharmMove[];
  level: number;
  view: "reharm" | "original";
  perSystem: 2 | 4;
  lastBar: number;
  playhead: TimePos | null;
  playing: boolean;
  narrow: boolean;
  touchFirst: boolean;
}

// fetched only when the flag is on and the slot renders (DESIGN.md §1: no chunk, no listeners when off)
const HiddenLine = lazy(() => import("./HiddenLine"));

/**
 * The Hidden Line's mount in Study (2 marked lines in App.tsx). Off without `?line=1`: renders
 * nothing, so Study is exactly as before.
 */
export function HiddenLineSlot(props: HiddenLineProps) {
  if (!LINE_ON) return null;
  return <LineMount {...props} />;
}

function LineMount(props: HiddenLineProps) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <PanelBoundary onClose={() => setClosed(true)}>
      <Suspense fallback={null}>
        <HiddenLine {...props} />
      </Suspense>
    </PanelBoundary>
  );
}
