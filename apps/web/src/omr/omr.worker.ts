import { readPage } from "./reader";

export interface ReadRequest {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  keyFifths: number;
}
export type ReadMessage = { type: "progress"; stage: string; ratio: number } | { type: "done"; musicXml: string } | { type: "error"; message: string };

// this file's own scope (the project's lib is DOM, whose `self.postMessage` wants a window origin)
const scope = self as unknown as { postMessage(m: ReadMessage): void; onmessage: ((e: MessageEvent<ReadRequest>) => void) | null };
const post = (m: ReadMessage) => scope.postMessage(m);

scope.onmessage = (e) => {
  const { rgba, width, height, keyFifths } = e.data;
  readPage({ rgba, width, height }, keyFifths, (p) => post({ type: "progress", ...p })).then(
    (musicXml) => post({ type: "done", musicXml }),
    (err: unknown) => post({ type: "error", message: err instanceof Error ? err.message : "The music reader failed." }),
  );
};
