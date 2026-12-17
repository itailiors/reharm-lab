import { describe, expect, it } from "vitest";
import { FOLD_BARS, forcedOpen, lastShownBar, foldButtonShown, sheetWindow, type FoldInput } from "./leadSheetFold";

const phone: FoldInput = { narrow: true, bars: 12, open: false, playing: false, focusBar: null };

describe("the phone lead sheet fold", () => {
  it("draws bars 1–4 on a phone, folded", () => {
    expect(lastShownBar(phone)).toBe(FOLD_BARS);
  });

  it("never folds on a wider screen", () => {
    expect(lastShownBar({ ...phone, narrow: false })).toBe(12);
  });

  it("keeps a short form whole: folding must hide at least one line", () => {
    expect(lastShownBar({ ...phone, bars: 6 })).toBe(6);
    expect(lastShownBar({ ...phone, bars: 8 })).toBe(FOLD_BARS);
  });

  it("opens when the player asks", () => {
    expect(lastShownBar({ ...phone, open: true })).toBe(12);
  });

  it("opens while the band plays, since the playhead walks the whole form", () => {
    expect(lastShownBar({ ...phone, playing: true })).toBe(12);
    expect(forcedOpen({ playing: true, focusBar: null })).toBe(true);
  });

  it("opens for a move or chord past bar 4, not for one inside the fold", () => {
    expect(lastShownBar({ ...phone, focusBar: 3 })).toBe(FOLD_BARS);
    expect(lastShownBar({ ...phone, focusBar: FOLD_BARS })).toBe(FOLD_BARS);
    expect(lastShownBar({ ...phone, focusBar: FOLD_BARS + 1 })).toBe(12);
    expect(forcedOpen({ playing: false, focusBar: 10 })).toBe(true);
  });
});

describe("the folded lead sheet while the band plays", () => {
  const playing = (playBar: number) => sheetWindow({ ...phone, playing: true, playBar });

  it("stays folded: the playing line and the next", () => {
    expect(playing(1)).toEqual({ first: 1, last: 4 });
    expect(playing(2)).toEqual({ first: 1, last: 4 });
  });

  it("moves on a line at a time as the band does", () => {
    expect(playing(3)).toEqual({ first: 3, last: 6 });
    expect(playing(6)).toEqual({ first: 5, last: 8 });
  });

  it("ends on the last bar rather than half a window", () => {
    expect(playing(11)).toEqual({ first: 9, last: 12 });
    expect(playing(12)).toEqual({ first: 9, last: 12 });
  });

  it("shows everything once the player asked for it, and keeps Show all on offer while playing", () => {
    expect(sheetWindow({ ...phone, open: true, playing: true, playBar: 7 })).toEqual({ first: 1, last: 12 });
    expect(foldButtonShown({ ...phone, playing: true })).toBe(true);
    expect(foldButtonShown({ ...phone, focusBar: 9 })).toBe(false);
  });

  it("never folds on a wider screen", () => {
    expect(sheetWindow({ ...phone, narrow: false, playing: true, playBar: 7 })).toEqual({ first: 1, last: 12 });
  });

  it("not playing, it is the plain fold", () => {
    expect(sheetWindow({ ...phone, playBar: null })).toEqual({ first: 1, last: FOLD_BARS });
    expect(sheetWindow({ ...phone, focusBar: 9, playBar: null })).toEqual({ first: 1, last: 12 });
  });
});
