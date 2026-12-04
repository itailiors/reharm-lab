import { prettySymbol, symbol, type generateMoves } from "@reharm/theory-core";
import { SketchBox } from "../design/rough";
import { seedOf } from "../design/tokens";
import { GlossText } from "./learn/GlossText";
import { Reveal } from "./Reveal";

type Rejected = ReturnType<typeof generateMoves>["rejected"];

/** Study's "n considered & rejected": the moves the melody filter turned down, each with its avoid note. */
export function RejectedMoves({ rejected, open, onToggle }: { rejected: Rejected; open: boolean; onToggle: (open: boolean) => void }) {
  if (rejected.length === 0) return null;
  return (
    <Reveal label={`${rejected.length} considered & rejected`} open={open} onToggle={onToggle}>
      <SketchBox seed={seedOf("rejected")} className="mt-3 text-ink opacity-80">
        <section className="p-4 text-sm">
          <h3 className="sr-only">Considered &amp; rejected</h3>
          <ul className="space-y-1">
            {rejected.map((r) => (
              <li key={r.move.id}>
                <span className="font-marker">
                  Bar {r.move.span.from.bar}: {r.move.chords.map((c) => prettySymbol(symbol(c))).join(" · ")}
                </span>{" "}
                {/* every rejection is an avoid note under the melody: say so once per line, with its chip */}
                <span className="text-ink-soft">
                  (<GlossText text={/avoid note/.test(r.reasons[0]) ? r.reasons[0] : `avoid note: ${r.reasons[0]}`} terms={["avoid note"]} />)
                </span>
              </li>
            ))}
          </ul>
        </section>
      </SketchBox>
    </Reveal>
  );
}
