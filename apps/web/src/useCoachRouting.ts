import { conceptKind, conceptNode, type ReharmMove, type Tune } from "@reharm/theory-core";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CoachPlace } from "./components/coach/CoachPage";
import type { AppMode } from "./components/ModeSwitch";
import type { PractiseRequest } from "./components/progress/PracticeDashboard";
import type { BridgeLink } from "./deepLink";
import { readLessonFlags } from "./learn/lessonFlags";
import { freshStart } from "./learn/pathStates";
import type { Progress } from "./library/practice";

/** Where the Coach opens: a tune move, or a 12-key concept drill. */
interface CoachTarget {
  moveId: string | null;
  ruleId?: string | null;
  key?: string;
  scope?: "concept" | "tune";
  /** Opened from a Path card or link: focus goes to the lesson (the drawer that had it is gone). */
  focus?: boolean;
}

/**
 * The Coach target for a move card: "Drill the voicing" drills it on this tune (`tune`); "Drill it in
 * 12 keys" (`scope: "concept"`) opens the same move's rule as a 12-key drill, like a `?move=` bridge link.
 */
export function coachTargetForMove(accepted: ReharmMove[], moveId: string | null, scope?: "concept"): CoachTarget {
  const move = accepted.find((m) => m.id === moveId);
  return { moveId, ruleId: move?.ruleId ?? null, scope: move && scope !== "concept" ? "tune" : "concept" };
}

/** A review picked in the passport, for the Changes or Voicings tab. */
interface TabReview {
  ruleId: string;
  keyTonic: string;
}

interface Options {
  bridge: BridgeLink;
  mode: AppMode;
  setMode: (m: AppMode) => Promise<void> | void;
  /** The tune on the stand, untransposed: a new one drops the old tune's move from the targets. */
  baseTune: Tune;
  accepted: ReharmMove[];
  selected: ReharmMove | null;
  /** Opens a move in Study (and drops the chord cursor). */
  selectMove: (id: string) => void;
  /** Closes the passport drawer, which a "Practise →" or a Path card leaves behind. */
  closePassport: () => void;
  ownHistory: Progress | null;
  historyLoading: boolean;
}

/**
 * Which screen a "drill this" opens and on what: the Coach's target (a move, a concept, a key),
 * the place the player left the Coach on, a fresh visitor's first concept, the Changes and Voicings
 * reviews picked in the passport, and the `#coach/<conceptId>` link.
 */
export function useCoachRouting({ bridge, mode, setMode, baseTune, accepted, selected, selectMove, closePassport, ownHistory, historyLoading }: Options) {
  /** A Changes review picked in the passport: the game opens ready to play it. */
  const [changesReview, setChangesReview] = useState<TabReview | null>(null);
  const [shapeReview, setShapeReview] = useState<TabReview | null>(null);
  // The Coach page opens on a specific tune move or directly on a 12-key concept drill.
  const [coachTarget, setCoachTarget] = useState<CoachTarget | null>(() =>
    // `?move=<slug>` opens like a Path card (`openConcept`): the concept, on the stage its state calls for
    bridge.concept && !bridge.mode ? { moveId: null, ruleId: bridge.concept, scope: "concept", focus: true } : null,
  );
  /**
   * Where the player was on the Coach page. Leaving the Coach makes it the target, so the Coach tab
   * reopens there (a later "Drill the voicing", Path card or Practise → still opens what it points to).
   */
  const coachPlace = useRef<CoachPlace | null>(null);
  const keepCoachPlace = useCallback((p: CoachPlace) => {
    coachPlace.current = p;
  }, []);
  useEffect(() => {
    if (mode === "coach" || !coachPlace.current) return;
    setCoachTarget(coachPlace.current);
    coachPlace.current = null;
  }, [mode]);
  // Move ids are positional, so the old tune's move means nothing on a new one: keep its concept, as a 12-key drill.
  useEffect(() => {
    setCoachTarget((t) => (t?.moveId ? { moveId: null, ruleId: t.ruleId, key: t.key, scope: "concept" } : t));
    if (coachPlace.current?.moveId) coachPlace.current = { ...coachPlace.current, moveId: null, scope: "concept" };
  }, [baseTune]);
  // a fresh visitor (no runs of their own, no lesson flags) opening the tab starts on the path's first
  // foundation, not on a gated rule. Computed once per Coach entry (`mode` is a dependency, so flags written
  // elsewhere are re-read), not on every render: `readLessonFlags` parses localStorage.
  const coachFreshStart = useMemo(
    () => (mode === "coach" && !coachTarget && !historyLoading ? freshStart(ownHistory, readLessonFlags(), new Date()) : null),
    [mode, coachTarget, historyLoading, ownHistory],
  );

  const openCoach = (id?: string, scope?: "concept") => {
    const targetMoveId = id ?? selected?.id ?? null;
    if (id) selectMove(id);
    setCoachTarget(coachTargetForMove(accepted, targetMoveId, scope));
    void setMode("coach");
  };

  /**
   * "Practise →" from the passport or due queue: route directly to the 12-Key Concept Drill
   * screen for that rule and key without failing if the current tune has no spot for it.
   */
  const practiseConcept = (r: PractiseRequest) => {
    closePassport();
    // the Changes game's reviews are played in the Changes tab, at Open, starting in that key
    const kind = conceptKind(r.ruleId);
    if (kind === "ear") {
      setChangesReview({ ruleId: r.ruleId, keyTonic: r.keyTonic });
      void setMode("changes");
      return;
    }
    // a voicing shape opens the Voicings tab on that chord, in that key, in that family
    if (kind === "shape") {
      setShapeReview({ ruleId: r.ruleId, keyTonic: r.keyTonic });
      void setMode("voicings");
      return;
    }
    const matchingMove =
      (r.lastPlace?.tuneId === baseTune.id && accepted.find((m) => m.id === r.lastPlace?.moveId)) ||
      accepted.find((m) => m.ruleId === r.ruleId) ||
      null;
    if (matchingMove) selectMove(matchingMove.id);
    setCoachTarget({
      moveId: matchingMove?.id ?? null,
      ruleId: r.ruleId,
      key: r.keyTonic,
      scope: "concept",
    });
    void setMode("coach");
  };

  /**
   * A Path card (or the `#coach/<conceptId>` deep link): the Coach on that concept, opening on the
   * stage its state calls for (a Recommended-first concept shows its note; a basic opens its Learn).
   */
  const openConcept = (conceptId: string) => {
    closePassport();
    setCoachTarget({ moveId: null, ruleId: conceptId, scope: "concept", focus: true });
    void setMode("coach");
  };
  const openConceptRef = useRef(openConcept);
  openConceptRef.current = openConcept;
  useEffect(() => {
    const fromHash = () => {
      const m = /^#coach\/(.+)$/.exec(window.location.hash);
      const id = m ? decodeURIComponent(m[1]) : null;
      if (!id || !conceptNode(id)) return;
      // consumed once: a reload later opens where the app normally does
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      openConceptRef.current(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  return { coachTarget, coachFreshStart, keepCoachPlace, changesReview, shapeReview, openCoach, practiseConcept, openConcept };
}
