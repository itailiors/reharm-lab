import { MOODS, isMoodId, moodInfo, moodVersion, prettyNote, prettySymbol, sortedHarmony, symbol, type MoodId, type Tune } from "@reharm/theory-core";
import { MOOD_ID_PREFIX, MOOD_TUNES } from "@reharm/theory-core/moods";
import { useEffect, useMemo, useState } from "react";
import { ChordName } from "../components/ChordName";
import { FEEDBACK_URL } from "../components/credits";
import { MOOD_WASH } from "../components/mood/MoodRow";
import { tuneOfWeek } from "../library/tuneOfWeek";

/*
 * Same Tune, New Mood: the page the videos link to. Compact sketchbook cards, one per tune; chords
 * only unless you ask for the melody; nothing picked at first. Every chord comes from theory-core's
 * moodVersion, the same as in the app, and "Play it" opens the tune in Reharm Lab in that mood.
 * No sign-in, no server: a static page.
 *
 * Addresses: `moods/#jingle-bells/sad` opens that card in that mood.
 */

/** Bars shown on a card; the whole tune is one tap away in the app. */
const CARD_BARS = 8;

const slugOf = (t: Tune) => t.id.slice(MOOD_ID_PREFIX.length);

function readHash(): { slug: string; mood: MoodId | null } | null {
  const [slug, mood] = decodeURIComponent(window.location.hash.replace(/^#/, "")).split("/");
  if (!slug) return null;
  return { slug, mood: isMoodId(mood) ? mood : null };
}

/** The app, next door to this page (../), opened on the tune in its mood with the ▶ prompt. */
const appLink = (t: Tune, mood: MoodId | null) => `../?tune=${encodeURIComponent(t.id)}${mood ? `&mood=${mood}` : ""}&play=1`;

function TuneCard({ tune, initialMood, index }: { tune: Tune; initialMood: MoodId | null; index: number }) {
  const [mood, setMood] = useState<MoodId | null>(initialMood);
  const [melody, setMelody] = useState(false);
  const slug = slugOf(tune);
  const version = useMemo(() => (mood ? moodVersion(tune, mood) : null), [tune, mood]);
  const shown = version?.tune ?? tune;
  const changed = new Set(version?.changed ?? []);
  const bpb = tune.meter[0];
  const lastBar = Math.max(...tune.harmony.map((c) => c.at.bar));
  const bars = Array.from({ length: Math.min(CARD_BARS, lastBar) }, (_, i) => i + 1);
  const chordsIn = (bar: number) => sortedHarmony(shown).filter((c) => c.at.bar === bar);
  const notesIn = (bar: number) => tune.melody.filter((n) => n.at.bar === bar).map((n) => prettyNote(n.pitch.replace(/-?\d+$/, "")));

  const pick = (m: MoodId) => {
    const next = mood === m ? null : m;
    setMood(next);
    try {
      window.history.replaceState(null, "", `#${slug}${next ? `/${next}` : ""}`);
    } catch {
      /* rate-limited: the address is a nicety */
    }
  };

  return (
    <article
      id={slug}
      data-mood-tune={slug}
      className={`scroll-mt-4 rounded-md border-2 border-ink bg-paper-light p-3 shadow-[3px_3px_0_var(--color-ink-faint)] ${index % 2 ? "rotate-[0.4deg]" : "-rotate-[0.3deg]"}`}
    >
      <header className="flex items-baseline justify-between gap-2">
        <h2 className="font-marker text-xl leading-tight font-bold">{tune.title}</h2>
        <span className="shrink-0 font-hand text-xs text-ink-soft">
          {prettyNote(tune.key.tonic)} · {bpb}/{tune.meter[1]}
        </span>
      </header>

      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Moods for ${tune.title}`}>
        {MOODS.map((m) => {
          const on = m.id === mood;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={on}
              data-mood={m.id}
              onClick={() => pick(m.id)}
              className={`cursor-pointer rounded-full border-2 px-2.5 py-0.5 font-marker text-sm transition-transform hover:-rotate-2 pointer-coarse:min-h-11 ${on ? "text-paper-light" : "border-ink bg-paper"}`}
              style={on ? { background: MOOD_WASH[m.id], borderColor: MOOD_WASH[m.id] } : undefined}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <p className="mt-2 min-h-[2.5rem] font-hand text-sm text-ink-soft">
        {mood ? (
          <>
            {moodInfo(mood).blurb} <span className="text-pen">{changed.size} chords in red</span> are new.
          </>
        ) : (
          "As written. Pick a mood to hear the same melody with new chords."
        )}
      </p>

      <div className="mt-1 grid grid-cols-4 border-l-2 border-ink" aria-label={mood ? `${moodInfo(mood).label} chords` : "Chords as written"}>
        {bars.map((b) => (
          <div key={b} className="min-h-[2.6rem] border-r-2 border-b border-ink/40 px-1 py-1">
            <div className="flex flex-wrap gap-x-1.5 leading-tight">
              {chordsIn(b).map((c) => (
                <span key={c.id} className={changed.has(c.id) ? "text-pen" : ""} title={prettySymbol(symbol(c))}>
                  <ChordName symbol={symbol(c)} className="text-[0.95rem]" />
                </span>
              ))}
            </div>
            {melody && <div className="mt-0.5 font-music text-[0.7rem] leading-snug text-ink-soft">{notesIn(b).join(" ") || "·"}</div>}
          </div>
        ))}
      </div>
      {lastBar > CARD_BARS && <p className="mt-1 font-hand text-xs text-ink-faint">First {CARD_BARS} of {lastBar} bars. The whole tune is in the app.</p>}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          aria-pressed={melody}
          data-show-melody
          onClick={() => setMelody((v) => !v)}
          className="cursor-pointer font-marker text-sm text-ink-soft underline decoration-dotted hover:text-ink pointer-coarse:min-h-11"
        >
          {melody ? "Hide melody" : "Show melody"}
        </button>
        <a
          href={appLink(tune, mood)}
          data-open-app
          className="rounded-full border-2 border-ink bg-paper px-3 py-0.5 font-marker text-sm no-underline hover:-rotate-1 hover:bg-paper-shade pointer-coarse:min-h-11"
        >
          ▶ Play it in Reharm Lab
        </a>
      </div>
    </article>
  );
}

export function MoodPage() {
  const [linked] = useState(readHash);
  const [week] = useState(() => tuneOfWeek());
  const weekTune = week ? MOOD_TUNES.find((t) => slugOf(t) === week.slug) : undefined;
  useEffect(() => {
    if (linked) document.getElementById(linked.slug)?.scrollIntoView({ block: "start" });
  }, [linked]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-5 max-w-2xl">
        <h1 className="ink-wobble font-marker text-3xl font-bold uppercase md:text-4xl">Same tune, new mood</h1>
        <p className="mt-2 font-hand text-lg">
          Pick a tune you know. Pick a mood. The melody stays the same and the chords change, so the tune feels different.
        </p>
        <p className="mt-1 font-hand text-sm text-ink-soft">
          Every new chord is checked against every melody note, so nothing clashes. Tap ▶ to hear it and play along in Reharm Lab.
        </p>
        {week && weekTune && (
          <p data-week-tune className="mt-3 font-hand text-base">
            <span className="font-marker">This week's video:</span> {weekTune.title}, {moodInfo(week.mood).label.toLowerCase()}.{" "}
            <a href="../?week" className="font-marker text-ink underline decoration-dotted">
              ▶ Play it
            </a>
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MOOD_TUNES.map((t, i) => (
          <TuneCard key={t.id} tune={t} index={i} initialMood={linked?.slug === slugOf(t) ? linked.mood : null} />
        ))}
      </div>

      <footer className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-hand text-sm text-ink-soft">
        <a href={FEEDBACK_URL} target="_blank" rel="noreferrer" className="font-marker text-ink underline decoration-dotted">
          Want another tune? Request it
        </a>
        <a href="../" className="font-marker text-ink underline decoration-dotted">
          Open Reharm Lab
        </a>
        <span>Traditional tunes, public domain. Piano: Salamander Grand (CC BY 3.0).</span>
      </footer>
    </main>
  );
}
