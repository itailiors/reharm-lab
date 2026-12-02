import { conceptKind, LEVELS, masteryProgress, motionOfRuleId, type EarMotionId, type LevelId, type Mastery } from "@reharm/theory-core";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ownDue } from "../../learn/pathStates";
import { progressSnapshot, subscribeProgress } from "../../learn/progressStore";
import { fetchChangesSessions, onPracticeSaved, type DueItem } from "../../library/practice";
import type { ChangesSessionRecord } from "../../library/localPractice";

/*
 * What the game remembers between visits: every saved session (in this browser) and the
 * scheduler's due `ear:*` reviews. From them, each level's mastery and the "next up" level:
 * the first one not yet mastered. The due reviews come from the page's one shared passport read
 * (progressStore), never the demo's sample notebook (rule 11).
 */

export interface ChangesProgress {
  sessions: ChangesSessionRecord[];
  mastery: Record<LevelId, Mastery>;
  nextUp: LevelId | null;
  due: DueItem[];
  totalPoints: number;
}

/** The lowest level that teaches a motion: where its reviews are played. */
export const levelFor = (m: EarMotionId): LevelId => LEVELS.find((l) => l.motions.includes(m))!.id;

export function progressFrom(sessions: ChangesSessionRecord[], due: DueItem[]): ChangesProgress {
  const mastery = Object.fromEntries(
    LEVELS.map((l) => [l.id, masteryProgress(l.id, sessions.filter((s) => s.level === l.id).flatMap((s) => s.answers), l.keys)]),
  ) as Record<LevelId, Mastery>;
  return {
    sessions,
    mastery,
    nextUp: LEVELS.find((l) => !mastery[l.id].mastered)?.id ?? null,
    due: due.filter((d) => conceptKind(d.ruleId) === "ear" && motionOfRuleId(d.ruleId) !== null),
    totalPoints: sessions.reduce((n, s) => n + s.points, 0),
  };
}

export function useChangesProgress(): ChangesProgress | null {
  const [sessions, setSessions] = useState<ChangesSessionRecord[] | null>(null);
  const passport = useSyncExternalStore(subscribeProgress, progressSnapshot);
  useEffect(() => {
    let live = true;
    const load = () => void fetchChangesSessions().then((s) => live && setSessions(s));
    load();
    const off = onPracticeSaved(load);
    return () => {
      live = false;
      off();
    };
  }, []);
  return useMemo(
    () => (sessions && !passport.loading ? progressFrom(sessions, ownDue(passport.progress)) : null),
    [sessions, passport],
  );
}
