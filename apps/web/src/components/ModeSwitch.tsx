import type { ReactNode } from "react";
import { markMoreToolsSeen, useMoreToolsStage } from "../learn/moreTools";
import { MoreItem, MoreMenu } from "./MoreMenu";
import { SettingsMenu } from "./SettingsMenu";
import { onTabListKey } from "./tabKeys";

export type AppMode = "study" | "practice" | "coach" | "changes" | "voicings";

export const APP_MODES: readonly AppMode[] = ["study", "practice", "coach", "changes", "voicings"];

const MODES: Record<AppMode, { label: string; title: string; icon: string; hint: string }> = {
  study: { label: "Study", title: "The reharm engine: the lead sheet, the dial and the theory", icon: "📖", hint: "" },
  coach: { label: "Coach", title: "The Comping Coach: drill a move's voicings in all 12 keys", icon: "🎯", hint: "" },
  practice: {
    label: "Practice",
    title: "Hands on the keys: the loop, the HUD and the improv heatmap",
    icon: "🎹",
    hint: "Play along: loop a move with the band",
  },
  voicings: {
    label: "Voicings",
    title: "Voicings: every shape for a chord, how to get to the next one, and a check as you play it",
    icon: "🖐",
    hint: "Every shape for a chord, and the way to the next",
  },
  changes: {
    label: "Changes",
    title: "Make the Changes: where does this chord want to go? Harmony training with sound",
    icon: "👂",
    hint: "Ear game: where does this chord want to go?",
  },
};

/** The two tabs a first visit sees; the others wait under More tools (v1-focus item 2). */
const TABS: readonly AppMode[] = ["study", "coach"];
const MORE: readonly AppMode[] = ["practice", "voicings", "changes"];

/**
 * Study and Coach as tabs, then "⋯ More tools" (Practice, Voicings, Changes, plus whatever the
 * page adds in `more`: Study's X-ray, heatmap and Share), then the ⚙ settings menu. On a page
 * from More tools, that page shows as a third tab, so you can see where you are.
 */
export function ModeSwitch({ mode, onMode, more }: { mode: AppMode; onMode: (m: AppMode) => void; more?: (close: () => void) => ReactNode }) {
  const stage = useMoreToolsStage();
  const tabs = TABS.includes(mode) ? TABS : [...TABS, mode];
  return (
    <>
      <ModeTabs tabs={tabs} mode={mode} onMode={onMode} />
      <MoreMenu dot={stage === "heard"} onOpen={markMoreToolsSeen}>
        {(close) => (
          <>
            {MORE.filter((m) => m !== mode).map((m) => (
              <MoreItem
                key={m}
                icon={MODES[m].icon}
                label={MODES[m].label}
                hint={MODES[m].hint}
                onClick={() => {
                  close();
                  onMode(m);
                }}
              />
            ))}
            {more && <div className="flex w-full flex-col items-start gap-2 border-t-2 border-dashed border-ink-faint pt-2">{more(close)}</div>}
          </>
        )}
      </MoreMenu>
      <SettingsMenu />
    </>
  );
}

function ModeTabs({ tabs, mode, onMode }: { tabs: readonly AppMode[]; mode: AppMode; onMode: (m: AppMode) => void }) {
  return (
    <div role="tablist" aria-label="Mode" onKeyDown={onTabListKey} className="flex rounded-full border-2 border-ink p-0.5 font-marker">
      {tabs.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={mode === id}
          tabIndex={mode === id ? 0 : -1}
          title={MODES[id].title}
          onClick={() => onMode(id)}
          className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-0.5 sm:px-3 ${mode === id ? "bg-ink text-paper-light" : "hover:bg-paper-shade"}`}
        >
          {MODES[id].label}
        </button>
      ))}
    </div>
  );
}
