import { prettySymbol, symbol, type ReharmMove } from "@reharm/theory-core";
import { ChordName } from "../ChordName";

/**
 * What a move does, in chords: the struck-out original, the new chords and where they resolve
 * (e.g. ~~D7~~ A♭7 → Gm7). Two moves from the same rule share a title, so this is what tells
 * them apart in the move list.
 */
export function MoveRoute({ move }: { move: ReharmMove }) {
  return (
    <span className="block truncate text-sm leading-tight">
      <span className="sr-only">{moveRouteLabel(move)}</span>
      <span aria-hidden="true">
      {move.original.map((c) => (
        <ChordName key={c.id} symbol={symbol(c)} className="mr-1 text-ink-soft line-through decoration-pen decoration-2" />
      ))}
      {move.chords.map((c, i) => (
        <span key={c.id}>
          {i > 0 && <span className="text-ink-faint"> · </span>}
          <ChordName symbol={symbol(c)} className="text-ink" />
        </span>
      ))}
      {move.targetSymbol && (
        <>
          <span className="font-marker text-ink-soft"> → </span>
          <ChordName symbol={move.targetSymbol} className="text-ink-soft" />
        </>
      )}
      </span>
    </span>
  );
}

function moveRouteLabel(move: ReharmMove): string {
  const replaced = move.original.map((c) => prettySymbol(symbol(c))).join(", ");
  const added = move.chords.map((c) => prettySymbol(symbol(c))).join(", ");
  return `${added} in place of ${replaced}${move.targetSymbol ? `, resolving to ${prettySymbol(move.targetSymbol)}` : ""}`;
}
