import {
  editorPathway,
  editorPicks,
  liveChordCursor,
  placeChordCursor,
  stepChord,
  type ChordCursor,
  chroma,
  densityLabel,
  formBars,
  generateMoves,
  KEYS,
  improvMap,
  overlaps,
  prettyNote,
  realize,
  referenceTune,
  type TuneSummary,
  sortedHarmony,
  type ReharmMove, isMoodTuneId, moodInfo, type MoodId, type ShelfTune, SHELF_LEVEL} from "@reharm/theory-core";
import { loadShelf } from "./learn/shelf";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { player, prefetchAudio } from "./audio/player";
import { OfflineBanner } from "./components/OfflineBanner";
import { Toaster } from "./components/Toaster";
import { DEMO } from "./demo";
import { pen } from "./design/tokens";
import { usePlayback } from "./audio/usePlayback";
import { ImprovCard } from "./components/ImprovCard";
import { TransportBar } from "./components/TransportBar";
import { ModeSwitch } from "./components/ModeSwitch";
import { whenSettled } from "./settled";
import { PanelBoundary } from "./components/PanelBoundary";
import { useMidi } from "./midi/useMidi";
import { KeyPicker } from "./components/KeyPicker";
import { LeadSheet } from "./components/LeadSheet";
import { VoicingDock } from "./components/voicing/VoicingDock";
import { ClipCard } from "./share/ClipCard";
import { HiddenLineSlot } from "./components/line/HiddenLineSlot"; // [hidden-line]
import { LevelDial, PedalLink } from "./components/LevelDial";
import { MoreGroup, MoreItem } from "./components/MoreMenu";
import { PrintSheet } from "./print/PrintSheet";
import { usePrint } from "./print/usePrint";
import { markReharmHeard, useMoreToolsStage } from "./learn/moreTools";
import { findHeroMove, heroDone, heroStep, linkSkipsHero, markHeroDone, type HeroRun } from "./learn/heroDemo";
import { HeroDemoCard } from "./components/learn/HeroDemoCard";
import { FirstRunHint } from "./components/learn/FirstRunHint";
import { StartCard } from "./components/learn/StartCard";
import type { BringWay } from "./components/learn/BringATune";
import { MyVersionBar } from "./components/learn/MyVersionBar";
import { MoodRow } from "./components/mood/MoodRow";
import { forgetVersion, keepVersion, matchesVersion, readVersions, versionEdit, type MyVersion } from "./library/myVersions";
import { fetchTunes, importChart } from "./library/api";
import { toast } from "./components/Toaster";
import { DEMO_STUDY_HINT } from "./components/learn/hints";
import { OriginalStamp } from "./components/OriginalStamp";
import { usePedalLevel } from "./midi/pedal";
import { usePathwayEditor } from "./usePathwayEditor";
import { MoveCard } from "./components/MoveCard";
import { MovePager } from "./components/MovePager";
import { RejectedMoves } from "./components/RejectedMoves";
import { MelodyPanel } from "./components/MelodyPanel";
import { useExplainSetting } from "./learn/explainDepth";
import { useOwnProgress } from "./learn/usePathStates";
import { ChordMoveSelector } from "./components/ChordMoveSelector";
import { ChordFactsCard } from "./components/ChordFactsCard";
import { GlossaryChip } from "./components/learn/GlossaryChip";
import { Reveal, useRevealState } from "./components/Reveal";
import { countOpen } from "./usage/panelOpens";
import { SideRail } from "./components/SideRail";
import { prefersReducedMotion, useNarrow, useSqueezed, useTouchFirst } from "./device/media";
import { FOLD_BARS, foldButtonShown, lastShownBar, sheetWindow } from "./leadSheetFold";
import { useWakeLock } from "./device/wakeLock";
import { SketchBox, SketchFilters, SketchRule } from "./design/rough";
import { CATEGORY_LABEL, CATEGORY_WASH, paper, seedOf } from "./design/tokens";
import { trackEvent } from "./analytics";
import { readBridgeLink, readDeepLink, type DeepLink } from "./deepLink";
import { BarLadder } from "./components/practice/BarLadder";
import { ladderBpm, nailed, slower, startLadder, type Ladder } from "./practice/tempoLadder";
import { tuneOfWeek } from "./library/tuneOfWeek";
import { DailyRailLink, DailyReturnPill } from "./daily/DailyLinks";
import { useTodaysReharm } from "./daily/TodaysReharmPill";
import { DAILY_HUB_URL } from "./daily/dailyStatus";
import { useDailyStatus } from "./daily/useDailyStatus";
import { PlayPrompt } from "./components/PlayPrompt";
import { Kbd, ShortcutsHelp, STUDY_SHORTCUTS } from "./components/Shortcuts";
import { useStudyKeys } from "./studyKeys";
import { useQwerty } from "./midi/qwerty";

import {
  ChangesPage,
  CoachPage,
  EngineXRay,
  HandsCamPage,
  ImprovHeatmap,
  LibraryDrawer,
  PracticeDashboard,
  PracticeMode,
  VoicingsPage,
} from "./screens";
import { useAppMode } from "./useAppMode";
import { useTuneOnStand } from "./useTuneOnStand";
import { useCoachRouting } from "./useCoachRouting";
import { useShareableLink } from "./useShareableLink";

/** What a lazy screen shows for the moment its chunk is still arriving. */
function Inking({ label }: { label: string }) {
  return (
    <p role="status" className="fixed inset-0 z-40 grid place-items-center bg-paper/60 font-marker text-lg text-ink-soft">
      {label}…
    </p>
  );
}

const FEEL: Record<string, string> = { waltz: "jazz waltz", swing: "swing", bossa: "bossa", ballad: "ballad", straight8: "straight 8ths" };

export function App() {
  // ── a deep link (`?tune=…&key=Bb&level=3&play=1`), as the page was opened ──
  const [initialLink] = useState<DeepLink | null>(() => readDeepLink(window.location.search));
  const [weekTune] = useState(() => tuneOfWeek());
  // ── a Reharm Daily link (`?mode=changes`, `?move=tritone-sub`, `?from=reharm-daily`) ──
  // Read once: the address bar is rewritten to the reharm, so these act on arrival only.
  const [bridge] = useState(() => readBridgeLink(window.location.search));
  const [returnPill, setReturnPill] = useState(bridge.from !== undefined);
  const daily = useDailyStatus();
  // a page opened from a shared listen link (a deep link or a Daily link) counts once, with no identifier
  useEffect(() => {
    if (initialLink || bridge.from !== undefined) trackEvent("Listen-link open");
  }, [initialLink, bridge.from]);
  // ── the tune on the stand, its key, and the link still waiting to be applied ──
  const { baseTune, tune, keyTonic, changeKey, showInKey, loadTune, setMelody, backToReference, pendingLink, linkApplied, mood, setMood, moodChanged } =
    useTuneOnStand(initialLink);
  const moodTune = isMoodTuneId(baseTune.id);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const bars = formBars(tune);

  const { accepted, rejected } = useMemo(() => generateMoves(tune), [tune]);

  // The dial, your picks, the chords you keep and the open move; the rules are theory-core's `editPathway`.
  const [editor, edit] = usePathwayEditor(accepted);
  const { level, picks: forced, kept, selectedId } = editor;
  const [view, setView] = useState<"reharm" | "original">("reharm");
  // ── My version: the reharm you kept for each tune, in this browser (library/myVersions.ts) ──
  const [versions, setVersions] = useState<MyVersion[]>(readVersions);
  const myVersion = versions.find((v) => v.tuneId === baseTune.id) ?? null;

  const forcedMoves = useMemo(() => editorPicks(editor, accepted), [accepted, editor]);
  const pathway = useMemo(() => editorPathway(editor, accepted), [accepted, editor]);
  const realized = useMemo(() => realize(tune, pathway), [tune, pathway]);
  const original = useMemo(() => sortedHarmony(tune), [tune]);
  const shownChords = view === "reharm" ? realized : original;
  const improv = useMemo(() => improvMap(tune, shownChords), [tune, shownChords]);

  /** The written chord a move resolves into (the engine's `targetSymbol`): its Before / After both land there. */
  const targetOf = (m: ReharmMove) => {
    if (!m.targetSymbol) return undefined;
    const i = original.findIndex((c) => c.id === m.replaces[m.replaces.length - 1]);
    return i >= 0 ? original[i + 1] : undefined;
  };

  const selected = pathway.find((m) => m.id === selectedId) ?? pathway[0] ?? null;
  const improvForSelected = selected
    ? improv.filter((e) =>
        view === "reharm" ? selected.chords.some((c) => c.id === e.chord.id) : selected.replaces.includes(e.chord.id),
      )
    : improv.slice(0, 2);

  const changeLevel = (l: number) => edit({ type: "dial", level: l });
  // A linked pedal or mod wheel moves only the dial and keeps your choices. The new pathway
  // reaches the band on the next beat, like any other dial change.
  usePedalLevel((l) => edit({ type: "pedal", level: l }));
  /**
   * Open a move (a wash, a move card, ← →, a deep link…). That hands the right panel back to the
   * move, so the chord cursor is dropped: otherwise re-opening the move that stayed open under a
   * bare chord changes nothing and the chord's card keeps sitting on top of it.
   */
  const setSelectedId = (id: string | null) => {
    setChordCursor(null);
    setDockReharm(null);
    edit({ type: "select", id });
  };
  const pick = (alt: ReharmMove) => edit({ type: "pick", id: alt.id });
  // Chord by chord: keep one chord as written, or hand it back to the dial
  const keepChord = (chordId: string) => edit({ type: "keep", chordId });
  const dialChord = (chordId: string) => edit({ type: "release", chordId });
  // The chord cursor (⇧ ← →): walks the tune's own changes, opening the move over each one
  // (theory-core's `stepChord`). It goes stale on its own once another move is opened.
  const [chordCursor, setChordCursor] = useState<ChordCursor | null>(null);
  // a reharm chord tapped inside a wash: its move opens and How to play shows that chord
  const [dockReharm, setDockReharm] = useState<string | null>(null);
  const [chordTick, setChordTick] = useState(0);
  const cursorChordId = liveChordCursor(chordCursor, original, selectedId)?.chordId ?? null;
  // Study's secondary panels fold away (one click each); see Reveal for why folded means unmounted
  const [chordsOpen, setChordsOpen] = useRevealState("study.chordByChord");
  const [soloOpen, setSoloOpen] = useRevealState("study.solo");
  // once the heatmap panel is on the page (opened from More tools), it stays there, folded or not
  const [soloShown, setSoloShown] = useState(soloOpen);
  const [rejectedOpen, setRejectedOpen] = useRevealState("study.rejected");
  // the right panel shows one move at a time (the selected one); "Show all" lists them like before
  const [allMoves, setAllMoves] = useRevealState("study.allMoves");
  // the melody editor: any tune but an original one (its head is the demo's, written out) can take a melody
  const [melodyOpen, setMelodyOpen] = useRevealState("study.melody");
  const canEditMelody = baseTune.rights?.kind !== "original";
  const needsMelody = canEditMelody && baseTune.melodyCoverage !== "full";
  const stepChordBy = (dir: 1 | -1) => {
    const next = stepChord(original, pathway, chordCursor, selectedId, dir);
    if (!next) return;
    setDockReharm(null);
    if (!chordsOpen) setChordsOpen(true); // stepping lands focus on the chord's row, so the list must be there
    setChordCursor(next);
    setChordTick((t) => t + 1);
    setCursorFollow(true);
    if (next.moveId !== selectedId) edit({ type: "select", id: next.moveId });
  };
  /** Stepping moves focus to the chord's row in Chord by chord; a click leaves focus and scroll where they are. */
  const [cursorFollow, setCursorFollow] = useState(true);
  /** A click on a chord (its symbol on the lead sheet, or its name in Chord by chord): the cursor goes there. */
  const goToChord = (chordId: string) => {
    const next = placeChordCursor(original, pathway, chordId, selectedId);
    if (!next) {
      // a reharm chord: open the move it belongs to, and show the chord itself in How to play
      const over = pathway.find((m) => m.chords.some((c) => c.id === chordId));
      if (!over) return;
      setChordCursor(null);
      setDockReharm(chordId);
      if (over.id !== selectedId) edit({ type: "select", id: over.id });
      return;
    }
    setDockReharm(null);
    setChordCursor(next);
    setChordTick((t) => t + 1);
    setCursorFollow(false);
    if (next.moveId !== selectedId) edit({ type: "select", id: next.moveId });
  };
  // The cursor on a chord the reharm leaves alone: the right panel shows that chord, not the old move.
  const improvOriginal = useMemo(() => improvMap(tune, original), [tune, original]);
  const bareChord =
    cursorChordId && !pathway.some((m) => m.replaces.includes(cursorChordId)) ? (original.find((c) => c.id === cursorChordId) ?? null) : null;
  const bareFacts = bareChord && (
    <ChordFactsCard chord={bareChord} entry={improvOriginal.find((e) => e.chord.id === bareChord.id)} />
  );

  // The voicing dock: the chord sounding where the cursor sits (the reharm's chord when a move covers it)
  const dockChord = useMemo(() => {
    if (dockReharm) return shownChords.find((c) => c.id === dockReharm) ?? null;
    const at = cursorChordId ? original.find((c) => c.id === cursorChordId) : null;
    if (!at) return null;
    return shownChords.find((c) => c.at.bar === at.at.bar && c.at.beat === at.at.beat) ?? at;
  }, [dockReharm, cursorChordId, original, shownChords]);

  const [clipOpen, setClipOpen] = useState(false);
  const printSheet = usePrint();
  const usedCategories = [...new Set(pathway.map((m) => m.category))];

  // ── playback ──
  const [tempo, setTempo] = useState(tune.tempo);
  const [loopSelection, setLoopSelection] = useState(false);
  /** Loop one tricky bar: the bar under the chord cursor, looping alone on a tempo ladder. */
  const [barLoop, setBarLoop] = useState<{ bar: number; ladder: Ladder; tempoBefore: number } | null>(null);
  const trickyBar = original.find((c) => c.id === cursorChordId)?.at.bar ?? null;
  const loop = useMemo(() => {
    if (barLoop) return { startBar: barLoop.bar, endBar: barLoop.bar };
    if (loopSelection && selected) {
      // one bar of run-up, through the bar the move resolves into
      return { startBar: Math.max(1, selected.span.from.bar - 1), endBar: selected.span.to.bar };
    }
    return { startBar: 1, endBar: bars };
  }, [barLoop, loopSelection, selected, bars]);
  const arrangement = useMemo(() => ({ tune, chords: shownChords, loop }), [tune, shownChords, loop]);
  const playback = usePlayback(arrangement, tempo);
  const startBarLoop = (bar: number) => {
    const ladder = startLadder(tempo);
    setBarLoop({ bar, ladder, tempoBefore: tempo });
    setLoopSelection(false);
    setTempo(ladderBpm(ladder));
    void playback.play(); // the tap is the gesture that lets audio start; a playing band jumps into the new loop
  };
  const stepBarLoop = (step: (l: Ladder) => Ladder) => {
    if (!barLoop) return;
    const ladder = step(barLoop.ladder);
    setBarLoop({ ...barLoop, ladder });
    setTempo(ladderBpm(ladder));
  };
  const stopBarLoop = () => {
    if (!barLoop) return;
    setTempo(barLoop.tempoBefore);
    setBarLoop(null);
    if (playback.status === "playing") void playback.toggle();
  };
  // the phone on the music stand mustn't sleep mid-chorus (any mode: Study, Practice, Coach)
  useWakeLock(playback.status === "playing");

  // ── the first reharm you hear (v1-focus item 2): one full pass of the loop with moves on it,
  // or Before / After flipped while it plays. That brings the extra tools forward (learn/moreTools.ts).
  const toolsStage = useMoreToolsStage();
  const hearing = playback.status === "playing" && pathway.length > 0;
  const playheadBar = playback.position?.bar ?? null;
  const passFrom = useRef<number | null>(null);
  useEffect(() => {
    if (toolsStage !== "new" || !hearing || view !== "reharm" || playheadBar === null) {
      passFrom.current = null;
      return;
    }
    if (passFrom.current === null) {
      if (playheadBar === loop.startBar) passFrom.current = playheadBar;
    } else if (playheadBar === loop.endBar) markReharmHeard();
  }, [toolsStage, hearing, view, playheadBar, loop]);
  const shownView = useRef(view);
  /** The hero demo flips the view itself; those flips aren't yours (it marks "heard" when it finishes). */
  const heroActive = useRef(false);
  useEffect(() => {
    if (shownView.current !== view && hearing && !heroActive.current) markReharmHeard();
    shownView.current = view;
  }, [view, hearing]);

  // ── the hero demo (v1-focus item 3): a first visit hears the reference tune's last ii–V–I as
  // written, then with the tritone sub, twice, before touching anything (learn/heroDemo.ts).
  const hero = useMemo(() => (baseTune.id === referenceTune.id ? findHeroMove(tune, accepted) : null), [baseTune.id, tune, accepted]);
  const [heroOffer, setHeroOffer] = useState(() => toolsStage === "new" && !heroDone() && !linkSkipsHero(initialLink, referenceTune.id));
  const [heroRun, setHeroRun] = useState<HeroRun | null>(null);
  const [heroFinished, setHeroFinished] = useState(false);
  /** The dial level the run started on, and whether the band has started for it (count-in done). */
  const heroStart = useRef<{ level: number; started: boolean } | null>(null);
  heroActive.current = heroRun !== null;
  /** Stop asked for while the samples were still loading: the band is stopped the moment it starts. */
  const stopWhenPlaying = useRef(false);
  const haltBand = () => {
    if (playback.status === "playing") player.stop();
    else if (playback.status === "loading") stopWhenPlaying.current = true;
  };
  useEffect(() => {
    if (!stopWhenPlaying.current) return;
    // player.stop(), not toggle(): just after a start the transport can still read "stopped" (its
    // start is scheduled a hair ahead), and toggle would take that as "not playing" and start again.
    // The stop reports a null position, which sets the status back to idle.
    if (playback.status === "playing") player.stop();
    if (playback.status !== "loading") stopWhenPlaying.current = false;
  }, [playback.status]);
  const startHero = async () => {
    if (!hero) return;
    stopWhenPlaying.current = false;
    if (!pathway.some((m) => m.id === hero.move.id)) edit({ type: "pick", id: hero.move.id });
    setSelectedId(hero.move.id);
    setLoopSelection(true); // one bar of run-up (the ii) through the bar it resolves into (the I)
    setView("original");
    setHeroFinished(false);
    setHeroRun({ pass: 0 });
    heroStart.current = { level, started: false };
    // a band already playing would jump in mid-loop: restart it so pass 1 is whole, after the count-in
    if (playback.status === "playing") await playback.toggle();
    void playback.play(); // the tap is the user gesture that lets the audio start
  };
  const endHero = (finished: boolean) => {
    setHeroRun(null);
    heroStart.current = null;
    setLoopSelection(false);
    setView("reharm");
    if (finished) {
      setHeroFinished(true);
      markHeroDone();
      markReharmHeard();
    }
  };
  const stopHero = () => {
    haltBand();
    endHero(false);
  };
  // Each beat the band reports (through Tone.Draw, on the audio clock): on the loop's last beat the
  // next pass's chords go in, landing on the next downbeat. After the last pass the band stops on
  // that downbeat, so the I chord rings out its bar. It listens to the player itself, not to
  // `playback.position`: when frames drop, React renders only the last of several beats, and the
  // loop's last beat must never be skipped.
  const heroLive = useRef({ run: heroRun, loop, bpb: tune.meter[0], end: endHero });
  heroLive.current = { run: heroRun, loop, bpb: tune.meter[0], end: endHero };
  const heroRunning = heroRun !== null;
  useEffect(() => {
    if (!heroRunning) return;
    let stopAtTop = false;
    const off = player.onPosition((pos) => {
      const live = heroLive.current;
      if (!pos || !live.run) return;
      if (stopAtTop) {
        if (pos.bar === live.loop.startBar && pos.beat === 1) {
          stopAtTop = false;
          player.stop();
          live.end(true);
        }
        return;
      }
      const step = heroStep(live.run, pos, live.loop, live.bpb);
      if (!step.next) return;
      if (step.next === "done") stopAtTop = true;
      else {
        live.run = step.run; // a second beat in the same frame sees the new pass
        setHeroRun(step.run);
        setView(step.next);
      }
    });
    return () => {
      off();
    };
  }, [heroRunning]);
  // Anything else the player does ends the demo cleanly: Stop, the dial, another move, the loop off.
  useEffect(() => {
    const s = heroStart.current;
    if (!heroRun || !s) return;
    if (playback.status === "playing") s.started = true;
    const stopped = s.started && playback.status !== "playing";
    // `!hero`: another tune went on the stand
    if (!hero || stopped || playback.status === "error" || level !== s.level || selectedId !== hero.move.id || !loopSelection) {
      haltBand();
      endHero(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- endHero only sets state
  }, [heroRun, hero, playback.status, level, selectedId, loopSelection]);
  const heroCard = heroOffer && hero && (
    <HeroDemoCard
      hero={hero}
      pass={heroRun ? heroRun.pass : null}
      sounding={view}
      finished={heroFinished}
      starting={!!heroRun && playback.status === "loading"}
      onPlay={() => void startHero()}
      onStop={stopHero}
      onDismiss={() => {
        if (heroRun) stopHero();
        markHeroDone();
        setHeroOffer(false);
      }}
      onImport={() => {
        markHeroDone();
        setHeroOffer(false);
        setLibraryOpen(true);
      }}
    />
  );
  // ── the front door: a returning visit opens on "What are you working on?" (StartCard). Not on a
  // first visit (that one is the hero demo or the one-line hint), not after a link (it already says
  // which tune), not while the hero demo is up, and gone once you choose.
  const [startOffer, setStartOffer] = useState(
    () =>
      // a returning visit = the hero demo already ran, or you kept a version. (Not the tools stage:
      // any saved setting moves that past "new", and a remembered toggle is not a visit.)
      (heroDone() || versions.length > 0) &&
      !initialLink &&
      bridge.from === undefined &&
      bridge.mode === undefined &&
      bridge.concept === undefined &&
      !(heroOffer && hero),
  );
  const [startTunes, setStartTunes] = useState<TuneSummary[] | null>(null);
  /** A way in picked in the setlist drawer's "Bring a tune": the start card opens on it. */
  const [startWay, setStartWay] = useState<{ way: BringWay; at: number } | null>(null);
  const bringTune = (way: BringWay) => {
    setLibraryOpen(false);
    if (heroOffer) {
      if (heroRun) stopHero();
      markHeroDone();
      setHeroOffer(false);
    }
    setStartWay({ way, at: Date.now() });
    setStartOffer(true);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  // the card closed: the next time it opens, it opens on its choices again
  useEffect(() => {
    if (!startOffer) setStartWay(null);
  }, [startOffer]);
  /** Study mode with the melody entry open and in view (it mounts once the tune renders in Study). */
  const openMelodyPanel = () => {
    void setMode("study");
    setMelodyOpen(true);
    let tries = 0;
    const scroll = () => {
      const el = document.getElementById("melody-panel");
      if (el) el.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      else if (tries++ < 20) setTimeout(scroll, 50);
    };
    scroll();
  };
  // "All your versions": the start card again, at the top of the page
  const showVersions = () => {
    setStartOffer(true);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  useEffect(() => {
    if (!startOffer) return;
    let live = true;
    fetchTunes()
      .then((t) => live && setStartTunes(t))
      .catch(() => {}); // the library unreachable: the card still offers the setlist and import
    return () => {
      live = false;
    };
  }, [startOffer]);
  // the shelf needs no library: the bundled and mood tunes ship with the app
  const [shelf, setShelf] = useState<ShelfTune[] | null>(null);
  useEffect(() => {
    if (!startOffer) return;
    let live = true;
    loadShelf()
      .then((s) => live && setShelf(s))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [startOffer]);
  const startCard = startOffer && (
    <StartCard
      startWay={startWay}
      melody={
        canEditMelody
          ? {
              has: baseTune.melody.length > 0,
              onOpen: () => {
                setStartOffer(false);
                openMelodyPanel();
              },
            }
          : undefined
      }
      currentId={baseTune.id}
      currentTitle={baseTune.title}
      versions={versions}
      tunes={startTunes}
      shelf={shelf}
      onOpen={(id) => {
        setStartOffer(false);
        if (id !== baseTune.id) void loadTune(id).catch(() => toast("That tune couldn't be opened just now.", { tone: "warn" }));
      }}
      onOpenShelf={(id) => {
        setStartOffer(false);
        const yours = versions.some((v) => v.tuneId === id);
        if (id === baseTune.id) {
          if (!yours) edit({ type: "dial", level: SHELF_LEVEL });
          return;
        }
        openAtLevel.current = { id, level: SHELF_LEVEL };
        void loadTune(id).catch(() => {
          openAtLevel.current = null;
          toast("That tune couldn't be opened just now.", { tone: "warn" });
        });
      }}
      onSetlist={() => {
        setStartOffer(false);
        openDrawer("setlist");
      }}
      onImport={() => {
        setStartOffer(false);
        setLibraryOpen(true);
      }}
      onTyped={async (chart) => {
        const { imported } = await importChart(chart);
        await loadTune(imported[0].id);
        setStartOffer(false);
        toast(`${imported[0].title} is on the stand: ${imported[0].bars} bars, chords only.`);
      }}
      onDismiss={() => setStartOffer(false)}
    />
  );
  const keepMine = () => {
    setVersions(keepVersion({ tuneId: baseTune.id, title: baseTune.title, level, picks: forced, kept, moves: pathway.length, savedAt: Date.now(), ...(mood ? { mood } : {}) }));
    toast(`Kept your version of ${baseTune.title}. It comes back next time you open it.`);
  };
  /** Same Tune, New Mood: a pick shows that mood's chords exactly (the dial back to as written); null = as written. */
  const pickMood = (m: MoodId | null) => {
    setMood(m);
    if (m) edit({ type: "dial", level: 0 });
    setView("reharm");
  };
  const narrow = useNarrow();
  // two bars a line on a phone, and on a tablet in portrait where the moves take the right-hand third
  const squeezed = useSqueezed();
  const barsPerLine = narrow || squeezed ? 2 : 4;
  // phones: the lead sheet folds to bars 1–4, so the first move card is closer (leadSheetFold.ts)
  const [sheetOpen, setSheetOpen] = useState(false);
  const fold = {
    narrow,
    bars,
    open: sheetOpen,
    playing: playback.status === "playing",
    // only what the player opened: the default first move doesn't unfold the sheet
    focusBar: Math.max(
      selectedId && selected ? selected.span.to.bar : 0,
      original.find((c) => c.id === cursorChordId)?.at.bar ?? 0,
    ) || null,
  };
  const sheetLastBar = lastShownBar(fold); // the Hidden Line overlay, drawn from bar 1
  // the lead sheet itself: on a phone it stays folded while the band plays, following the playing line
  const sheetWin = sheetWindow({ ...fold, playBar: playback.position?.bar ?? null });
  const midi = useMidi();
  // how much the move cards' lessons explain: the ⚙ setting, then the player's own runs (never the demo's sample)
  const explain = useExplainSetting();
  const { own, progress: ownHistory, loading: historyLoading } = useOwnProgress();
  // the tab on screen; switching keeps the band playing (useAppMode)
  const [mode, setMode] = useAppMode(bridge, initialLink);
  const [xrayOpen, setXrayOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [handcamOpen, setHandcamOpen] = useState(false);
  // drawer opens from a click are tallied (this browser only) alongside the folded panels
  const openDrawer = (name: "setlist" | "progress" | "xray") => {
    countOpen(`drawer.${name}`);
    ({ setlist: setLibraryOpen, progress: setPassportOpen, xray: setXrayOpen })[name](true);
  };
  // what the Coach, Changes and Voicings tabs open on, and the ways in (a move, a Path card, a passport review)
  const { coachTarget, coachFreshStart, keepCoachPlace, changesReview, shapeReview, openCoach, practiseConcept, openConcept } = useCoachRouting({
    bridge,
    mode,
    setMode,
    baseTune,
    accepted,
    selected,
    selectMove: setSelectedId,
    closePassport: () => setPassportOpen(false),
    ownHistory,
    historyLoading,
  });
  /**
   * "Practice this move": select it, loop it (one bar of run-up through its resolution),
   * go to Practice Mode, and start the band if it isn't already playing. If it is, the
   * engine jumps straight into the new loop instead of finishing the old pass.
   */
  const practiceMove = (id: string) => {
    setSelectedId(id);
    setLoopSelection(true);
    void setMode("practice");
    void playback.play();
  };

  // Once the page has settled (the visitor's first pointer/key/scroll, or a quiet page after
  // load), fetch what the next click will need: the audio engine (so Play starts inside the
  // click's activation window) and the lazy screens. Not during the first paint: on a phone
  // that work would freeze the page just as it appears.
  useEffect(() => {
    prefetchAudio();
    whenSettled(() => {
      void PracticeMode.preload().catch(() => {});
      void CoachPage.preload().catch(() => {});
      void LibraryDrawer.preload().catch(() => {});
      void ImprovHeatmap.preload().catch(() => {});
    });
  }, []);

  // A new tune resets everything that belonged to the old one. A key change doesn't: move
  // ids are positional, so your picks, the selected move and the loop all carry across keys.
  // A tune you kept a version of comes back as you left it, unless a link is about to set the stand.
  const pendingLinkRef = useRef(pendingLink);
  pendingLinkRef.current = pendingLink;
  const firstTune = useRef(true);
  /** Set by the tune shelf just before it loads a tune: open it at this level (unless it's yours). */
  const openAtLevel = useRef<{ id: string; level: number } | null>(null);
  useEffect(() => {
    edit({ type: "newTune" });
    setTempo(baseTune.tempo);
    setLoopSelection(false);
    setBarLoop(null);
    const mine = pendingLinkRef.current ? null : readVersions().find((v) => v.tuneId === baseTune.id);
    const shelfLevel = openAtLevel.current?.id === baseTune.id ? openAtLevel.current.level : null;
    openAtLevel.current = null;
    if (mine) {
      edit(versionEdit(mine));
      if (mine.mood) setMood(mine.mood);
      if (!firstTune.current) toast(`Your version of ${baseTune.title} is back on the stand.`);
    } else if (shelfLevel !== null) {
      // opened from the tune shelf: the dial at the level whose moves the shelf named
      edit({ type: "dial", level: shelfLevel });
    } else if (isMoodTuneId(baseTune.id)) {
      // a mood tune opens as written, so the mood row is the one change a newcomer hears
      edit({ type: "dial", level: 0 });
    }
    firstTune.current = false;
  }, [baseTune, edit, setMood]);

  // The opening link (applied once its tune is on the stand: called after the resets above so its
  // state lands last), the address bar that follows the reharm, and Share.
  const { playPrompt, closePlayPrompt, shareLink, playFromLink } = useShareableLink({
    baseTune,
    tune,
    keyTonic,
    level,
    selectedId,
    picks: forced,
    kept,
    tempo,
    setTempo,
    pendingLink,
    linkApplied,
    showInKey,
    edit,
    play: () => void playback.play(),
    mood,
    setMood,
  });
  // ── Study shortcuts (Practice Mode has its own) ──
  const [helpOpen, setHelpOpen] = useState(false);
  const qwertyKeys = useQwerty();
  const touchFirst = useTouchFirst();
  const todaysReharm = useTodaysReharm();
  const byPosition = useMemo(
    () => [...pathway].sort((a, b) => a.span.from.bar - b.span.from.bar || a.span.from.beat - b.span.from.beat),
    [pathway],
  );
  useStudyKeys(mode === "study" && !libraryOpen && !passportOpen && !xrayOpen && !handcamOpen && !playPrompt && !helpOpen, {
    toggle: () => void playback.toggle(),
    step: (dir) => {
      if (byPosition.length === 0) return;
      const i = selected ? byPosition.findIndex((m) => m.id === selected.id) : -1;
      const next = byPosition[Math.min(byPosition.length - 1, Math.max(0, i + dir))];
      setSelectedId(next.id);
      const reduce = prefersReducedMotion();
      document.querySelector(`[data-move-id="${CSS.escape(next.id)}"]`)?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    },
    chord: stepChordBy,
    dial: (dir) => changeLevel(Math.min(4, Math.max(0, level + dir))),
    flipView: () => setView((v) => (v === "reharm" ? "original" : "reharm")),
    loop: () => selected && setLoopSelection((l) => !l),
    tempo: (dir) => setTempo((t) => Math.min(260, Math.max(60, t + dir * 4))),
    key: (dir) => changeKey(KEYS.find((k) => chroma(k) === (chroma(tune.key.tonic) + (dir === 1 ? 1 : 11)) % 12)!),
    help: () => setHelpOpen(true),
  });

  // a mood swaps the chords at level 0, so it is named instead of "As written"
  const versionLine = [mood && moodInfo(mood).label, level > 0 ? `Level ${level}` : !mood && "As written", `in ${prettyNote(tune.key.tonic)}${tune.key.mode === "minor" ? " minor" : ""}`, `${tempo} bpm`]
    .filter(Boolean)
    .join(" · ");
  const playPromptView = playPrompt && (
    <PlayPrompt
      title={tune.title}
      detail={versionLine}
      onPlay={playFromLink}
      onClose={closePlayPrompt}
    />
  );

  const keyControl = { tonic: tune.key.tonic, original: baseTune.key.tonic, mode: tune.key.mode, onChange: changeKey };
  // the way back to Reharm Daily sits above each page's header (not Practice: its frame is a fixed 100dvh)
  const returnToDaily = returnPill && <DailyReturnPill subsheet={bridge.from === "subsheet"} onDismiss={() => setReturnPill(false)} />;
  const withReturn = (page: ReactNode) =>
    returnToDaily ? (
      <>
        <div className="px-3 pt-2 md:px-5">{returnToDaily}</div>
        {page}
      </>
    ) : (
      page
    );

  // The band belongs to Study and Practice (the lead sheet's two screens). Every other tab (Coach,
  // Changes, Voicings) plays its own chords, so a band carrying on underneath would clash: it stops on
  // the way in (it doesn't restart on the way out; Play is one tap away). A band still in its count-in
  // ("loading") is caught when it turns "playing".
  const { status: bandStatus, toggle: toggleBand } = playback;
  useEffect(() => {
    if (mode !== "study" && mode !== "practice" && bandStatus === "playing") toggleBand();
  }, [mode, bandStatus, toggleBand]);

  if (mode === "voicings") {
    return (
      <Suspense fallback={<Inking label="Laying out the shapes" />}>
        <Toaster />
        {withReturn(
          <PanelBoundary onClose={() => void setMode("study")}>
            <VoicingsPage key={shapeReview ? `${shapeReview.ruleId}@${shapeReview.keyTonic}` : "voicings"} midi={midi} onMode={setMode} review={shapeReview} tune={tune} onOpenReference={() => void loadTune(referenceTune.id)} />
          </PanelBoundary>,
        )}
      </Suspense>
    );
  }

  if (mode === "changes") {
    return (
      <Suspense fallback={<Inking label="Opening the changes" />}>
        <Toaster />
        {withReturn(
          <PanelBoundary onClose={() => void setMode("study")}>
            <ChangesPage key={changesReview ? `${changesReview.ruleId}@${changesReview.keyTonic}` : "changes"} midi={midi} onMode={setMode} review={changesReview} />
          </PanelBoundary>,
        )}
      </Suspense>
    );
  }

  if (mode === "coach") {
    // a fresh visitor starts on the path's first foundation; anyone else opens where the Coach always did
    const start = coachFreshStart;
    return (
      <Suspense fallback={<Inking label="Opening the Coach" />}>
        <Toaster />
        {returnToDaily && <div className="px-3 pt-2 md:px-5">{returnToDaily}</div>}
        <PanelBoundary onClose={() => void setMode("study")}>
          <CoachPage
            key={`${baseTune.id}:${coachTarget?.scope ?? ""}:${coachTarget?.ruleId ?? ""}:${coachTarget?.moveId ?? ""}:${coachTarget?.key ?? ""}`}
            tune={tune}
            accepted={accepted}
            pathway={pathway}
            initial={
              start
                ? { moveId: null, ruleId: start, scope: "concept" }
                : {
                    moveId: coachTarget?.moveId ?? selected?.id ?? null,
                    ruleId: coachTarget?.ruleId ?? selected?.ruleId ?? null,
                    key: coachTarget?.key,
                    scope: coachTarget?.scope,
                    focus: coachTarget?.focus,
                  }
            }
            midi={midi}
            onMode={setMode}
            onPractise={(r) => practiseConcept(r)}
            onPlace={keepCoachPlace}
          />
        </PanelBoundary>
      </Suspense>
    );
  }

  if (mode === "practice") {
    return (
      <Suspense fallback={<Inking label="Setting up the practice room" />}>
        <Toaster />
        {playPromptView}
        <PracticeMode
        tune={tune}
        chords={shownChords}
        pathway={pathway}
        view={view}
        onView={setView}
        level={level}
        onLevel={changeLevel}
        loop={loop}
        loopSelection={loopSelection}
        onLoopSelection={setLoopSelection}
        tempo={tempo}
        onTempo={setTempo}
        playback={playback}
        midi={midi}
        onMode={setMode}
        totalBars={bars}
          keyControl={keyControl}
        />
      </Suspense>
    );
  }

  return (
    <div className="flex min-h-screen text-ink">
      <SketchFilters />
      <Toaster />
      {playPromptView}
      {helpOpen && <ShortcutsHelp title="Study shortcuts" shortcuts={STUDY_SHORTCUTS} qwertyOn={qwertyKeys.enabled} onClose={() => setHelpOpen(false)} />}
      <SideRail
        playing={playback.status === "playing"}
        onPlay={playback.toggle}
        onPractice={() => openCoach()}
        onLibrary={() => openDrawer("setlist")}
        onProgress={() => openDrawer("progress")}
        daily={<DailyRailLink status={daily} />}
      />
      <Suspense fallback={<Inking label="Opening the drawer" />}>
      {libraryOpen && (
        <PanelBoundary onClose={() => setLibraryOpen(false)}>
        <LibraryDrawer
          currentId={baseTune.id}
          onLoad={loadTune}
          onAddMelody={async (id) => {
            if (id !== baseTune.id) await loadTune(id);
            setStartOffer(false);
            openMelodyPanel();
          }}
          onBring={bringTune}
          melody={canEditMelody ? { title: baseTune.title, has: baseTune.melody.length > 0 } : undefined}
          onClose={() => setLibraryOpen(false)}
          onDeleted={(id, title) => {
            setVersions(forgetVersion(id));
            if (id === baseTune.id) backToReference(`Deleted “${title}”, which was on the stand, so here's ${referenceTune.title}.`);
          }}
        />
        </PanelBoundary>
      )}
      {passportOpen && (
        <PanelBoundary onClose={() => setPassportOpen(false)}>
          <PracticeDashboard onPractise={(r) => void practiseConcept(r)} onOpenConcept={openConcept} onClose={() => setPassportOpen(false)} />
        </PanelBoundary>
      )}
      {xrayOpen && (
        <PanelBoundary onClose={() => setXrayOpen(false)}>
        <EngineXRay
          tune={tune}
          level={level}
          forced={forcedMoves}
          kept={kept}
          playheadBar={playback.status === "playing" ? (playback.position?.bar ?? null) : null}
          startBar={selected?.span.from.bar ?? 1}
          onClose={() => setXrayOpen(false)}
        />
        </PanelBoundary>
      )}
      {handcamOpen && (
        <PanelBoundary onClose={() => setHandcamOpen(false)}>
          <HandsCamPage midiStatus={midi.status} onConnectMidi={() => void midi.connect()} onClose={() => setHandcamOpen(false)} />
        </PanelBoundary>
      )}
      </Suspense>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 sm:px-4 sm:py-5 md:px-8 md:py-8">
        {returnToDaily}
        <OfflineBanner />
        {/* ── banner ── */}
        <SketchBox seed={11} strokeWidth={2} fill={paper.light} className="mb-5">
          <header className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-5 sm:py-4 md:px-8 md:py-5">
            <div>
              <h1 className="ink-wobble font-marker text-3xl font-bold uppercase leading-none tracking-wide md:text-5xl" style={{ viewTransitionName: "tune-title" }}>
                {tune.title}
              </h1>
              <p className="mt-2 text-base text-ink-soft">
                {[tune.composer, `${prettyNote(tune.key.tonic)} ${tune.key.mode}`, `${tune.meter.join("/")} ${FEEL[tune.feel]}`, `${bars} bars`]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div className="ink-wobble hidden text-right font-marker font-bold uppercase leading-[0.9] text-ink-soft sm:block">
              <div className="text-2xl md:text-3xl">Reharm</div>
              <div className="text-2xl text-ink md:text-3xl">Lab</div>
            </div>
          </header>
        </SketchBox>

        {/* the demo is a portfolio link: one line says what this is, before any control (one hint per view) */}
        {/* a first visit opens on one move heard A/B; the demo's one-line hint waits until it's closed */}
        {heroCard || startCard || (DEMO && <FirstRunHint screen="study" text={DEMO_STUDY_HINT} className="-mt-3 mb-3" />)}

        {/* ── toolbar ── */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {DEMO && (
              <span
                className="-rotate-2 rounded border-2 border-dashed px-2 font-marker text-sm max-sm:hidden"
                style={{ borderColor: pen.red, color: pen.red }}
                title="No account and no server: your practice is saved in this browser, and the setlist is a fixed demo library."
              >
                Demo · saves in this browser
              </span>
            )}
            <button
              type="button"
              onClick={() => openDrawer("setlist")}
              onPointerEnter={() => void LibraryDrawer.preload().catch(() => {})}
              className="cursor-pointer lg:hidden rounded-full border-2 border-ink px-3 py-0.5 font-marker hover:-rotate-1 hover:bg-paper-shade"
            >
              📚 Setlist
            </button>
            <button
              type="button"
              onClick={() => openDrawer("progress")}
              onPointerEnter={() => void PracticeDashboard.preload().catch(() => {})}
              className="cursor-pointer lg:hidden rounded-full border-2 border-ink px-3 py-0.5 font-marker hover:-rotate-1 hover:bg-paper-shade"
            >
              📒 Progress
            </button>
            {/* a calm first screen: Today's reharm and Daily wait in More tools; on a wide screen the side rail has the setlist and progress */}
            {/* Study and Coach as tabs; the rest, and the occasional tools, wait behind "More tools" (v1-focus item 2) */}
            <ModeSwitch
              mode="study"
              onMode={setMode}
              more={(close) => (
                <>
                  {/* right under Pages, so Share and Print show on a phone without a scroll */}
                  <MoreGroup title="Keep and send">
                    <MoreItem
                      icon="🔗"
                      label="Share"
                      hint="Copy a link to this reharm (tune, key, dial and your picks). It opens ready to play."
                      onClick={() => {
                        close();
                        void shareLink();
                      }}
                    />
                    <MoreItem
                      icon="🖨"
                      label="Print or save as PDF"
                      hint="The whole tune on paper: your reharm, the chords it replaced, and a line per move"
                      onClick={() => {
                        close();
                        printSheet.print();
                      }}
                    />
                    <MoreItem
                      icon="🎧"
                      label="Before & after clip"
                      hint="Record a few bars as written, then your version, as a short audio clip to save or send"
                      onClick={() => {
                        close();
                        setClipOpen(true);
                      }}
                    />
                  </MoreGroup>
                  {/* Today's reharm and Daily live here, not in the toolbar, so the first screen stays calm */}
                  <MoreGroup title="Tunes to open">
                    {versions.length > 0 && (
                      <MoreItem
                        icon="📌"
                        label={`Your versions (${versions.length})`}
                        hint="Every tune you've kept as your version, on the start card"
                        onClick={() => {
                          close();
                          showVersions();
                        }}
                      />
                    )}
                    {todaysReharm && (
                      <MoreItem
                        icon="☀"
                        label="Today's reharm"
                        hint={`${todaysReharm.moveTitle} on ${todaysReharm.tuneTitle}, ready to play`}
                        onClick={() => {
                          close();
                          window.location.assign(`${window.location.pathname}${todaysReharm.search}`);
                        }}
                      />
                    )}
                    <MoreItem
                      icon="📅"
                      label="Reharm Daily"
                      hint="Today's puzzles"
                      onClick={() => {
                        close();
                        window.location.assign(DAILY_HUB_URL);
                      }}
                    />
                    {weekTune && (
                      <MoreItem
                        icon="🎬"
                        label="Tune of the week"
                        hint={`${weekTune.note}, from the newest video. Opens ready to play.`}
                        onClick={() => {
                          close();
                          window.location.assign(`${window.location.pathname}?week`);
                        }}
                      />
                    )}
                  </MoreGroup>
                  <MoreGroup title="Look inside">
                    <MoreItem
                      icon="🔬"
                      label="Engine X-ray & Proof"
                      hint="How the engine decided, bar by bar, and its proofs run live"
                      onClick={() => {
                        close();
                        openDrawer("xray");
                      }}
                      onPointerEnter={() => void EngineXRay.preload().catch(() => {})}
                    />
                    <MoreItem
                      icon="🎥"
                      label="Harmonic X-Ray (beta)"
                      hint="Film your hands: live chord names and voice-leading lines, recorded as a 9:16 clip"
                      onClick={() => {
                        close();
                        countOpen("drawer.handcam");
                        setHandcamOpen(true);
                      }}
                      onPointerEnter={() => void HandsCamPage.preload().catch(() => {})}
                    />
                    <MoreItem
                      icon="🌡"
                      label="Solo heatmap"
                      hint="Which notes work over each chord, and what you played"
                      onClick={() => {
                        close();
                        setSoloShown(true);
                        setSoloOpen(true);
                        requestAnimationFrame(() => document.getElementById("solo-panel")?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" }));
                      }}
                    />
                  </MoreGroup>
                  {/* the desktop extras: shortcuts and the pedal (phones in practice have neither keys nor MIDI) */}
                  {!touchFirst && (
                    <div className="flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink-faint pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          setHelpOpen(true);
                        }}
                        className="cursor-pointer rounded-full border-2 border-dashed border-ink-faint px-2.5 py-0.5 font-marker text-sm text-ink-soft hover:border-ink hover:text-ink"
                        title="Keyboard shortcuts"
                        aria-label="Keyboard shortcuts"
                      >
                        ⌨ <Kbd k="?" />
                      </button>
                      <PedalLink />
                    </div>
                  )}
                </>
              )}
            />
            <KeyPicker {...keyControl} />
            <LevelDial level={level} onChange={changeLevel} pedalLink={false} />
          </div>
          {/* phones: the moves sit 2+ screens below the lead sheet; one tap jumps there (same DOM and tab order) */}
          {pathway.length > 0 && (
            <a
              href="#tricks-h"
              data-jump-to-moves
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("tricks-h")?.scrollIntoView({ block: "start" });
                document.querySelector<HTMLElement>("[data-move-id] button")?.focus({ preventScroll: true });
              }}
              className="tap-lg rounded-full border-2 border-ink bg-paper-light px-3 font-marker md:hidden"
            >
              {pathway.length} move{pathway.length === 1 ? "" : "s"} ↓
            </a>
          )}
          <div className="flex items-center gap-1 font-marker" role="group" aria-label="Show chords">
            {(["original", "reharm"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`cursor-pointer rounded-full border-2 border-ink px-3 py-0.5 capitalize ${view === v ? "bg-ink text-paper-light" : "hover:bg-paper-shade"}`}
              >
                {v === "reharm" ? "Reharm" : "Original"}
              </button>
            ))}
          </div>
        </div>

        {printSheet.printing && <PrintSheet tune={tune} original={original} realized={realized} moves={pathway} level={level} tempo={tempo} detail={versionLine} marked={moodChanged} />}
        {clipOpen && <ClipCard tune={tune} before={original} after={realized} bars={bars} onClose={() => setClipOpen(false)} />}

        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_320px] lg:grid-cols-[minmax(0,1fr)_420px]">
          {/* ── left: the living lead sheet ── */}
          <section aria-labelledby="lead-sheet-h">
            <SketchBox seed={21} strokeWidth={1.8} style={{ viewTransitionName: "lead-sheet" }}>
              <div className="p-3 sm:p-4 md:p-6">
                <h2 id="lead-sheet-h" className="ink-wobble font-marker text-2xl font-bold uppercase md:text-3xl">
                  Lead sheet
                </h2>
                {moodTune && (
                  <MoodRow
                    mood={mood}
                    onPick={pickMood}
                    changed={moodChanged.size}
                    onPlay={() => void playback.toggle()}
                    playing={playback.status === "playing"}
                    onKeep={keepMine}
                    kept={!!myVersion && matchesVersion(myVersion, { level, picks: forced, kept, mood })}
                  />
                )}
                <div className="mt-3">
                  <TransportBar
                    status={playback.status}
                    source={playback.source}
                    bandSource={playback.bandSource}
                    onToggle={playback.toggle}
                    tempo={tempo}
                    onTempo={setTempo}
                    loopSelection={loopSelection}
                    onLoopSelection={setLoopSelection}
                    canLoopSelection={!!selected}
                    midi={midi}
                    pulse={{ position: playback.position, beatTick: playback.beatTick, count: playback.count, beatsPerBar: tune.meter[0] }}
                    countIn={{ bars: playback.countInBars, onChange: playback.setCountIn }}
                  />
                </div>
                {/* [hidden-line] */}<HiddenLineSlot tune={tune} original={original} chords={shownChords} moves={pathway} level={level} view={view} perSystem={barsPerLine} lastBar={sheetLastBar} playhead={playback.position} playing={playback.status === "playing"} narrow={narrow} touchFirst={touchFirst} />
                {/* phones get two bars a line rather than a sideways-scrolling page */}
                <div className="mt-2">
                  <div id="lead-sheet-bars">
                    <LeadSheet
                      perSystem={barsPerLine}
                      tune={tune}
                      chords={shownChords}
                      moves={pathway}
                      selectedId={selected?.id}
                      onSelect={setSelectedId}
                      showWashes={view === "reharm"}
                      playhead={playback.position}
                      loopBars={playback.status === "playing" || loopSelection || barLoop ? loop : null}
                      firstBar={sheetWin.first}
                      lastBar={sheetWin.last}
                      activeChordId={cursorChordId}
                      onChord={goToChord}
                      marked={moodChanged}
                    />
                  </div>
                  {dockChord && <VoicingDock chord={dockChord} narrow={narrow} onClose={() => (setChordCursor(null), setDockReharm(null))} />}
                  {barLoop ? (
                    <BarLadder bar={barLoop.bar} ladder={barLoop.ladder} onNailed={() => stepBarLoop(nailed)} onSlower={() => stepBarLoop(slower)} onStop={stopBarLoop} />
                  ) : (
                    trickyBar !== null && (
                      <button
                        type="button"
                        data-loop-bar
                        onClick={() => startBarLoop(trickyBar)}
                        className="mt-2 cursor-pointer font-marker text-sm text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11"
                      >
                        🐢 Loop bar {trickyBar} slowly, then speed up
                      </button>
                    )
                  )}
                  {foldButtonShown(fold) && (
                    <button
                      type="button"
                      data-lead-sheet-fold
                      aria-expanded={sheetOpen}
                      aria-controls="lead-sheet-bars"
                      onClick={() => setSheetOpen((o) => !o)}
                      className="tap-lg mt-2 cursor-pointer rounded-full border-2 border-ink px-3 font-marker hover:bg-paper-shade"
                    >
                      {sheetOpen ? `Show bars 1–${FOLD_BARS} ▴` : `Show all ${bars} bars ▾`}
                    </button>
                  )}
                </div>
                {usedCategories.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-4 text-sm">
                    {usedCategories.map((c) => (
                      <span key={c} className="flex items-center gap-2">
                        <span className="inline-block h-3 w-6 -rotate-2 rounded-sm opacity-70" style={{ background: CATEGORY_WASH[c] }} />
                        {/* the category's label is its glossary term (spec §D: Study chips the category labels) */}
                        <GlossaryChip term={CATEGORY_LABEL[c]} />
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <p className="min-w-[16rem] flex-1 text-xs text-ink-faint">
                    {tune.melodyCoverage === "anchors"
                      ? "Melody: only part of it is entered. Slashes mean no melody yet. "
                      : tune.melodyCoverage === "none"
                        ? tune.rights?.kind === "public-domain"
                          ? `${tune.rights.note} No melody, so moves aren't melody-checked. `
                          : "No melody on this chart (iReal charts carry chords only), so moves aren't melody-checked. "
                        : ""}
                    {needsMelody && (
                      <button
                        type="button"
                        data-add-melody
                        // a phone shows the panel's own "Add the melody" right below, so one is enough
                        onClick={() => {
                          setMelodyOpen(true);
                          requestAnimationFrame(() => document.getElementById("melody-panel")?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" }));
                        }}
                        className="cursor-pointer rounded-full border-2 border-ink bg-paper-light px-3 py-0.5 font-marker text-sm text-ink hover:-rotate-1 hover:bg-paper-shade max-sm:hidden"
                      >
                        🎵 {tune.melodyCoverage === "none" ? "Add the melody" : "Finish the melody"}
                      </button>
                    )}
                  </p>
                  {tune.rights?.kind === "original" && <OriginalStamp rights={tune.rights} className="ml-auto" />}
                </div>
              </div>
            </SketchBox>

            {canEditMelody && (
              <Reveal label={baseTune.melody.length > 0 ? "🎵 Edit the melody" : "🎵 Add the melody"} open={melodyOpen} onToggle={setMelodyOpen} className="mt-6">
                <SketchBox seed={seedOf("melody")} fill={paper.light} className="mt-3">
                  <div id="melody-panel" className="p-3 sm:p-4">
                    <MelodyPanel
                      key={baseTune.id}
                      tune={baseTune}
                      shownIn={tune.key.tonic !== baseTune.key.tonic ? tune.key.tonic : null}
                      onHomeKey={() => changeKey(baseTune.key.tonic)}
                      onSave={setMelody}
                    />
                  </div>
                </SketchBox>
              </Reveal>
            )}

            {accepted.length > 0 && (
              <Reveal label="Edit chord by chord" open={chordsOpen} onToggle={setChordsOpen} className="mt-6">
              <SketchBox seed={seedOf("chord-by-chord")} fill={paper.light} className="mt-3">
                <div className="p-3 sm:p-4">
                  <ChordMoveSelector
                    chords={original}
                    accepted={accepted}
                    pathway={pathway}
                    forcedIds={forced}
                    keptIds={kept}
                    level={level}
                    selectedId={selected?.id}
                    onPick={pick}
                    onKeep={keepChord}
                    onDial={dialChord}
                    onSelect={setSelectedId}
                    cursorChordId={cursorChordId}
                    cursorTick={chordTick}
                    onStepChord={stepChordBy}
                    onGoToChord={goToChord}
                    cursorFollow={cursorFollow}
                  />
                </div>
              </SketchBox>
              </Reveal>
            )}

            {/* a first visit meets the heatmap through More tools; it joins the page once a reharm has been heard */}
            {(toolsStage !== "new" || soloShown) && (
            <div id="solo-panel">
            <Reveal label="🎹 Solo over it" open={soloOpen} onToggle={setSoloOpen} className="mt-4">
              {/* the scale card is for soloing, so it waits in here with the heatmap rather than crowding first load */}
              {!bareFacts && selected && improvForSelected.length > 0 && (
                <div className="mt-3">
                  <ImprovCard entries={improvForSelected} title={`bar ${selected.span.from.bar}${view === "original" ? " (original)" : ""}`} />
                </div>
              )}
              <div className="mt-3">
                {/* a lazy chunk can fail to arrive (offline, a redeploy): that closes this panel, not the app */}
                <PanelBoundary onClose={() => setSoloOpen(false)}>
                <Suspense fallback={<p role="status" className="font-marker text-ink-soft">Drawing the heatmap…</p>}>
                  <ImprovHeatmap
                    key={tune.id}
                    tune={tune}
                    chords={shownChords}
                    loop={loop}
                    playing={playback.status === "playing"}
                    level={level}
                    view={view}
                    trading={false}
                    mixer={false}
                  />
                </Suspense>
                </PanelBoundary>
              </div>
            </Reveal>
            </div>
            )}

            {bareFacts && <div className="mt-6 md:hidden">{bareFacts}</div>}
          </section>

          {/* ── right: reharm & tricks ── */}
          {/* on a wide screen the panel stays in view while the lead sheet scrolls: stepping moves never means scrolling */}
          <aside aria-labelledby="tricks-h" className="space-y-4 md:sticky md:top-2 md:max-h-[calc(100dvh-1rem)] md:overflow-y-auto md:p-1">
            <div>
              <h2 id="tricks-h" className="ink-wobble font-marker text-2xl font-bold uppercase md:text-3xl">
                Reharm &amp; tricks
              </h2>
              <SketchRule seed={31} strokeWidth={2.2} />
              {level > 0 && (
                <p className="mt-1 text-sm text-ink-soft">
                  {pathway.length} move{pathway.length === 1 ? "" : "s"} · {densityLabel(level)}
                  {level < 4 && accepted.length > pathway.length && ` (drag the dial up for more, or swap one in from “Also works here”)`}
                </p>
              )}
            </div>

            {!DEMO && pathway.length > 0 && <FirstRunHint screen="study" />}

            {bareFacts && <div className="hidden md:block">{bareFacts}</div>}

            {pathway.length === 0 && (
              <p className="text-ink-soft">Level 0 shows the tune as written. Drag the dial up to let the engine reharmonize.</p>
            )}

            {pathway.length > 0 && <MovePager moves={byPosition} selectedId={selected?.id} onSelect={setSelectedId} showAll={allMoves} onShowAll={setAllMoves} />}

            {(allMoves || !selected ? pathway : [selected]).map((m) => (
              <MoveCard
                key={m.id}
                tuneId={tune.id}
                move={m}
                target={targetOf(m)}
                selected={m.id === selected?.id}
                onSelect={() => setSelectedId(m.id)}
                onPick={pick}
                onPractice={() => practiceMove(m.id)}
                onDrill={() => openCoach(m.id)}
                onDrillKeys={() => openCoach(m.id, "concept")}
                alternatives={accepted.filter((a) => a.id !== m.id && overlaps(a, m))}
                // the heatmap behind "Solo over it" saves what it hears: lesson asks stay off while it's mounted
                asksEnabled={!soloOpen}
                midiConnected={midi.status === "connected"}
                explain={explain}
                own={own}
              />
            ))}

            {/* keep it after reading the moves, so the first move stays in the first viewport */}
            <div>
              <MyVersionBar
                version={myVersion}
                matches={!!myVersion && matchesVersion(myVersion, { level, picks: forced, kept, mood })}
                empty={level === 0 && forced.length === 0 && kept.length === 0 && !mood}
                onKeep={keepMine}
                onRestore={() => {
                  if (!myVersion) return;
                  edit(versionEdit(myVersion));
                  setMood(myVersion.mood ?? null);
                }}
                onForget={() => {
                  setVersions(forgetVersion(baseTune.id));
                  toast(`Forgot your version of ${baseTune.title}.`);
                }}
                total={versions.length}
                onShowAll={showVersions}
              />
            </div>

            <RejectedMoves rejected={rejected} open={rejectedOpen} onToggle={setRejectedOpen} />
          </aside>
        </div>
      </main>
    </div>
  );
}
